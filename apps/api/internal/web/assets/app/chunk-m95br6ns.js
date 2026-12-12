import{d as l9,e as BH,f as RW,g as zH,h as E8,i as b7,j as h7,k as IH,l as d9,m as _9}from"./chunk-bzhzk5m2.js";var GZ="187";var EZ=0,jQ=1,qZ=2;var q7=1,O6=2,f8=3,b8=0,yJ=1,gJ=2,J8=0,F7=1,vQ=2,yQ=3,fQ=4,FZ=5;var h8=100,DZ=101,OZ=102,RZ=103,MZ=104,LZ=200,VZ=201,kZ=202,BZ=203,zZ=204,IZ=205,AZ=206,_Z=207,PZ=208,CZ=209,TZ=210,wZ=211,SZ=212,jZ=213,vZ=214,yZ=0,fZ=1,bZ=2,bQ=3,hZ=4,xZ=5,gZ=6,pZ=7,mZ=0,lZ=1,dZ=2,X9=0,hQ=1,xQ=2,gQ=3,pQ=4,mQ=5,lQ=6,D7=7;var O7=301,x8=302,R6=303,M6=304,R7=1000,L6=1001,uZ=1002,v9=1003,cZ=1004;var M7=1005;var cJ=1006,V6=1007;var y9=1008;var $9=1009,nZ=1010,sZ=1011,L7=1012,dQ=1013,f9=1014,V9=1015,U9=1016,uQ=1017,cQ=1018,Q8=1020,iZ=35902,oZ=35899,aZ=1021,rZ=1022,k9=1023,g8=1026,b9=1027,tZ=1028,nQ=1029,$8=1030,sQ=1031;var iQ=1033,k6=33776,B6=33777,z6=33778,I6=33779,oQ=35840,aQ=35841,rQ=35842,tQ=35843,eQ=36196,J$=37492,Q$=37496,$$=37488,W$=37489,A6=37490,Z$=37491,K$=37808,H$=37809,Y$=37810,X$=37811,U$=37812,N$=37813,G$=37814,E$=37815,q$=37816,F$=37817,D$=37818,O$=37819,R$=37820,M$=37821,L$=36492,V$=36494,k$=36495,B$=36283,z$=36284,_6=36285,I$=36286;var A$=0,eZ=1,W8="",P6="srgb",_$="srgb-linear",P$="linear",WJ="srgb";var JK=512,QK=513,$K=514,C$=515,WK=516,ZK=517,T$=518,w$=519;var S$="300 es",j$=2000;function jH(J){for(let Q=J.length-1;Q>=0;--Q)if(J[Q]>=65535)return!0;return!1}function vH(J){return ArrayBuffer.isView(J)&&!(J instanceof DataView)}function Y7(J){return document.createElementNS("http://www.w3.org/1999/xhtml",J)}function KK(){let J=Y7("canvas");return J.style.display="block",J}var wW={},v8=null;function X7(...J){let Q="THREE."+J.shift();if(v8)v8("log",Q,...J);else console.log(Q,...J)}function HK(J){let Q=J[0];if(typeof Q==="string"&&Q.startsWith("TSL:")){let $=J[1];if($&&$.isStackTrace)J[0]+=" "+$.getLocation();else J[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return J}function j0(...J){J=HK(J);let Q="THREE."+J.shift();if(v8)v8("warn",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.warn($.getError(Q));else console.warn(Q,...J)}}function y0(...J){J=HK(J);let Q="THREE."+J.shift();if(v8)v8("error",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.error($.getError(Q));else console.error(Q,...J)}}function r9(...J){let Q=J.join(" ");if(Q in wW)return;wW[Q]=!0,j0(...J)}function YK(J,Q,$){return new Promise(function(W,Z){function K(){switch(J.clientWaitSync(Q,J.SYNC_FLUSH_COMMANDS_BIT,0)){case J.WAIT_FAILED:Z();break;case J.TIMEOUT_EXPIRED:setTimeout(K,$);break;default:W()}}setTimeout(K,$)})}var XK={[0]:0,[2]:6,[4]:4,[3]:5,[1]:1,[6]:2,[7]:7,[5]:3};class B9{addEventListener(J,Q){if(this._listeners===void 0)this._listeners={};let $=this._listeners;if($[J]===void 0)$[J]=[];if($[J].indexOf(Q)===-1)$[J].push(Q)}hasEventListener(J,Q){let $=this._listeners;if($===void 0)return!1;return $[J]!==void 0&&$[J].indexOf(Q)!==-1}removeEventListener(J,Q){let $=this._listeners;if($===void 0)return;let W=$[J];if(W!==void 0){let Z=W.indexOf(Q);if(Z!==-1)W.splice(Z,1)}}dispatchEvent(J){let Q=this._listeners;if(Q===void 0)return;let $=Q[J.type];if($!==void 0){J.target=this;let W=$.slice(0);for(let Z=0,K=W.length;Z<K;Z++)W[Z].call(this,J);J.target=null}}}var SJ=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ZQ=Math.PI/180,q6=180/Math.PI;function h9(){let J=Math.random()*4294967295|0,Q=Math.random()*4294967295|0,$=Math.random()*4294967295|0,W=Math.random()*4294967295|0;return(SJ[J&255]+SJ[J>>8&255]+SJ[J>>16&255]+SJ[J>>24&255]+"-"+SJ[Q&255]+SJ[Q>>8&255]+"-"+SJ[Q>>16&15|64]+SJ[Q>>24&255]+"-"+SJ[$&63|128]+SJ[$>>8&255]+"-"+SJ[$>>16&255]+SJ[$>>24&255]+SJ[W&255]+SJ[W>>8&255]+SJ[W>>16&255]+SJ[W>>24&255]).toLowerCase()}function d0(J,Q,$){return Math.max(Q,Math.min($,J))}function yH(J,Q){return(J%Q+Q)%Q}function KQ(J,Q,$){return(1-$)*J+$*Q}function UK(J){return Math.pow(2,Math.floor(Math.log(J)/Math.LN2))}function C6(J){switch(J.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function NK(J,Q){if(Q.constructor===Float32Array)return J;let $=C6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(J/$,-1)}function GK(J,Q){if(Q.constructor===Float32Array)return J;let $=C6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(J*$)}class F0{static{this.prototype.isVector2=!0}constructor(J=0,Q=0){this.x=J,this.y=Q}get width(){return this.x}set width(J){this.x=J}get height(){return this.y}set height(J){this.y=J}set(J,Q){return this.x=J,this.y=Q,this}setScalar(J){return this.x=J,this.y=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;default:throw new Error("THREE.Vector2: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y)}copy(J){return this.x=J.x,this.y=J.y,this}add(J){return this.x+=J.x,this.y+=J.y,this}addScalar(J){return this.x+=J,this.y+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this}subScalar(J){return this.x-=J,this.y-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this}multiply(J){return this.x*=J.x,this.y*=J.y,this}multiplyScalar(J){return this.x*=J,this.y*=J,this}divide(J){return this.x/=J.x,this.y/=J.y,this}divideScalar(J){return this.multiplyScalar(1/J)}applyMatrix3(J){let Q=this.x,$=this.y,W=J.elements;return this.x=W[0]*Q+W[3]*$+W[6],this.y=W[1]*Q+W[4]*$+W[7],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this}clamp(J,Q){return this.x=d0(this.x,J.x,Q.x),this.y=d0(this.y,J.y,Q.y),this}clampScalar(J,Q){return this.x=d0(this.x,J,Q),this.y=d0(this.y,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(d0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(J){return this.x*J.x+this.y*J.y}cross(J){return this.x*J.y-this.y*J.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(d0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y;return Q*Q+$*$}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this}equals(J){return J.x===this.x&&J.y===this.y}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this}rotateAround(J,Q){let $=Math.cos(Q),W=Math.sin(Q),Z=this.x-J.x,K=this.y-J.y;return this.x=Z*$-K*W+J.x,this.y=Z*W+K*$+J.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class W9{constructor(J=0,Q=0,$=0,W=1){this.isQuaternion=!0,this._x=J,this._y=Q,this._z=$,this._w=W}static slerpFlat(J,Q,$,W,Z,K,H){let Y=$[W+0],X=$[W+1],U=$[W+2],N=$[W+3],E=Z[K+0],G=Z[K+1],q=Z[K+2],R=Z[K+3];if(N!==R||Y!==E||X!==G||U!==q){let B=Y*E+X*G+U*q+N*R;if(B<0)E=-E,G=-G,q=-q,R=-R,B=-B;let F=1-H;if(B<0.9995){let D=Math.acos(B),I=Math.sin(D);F=Math.sin(F*D)/I,H=Math.sin(H*D)/I,Y=Y*F+E*H,X=X*F+G*H,U=U*F+q*H,N=N*F+R*H}else{Y=Y*F+E*H,X=X*F+G*H,U=U*F+q*H,N=N*F+R*H;let D=1/Math.sqrt(Y*Y+X*X+U*U+N*N);Y*=D,X*=D,U*=D,N*=D}}J[Q]=Y,J[Q+1]=X,J[Q+2]=U,J[Q+3]=N}static multiplyQuaternionsFlat(J,Q,$,W,Z,K){let H=$[W],Y=$[W+1],X=$[W+2],U=$[W+3],N=Z[K],E=Z[K+1],G=Z[K+2],q=Z[K+3];return J[Q]=H*q+U*N+Y*G-X*E,J[Q+1]=Y*q+U*E+X*N-H*G,J[Q+2]=X*q+U*G+H*E-Y*N,J[Q+3]=U*q-H*N-Y*E-X*G,J}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get w(){return this._w}set w(J){this._w=J,this._onChangeCallback()}set(J,Q,$,W){return this._x=J,this._y=Q,this._z=$,this._w=W,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(J){return this._x=J.x,this._y=J.y,this._z=J.z,this._w=J.w,this._onChangeCallback(),this}setFromEuler(J,Q=!0){let{_x:$,_y:W,_z:Z,_order:K}=J,H=Math.cos,Y=Math.sin,X=H($/2),U=H(W/2),N=H(Z/2),E=Y($/2),G=Y(W/2),q=Y(Z/2);switch(K){case"XYZ":this._x=E*U*N+X*G*q,this._y=X*G*N-E*U*q,this._z=X*U*q+E*G*N,this._w=X*U*N-E*G*q;break;case"YXZ":this._x=E*U*N+X*G*q,this._y=X*G*N-E*U*q,this._z=X*U*q-E*G*N,this._w=X*U*N+E*G*q;break;case"ZXY":this._x=E*U*N-X*G*q,this._y=X*G*N+E*U*q,this._z=X*U*q+E*G*N,this._w=X*U*N-E*G*q;break;case"ZYX":this._x=E*U*N-X*G*q,this._y=X*G*N+E*U*q,this._z=X*U*q-E*G*N,this._w=X*U*N+E*G*q;break;case"YZX":this._x=E*U*N+X*G*q,this._y=X*G*N+E*U*q,this._z=X*U*q-E*G*N,this._w=X*U*N-E*G*q;break;case"XZY":this._x=E*U*N-X*G*q,this._y=X*G*N-E*U*q,this._z=X*U*q+E*G*N,this._w=X*U*N+E*G*q;break;default:j0("Quaternion: .setFromEuler() encountered an unknown order: "+K)}if(Q===!0)this._onChangeCallback();return this}setFromAxisAngle(J,Q){let $=Q/2,W=Math.sin($);return this._x=J.x*W,this._y=J.y*W,this._z=J.z*W,this._w=Math.cos($),this._onChangeCallback(),this}setFromRotationMatrix(J){let Q=J.elements,$=Q[0],W=Q[4],Z=Q[8],K=Q[1],H=Q[5],Y=Q[9],X=Q[2],U=Q[6],N=Q[10],E=$+H+N;if(E>0){let G=0.5/Math.sqrt(E+1);this._w=0.25/G,this._x=(U-Y)*G,this._y=(Z-X)*G,this._z=(K-W)*G}else if($>H&&$>N){let G=2*Math.sqrt(1+$-H-N);this._w=(U-Y)/G,this._x=0.25*G,this._y=(W+K)/G,this._z=(Z+X)/G}else if(H>N){let G=2*Math.sqrt(1+H-$-N);this._w=(Z-X)/G,this._x=(W+K)/G,this._y=0.25*G,this._z=(Y+U)/G}else{let G=2*Math.sqrt(1+N-$-H);this._w=(K-W)/G,this._x=(Z+X)/G,this._y=(Y+U)/G,this._z=0.25*G}return this._onChangeCallback(),this}setFromUnitVectors(J,Q){let $=J.dot(Q)+1;if($<0.00000001)if($=0,Math.abs(J.x)>Math.abs(J.z))this._x=-J.y,this._y=J.x,this._z=0,this._w=$;else this._x=0,this._y=-J.z,this._z=J.y,this._w=$;else this._x=J.y*Q.z-J.z*Q.y,this._y=J.z*Q.x-J.x*Q.z,this._z=J.x*Q.y-J.y*Q.x,this._w=$;return this.normalize()}angleTo(J){return 2*Math.acos(Math.abs(d0(this.dot(J),-1,1)))}rotateTowards(J,Q){let $=this.angleTo(J);if($===0)return this;let W=Math.min(1,Q/$);return this.slerp(J,W),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(J){return this._x*J._x+this._y*J._y+this._z*J._z+this._w*J._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let J=this.length();if(J===0)this._x=0,this._y=0,this._z=0,this._w=1;else J=1/J,this._x=this._x*J,this._y=this._y*J,this._z=this._z*J,this._w=this._w*J;return this._onChangeCallback(),this}multiply(J){return this.multiplyQuaternions(this,J)}premultiply(J){return this.multiplyQuaternions(J,this)}multiplyQuaternions(J,Q){let{_x:$,_y:W,_z:Z,_w:K}=J,H=Q._x,Y=Q._y,X=Q._z,U=Q._w;return this._x=$*U+K*H+W*X-Z*Y,this._y=W*U+K*Y+Z*H-$*X,this._z=Z*U+K*X+$*Y-W*H,this._w=K*U-$*H-W*Y-Z*X,this._onChangeCallback(),this}slerp(J,Q){let{_x:$,_y:W,_z:Z,_w:K}=J,H=this.dot(J);if(H<0)$=-$,W=-W,Z=-Z,K=-K,H=-H;let Y=1-Q;if(H<0.9995){let X=Math.acos(H),U=Math.sin(X);Y=Math.sin(Y*X)/U,Q=Math.sin(Q*X)/U,this._x=this._x*Y+$*Q,this._y=this._y*Y+W*Q,this._z=this._z*Y+Z*Q,this._w=this._w*Y+K*Q,this._onChangeCallback()}else this._x=this._x*Y+$*Q,this._y=this._y*Y+W*Q,this._z=this._z*Y+Z*Q,this._w=this._w*Y+K*Q,this.normalize();return this}slerpQuaternions(J,Q,$){return this.copy(J).slerp(Q,$)}random(){let J=2*Math.PI*Math.random(),Q=2*Math.PI*Math.random(),$=Math.random(),W=Math.sqrt(1-$),Z=Math.sqrt($);return this.set(W*Math.sin(J),W*Math.cos(J),Z*Math.sin(Q),Z*Math.cos(Q))}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._w===this._w}fromArray(J,Q=0){return this._x=J[Q],this._y=J[Q+1],this._z=J[Q+2],this._w=J[Q+3],this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._w,J}fromBufferAttribute(J,Q){return this._x=J.getX(Q),this._y=J.getY(Q),this._z=J.getZ(Q),this._w=J.getW(Q),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class f{static{this.prototype.isVector3=!0}constructor(J=0,Q=0,$=0){this.x=J,this.y=Q,this.z=$}set(J,Q,$){if($===void 0)$=this.z;return this.x=J,this.y=Q,this.z=$,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;default:throw new Error("THREE.Vector3: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this}multiplyVectors(J,Q){return this.x=J.x*Q.x,this.y=J.y*Q.y,this.z=J.z*Q.z,this}applyEuler(J){return this.applyQuaternion(SW.setFromEuler(J))}applyAxisAngle(J,Q){return this.applyQuaternion(SW.setFromAxisAngle(J,Q))}applyMatrix3(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements;return this.x=Z[0]*Q+Z[3]*$+Z[6]*W,this.y=Z[1]*Q+Z[4]*$+Z[7]*W,this.z=Z[2]*Q+Z[5]*$+Z[8]*W,this}applyNormalMatrix(J){return this.applyMatrix3(J).normalize()}applyMatrix4(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements,K=1/(Z[3]*Q+Z[7]*$+Z[11]*W+Z[15]);return this.x=(Z[0]*Q+Z[4]*$+Z[8]*W+Z[12])*K,this.y=(Z[1]*Q+Z[5]*$+Z[9]*W+Z[13])*K,this.z=(Z[2]*Q+Z[6]*$+Z[10]*W+Z[14])*K,this}applyQuaternion(J){let Q=this.x,$=this.y,W=this.z,Z=J.x,K=J.y,H=J.z,Y=J.w,X=2*(K*W-H*$),U=2*(H*Q-Z*W),N=2*(Z*$-K*Q);return this.x=Q+Y*X+K*N-H*U,this.y=$+Y*U+H*X-Z*N,this.z=W+Y*N+Z*U-K*X,this}project(J){return this.applyMatrix4(J.matrixWorldInverse).applyMatrix4(J.projectionMatrix)}unproject(J){return this.applyMatrix4(J.projectionMatrixInverse).applyMatrix4(J.matrixWorld)}transformDirection(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements;return this.x=Z[0]*Q+Z[4]*$+Z[8]*W,this.y=Z[1]*Q+Z[5]*$+Z[9]*W,this.z=Z[2]*Q+Z[6]*$+Z[10]*W,this.normalize()}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this}divideScalar(J){return this.multiplyScalar(1/J)}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this}clamp(J,Q){return this.x=d0(this.x,J.x,Q.x),this.y=d0(this.y,J.y,Q.y),this.z=d0(this.z,J.z,Q.z),this}clampScalar(J,Q){return this.x=d0(this.x,J,Q),this.y=d0(this.y,J,Q),this.z=d0(this.z,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(d0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this}cross(J){return this.crossVectors(this,J)}crossVectors(J,Q){let{x:$,y:W,z:Z}=J,K=Q.x,H=Q.y,Y=Q.z;return this.x=W*Y-Z*H,this.y=Z*K-$*Y,this.z=$*H-W*K,this}projectOnVector(J){let Q=J.lengthSq();if(Q===0)return this.set(0,0,0);let $=J.dot(this)/Q;return this.copy(J).multiplyScalar($)}projectOnPlane(J){return HQ.copy(this).projectOnVector(J),this.sub(HQ)}reflect(J){return this.sub(HQ.copy(J).multiplyScalar(2*this.dot(J)))}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(d0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y,W=this.z-J.z;return Q*Q+$*$+W*W}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)+Math.abs(this.z-J.z)}setFromSpherical(J){return this.setFromSphericalCoords(J.radius,J.phi,J.theta)}setFromSphericalCoords(J,Q,$){let W=Math.sin(Q)*J;return this.x=W*Math.sin($),this.y=Math.cos(Q)*J,this.z=W*Math.cos($),this}setFromCylindrical(J){return this.setFromCylindricalCoords(J.radius,J.theta,J.y)}setFromCylindricalCoords(J,Q,$){return this.x=J*Math.sin(Q),this.y=$,this.z=J*Math.cos(Q),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this}setFromMatrixScale(J){let Q=this.setFromMatrixColumn(J,0).length(),$=this.setFromMatrixColumn(J,1).length(),W=this.setFromMatrixColumn(J,2).length();return this.x=Q,this.y=$,this.z=W,this}setFromMatrixColumn(J,Q){return this.fromArray(J.elements,Q*4)}setFromMatrix3Column(J,Q){return this.fromArray(J.elements,Q*3)}setFromEuler(J){return this.x=J._x,this.y=J._y,this.z=J._z,this}setFromColor(J){return this.x=J.r,this.y=J.g,this.z=J.b,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let J=Math.random()*Math.PI*2,Q=Math.random()*2-1,$=Math.sqrt(1-Q*Q);return this.x=$*Math.cos(J),this.y=Q,this.z=$*Math.sin(J),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var HQ=new f,SW=new W9;class x0{static{this.prototype.isMatrix3=!0}constructor(J,Q,$,W,Z,K,H,Y,X){if(this.elements=[1,0,0,0,1,0,0,0,1],J!==void 0)this.set(J,Q,$,W,Z,K,H,Y,X)}set(J,Q,$,W,Z,K,H,Y,X){let U=this.elements;return U[0]=J,U[1]=W,U[2]=H,U[3]=Q,U[4]=Z,U[5]=Y,U[6]=$,U[7]=K,U[8]=X,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],this}extractBasis(J,Q,$){return J.setFromMatrix3Column(this,0),Q.setFromMatrix3Column(this,1),$.setFromMatrix3Column(this,2),this}setFromMatrix4(J){let Q=J.elements;return this.set(Q[0],Q[4],Q[8],Q[1],Q[5],Q[9],Q[2],Q[6],Q[10]),this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,W=Q.elements,Z=this.elements,K=$[0],H=$[3],Y=$[6],X=$[1],U=$[4],N=$[7],E=$[2],G=$[5],q=$[8],R=W[0],B=W[3],F=W[6],D=W[1],I=W[4],z=W[7],V=W[2],_=W[5],C=W[8];return Z[0]=K*R+H*D+Y*V,Z[3]=K*B+H*I+Y*_,Z[6]=K*F+H*z+Y*C,Z[1]=X*R+U*D+N*V,Z[4]=X*B+U*I+N*_,Z[7]=X*F+U*z+N*C,Z[2]=E*R+G*D+q*V,Z[5]=E*B+G*I+q*_,Z[8]=E*F+G*z+q*C,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[3]*=J,Q[6]*=J,Q[1]*=J,Q[4]*=J,Q[7]*=J,Q[2]*=J,Q[5]*=J,Q[8]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8];return Q*K*U-Q*H*X-$*Z*U+$*H*Y+W*Z*X-W*K*Y}invert(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8],N=U*K-H*X,E=H*Y-U*Z,G=X*Z-K*Y,q=Q*N+$*E+W*G;if(q===0)return this.set(0,0,0,0,0,0,0,0,0);let R=1/q;return J[0]=N*R,J[1]=(W*X-U*$)*R,J[2]=(H*$-W*K)*R,J[3]=E*R,J[4]=(U*Q-W*Y)*R,J[5]=(W*Z-H*Q)*R,J[6]=G*R,J[7]=($*Y-X*Q)*R,J[8]=(K*Q-$*Z)*R,this}transpose(){let J,Q=this.elements;return J=Q[1],Q[1]=Q[3],Q[3]=J,J=Q[2],Q[2]=Q[6],Q[6]=J,J=Q[5],Q[5]=Q[7],Q[7]=J,this}getNormalMatrix(J){return this.setFromMatrix4(J).invert().transpose()}transposeIntoArray(J){let Q=this.elements;return J[0]=Q[0],J[1]=Q[3],J[2]=Q[6],J[3]=Q[1],J[4]=Q[4],J[5]=Q[7],J[6]=Q[2],J[7]=Q[5],J[8]=Q[8],this}setUvTransform(J,Q,$,W,Z,K,H){let Y=Math.cos(Z),X=Math.sin(Z);return this.set($*Y,$*X,-$*(Y*K+X*H)+K+J,-W*X,W*Y,-W*(-X*K+Y*H)+H+Q,0,0,1),this}scale(J,Q){return r9("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(YQ.makeScale(J,Q)),this}rotate(J){return r9("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(YQ.makeRotation(-J)),this}translate(J,Q){return r9("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(YQ.makeTranslation(J,Q)),this}makeTranslation(J,Q){if(J.isVector2)this.set(1,0,J.x,0,1,J.y,0,0,1);else this.set(1,0,J,0,1,Q,0,0,1);return this}makeRotation(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,$,Q,0,0,0,1),this}makeScale(J,Q){return this.set(J,0,0,0,Q,0,0,0,1),this}equals(J){let Q=this.elements,$=J.elements;for(let W=0;W<9;W++)if(Q[W]!==$[W])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<9;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J}clone(){return new this.constructor().fromArray(this.elements)}}var YQ=new x0,jW=new x0().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),vW=new x0().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function fH(){let J={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(Z,K,H){if(this.enabled===!1||K===H||!K||!H)return Z;if(this.spaces[K].transfer==="srgb")Z.r=L9(Z.r),Z.g=L9(Z.g),Z.b=L9(Z.b);if(this.spaces[K].primaries!==this.spaces[H].primaries)Z.applyMatrix3(this.spaces[K].toXYZ),Z.applyMatrix3(this.spaces[H].fromXYZ);if(this.spaces[H].transfer==="srgb")Z.r=S8(Z.r),Z.g=S8(Z.g),Z.b=S8(Z.b);return Z},workingToColorSpace:function(Z,K){return this.convert(Z,this.workingColorSpace,K)},colorSpaceToWorking:function(Z,K){return this.convert(Z,K,this.workingColorSpace)},getPrimaries:function(Z){return this.spaces[Z].primaries},getTransfer:function(Z){if(Z==="")return"linear";return this.spaces[Z].transfer},getToneMappingMode:function(Z){return this.spaces[Z].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(Z,K=this.workingColorSpace){return Z.fromArray(this.spaces[K].luminanceCoefficients)},define:function(Z){Object.assign(this.spaces,Z)},_getMatrix:function(Z,K,H){return Z.copy(this.spaces[H].fromXYZ).multiply(this.spaces[K].toXYZ)},_getDrawingBufferColorSpace:function(Z){return this.spaces[Z].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(Z=this.workingColorSpace){return this.spaces[Z].workingColorSpaceConfig.unpackColorSpace}},Q=[0.64,0.33,0.3,0.6,0.15,0.06],$=[0.2126,0.7152,0.0722],W=[0.3127,0.329];return J.define({["srgb-linear"]:{primaries:Q,whitePoint:W,transfer:"linear",toXYZ:jW,fromXYZ:vW,luminanceCoefficients:$,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:Q,whitePoint:W,transfer:"srgb",toXYZ:jW,fromXYZ:vW,luminanceCoefficients:$,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),J}var i0=fH();function L9(J){return J<0.04045?J*0.0773993808:Math.pow(J*0.9478672986+0.0521327014,2.4)}function S8(J){return J<0.0031308?J*12.92:1.055*Math.pow(J,0.41666)-0.055}var q8;class v${static getDataURL(J,Q="image/png"){if(/^data:/i.test(J.src))return J.src;if(typeof HTMLCanvasElement==="undefined")return J.src;let $;if(J instanceof HTMLCanvasElement)$=J;else{if(q8===void 0)q8=Y7("canvas");q8.width=J.width,q8.height=J.height;let W=q8.getContext("2d");if(J instanceof ImageData)W.putImageData(J,0,0);else W.drawImage(J,0,0,J.width,J.height);$=q8}return $.toDataURL(Q)}static sRGBToLinear(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap){let Q=Y7("canvas");Q.width=J.width,Q.height=J.height;let $=Q.getContext("2d");$.drawImage(J,0,0,J.width,J.height);let W=$.getImageData(0,0,J.width,J.height),Z=W.data;for(let K=0;K<Z.length;K++)Z[K]=L9(Z[K]/255)*255;return $.putImageData(W,0,0),Q}else if(J.data){let Q=J.data.slice(0);for(let $=0;$<Q.length;$++)if(Q instanceof Uint8Array||Q instanceof Uint8ClampedArray)Q[$]=Math.floor(L9(Q[$]/255)*255);else Q[$]=L9(Q[$]);return{data:Q,width:J.width,height:J.height}}else return j0("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),J}}var bH=0;class V7{constructor(J=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:bH++}),this.uuid=h9(),this.data=J,this.dataReady=!0,this.version=0}getSize(J){let Q=this.data;if(typeof HTMLVideoElement!=="undefined"&&Q instanceof HTMLVideoElement)J.set(Q.videoWidth,Q.videoHeight,0);else if(typeof VideoFrame!=="undefined"&&Q instanceof VideoFrame)J.set(Q.displayWidth,Q.displayHeight,0);else if(Q!==null)J.set(Q.width||0,Q.height||0,Q.depth||0);else J.set(0,0,0);return J}set needsUpdate(J){if(J===!0)this.version++}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.images[this.uuid]!==void 0)return J.images[this.uuid];let $={uuid:this.uuid,url:""},W=this.data;if(W!==null){let Z;if(Array.isArray(W)){Z=[];for(let K=0,H=W.length;K<H;K++)if(W[K].isDataTexture)Z.push(XQ(W[K].image));else Z.push(XQ(W[K]))}else Z=XQ(W);$.url=Z}if(!Q)J.images[this.uuid]=$;return $}}function XQ(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap)return v$.getDataURL(J);else if(J.data)return{data:Array.from(J.data),width:J.width,height:J.height,type:J.data.constructor.name};else return j0("Texture: Unable to serialize Texture."),{}}var hH=0,UQ=new f;class PJ extends B9{constructor(J=PJ.DEFAULT_IMAGE,Q=PJ.DEFAULT_MAPPING,$=1001,W=1001,Z=1006,K=1008,H=1023,Y=1009,X=PJ.DEFAULT_ANISOTROPY,U=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:hH++}),this.uuid=h9(),this.name="",this.source=new V7(J),this.mipmaps=[],this.mapping=Q,this.channel=0,this.wrapS=$,this.wrapT=W,this.magFilter=Z,this.minFilter=K,this.anisotropy=X,this.format=H,this.internalFormat=null,this.type=Y,this.offset=new F0(0,0),this.repeat=new F0(1,1),this.center=new F0(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new x0,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=U,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=J&&J.depth&&J.depth>1?!0:!1,this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(UQ).x}get height(){return this.source.getSize(UQ).y}get depth(){return this.source.getSize(UQ).z}get image(){return this.source.data}set image(J){this.source.data=J}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(J){return this.name=J.name,this.source=J.source,this.mipmaps=J.mipmaps.slice(0),this.mapping=J.mapping,this.channel=J.channel,this.wrapS=J.wrapS,this.wrapT=J.wrapT,this.magFilter=J.magFilter,this.minFilter=J.minFilter,this.anisotropy=J.anisotropy,this.format=J.format,this.internalFormat=J.internalFormat,this.type=J.type,this.normalized=J.normalized,this.offset.copy(J.offset),this.repeat.copy(J.repeat),this.center.copy(J.center),this.rotation=J.rotation,this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrix.copy(J.matrix),this.generateMipmaps=J.generateMipmaps,this.mipmapsAutoUpdate=J.mipmapsAutoUpdate,this.premultiplyAlpha=J.premultiplyAlpha,this.flipY=J.flipY,this.unpackAlignment=J.unpackAlignment,this.colorSpace=J.colorSpace,this.renderTarget=J.renderTarget,this.isRenderTargetTexture=J.isRenderTargetTexture,this.isPMREMTexture=J.isPMREMTexture,this.isArrayTexture=J.isArrayTexture,this.userData=JSON.parse(JSON.stringify(J.userData)),this.needsUpdate=!0,this}setValues(J){for(let Q in J){let $=J[Q];if($===void 0){j0(`Texture.setValues(): parameter '${Q}' has value of undefined.`);continue}let W=this[Q];if(W===void 0){j0(`Texture.setValues(): property '${Q}' does not exist.`);continue}if(W&&$&&(W.isVector2&&$.isVector2))W.copy($);else if(W&&$&&(W.isVector3&&$.isVector3))W.copy($);else if(W&&$&&(W.isMatrix3&&$.isMatrix3))W.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.textures[this.uuid]!==void 0)return J.textures[this.uuid];let $={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(J).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)$.userData=this.userData;if(!Q)J.textures[this.uuid]=$;return $}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(J){if(this.mapping!==300)return J;if(J.applyMatrix3(this.matrix),J.x<0||J.x>1)switch(this.wrapS){case 1000:J.x=J.x-Math.floor(J.x);break;case 1001:J.x=J.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.x)%2)===1)J.x=Math.ceil(J.x)-J.x;else J.x=J.x-Math.floor(J.x);break}if(J.y<0||J.y>1)switch(this.wrapT){case 1000:J.y=J.y-Math.floor(J.y);break;case 1001:J.y=J.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.y)%2)===1)J.y=Math.ceil(J.y)-J.y;else J.y=J.y-Math.floor(J.y);break}if(this.flipY)J.y=1-J.y;return J}set needsUpdate(J){if(J===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(J){if(J===!0)this.pmremVersion++}}PJ.DEFAULT_IMAGE=null;PJ.DEFAULT_MAPPING=300;PJ.DEFAULT_ANISOTROPY=1;class GJ{static{this.prototype.isVector4=!0}constructor(J=0,Q=0,$=0,W=1){this.x=J,this.y=Q,this.z=$,this.w=W}get width(){return this.z}set width(J){this.z=J}get height(){return this.w}set height(J){this.w=J}set(J,Q,$,W){return this.x=J,this.y=Q,this.z=$,this.w=W,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this.w=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setW(J){return this.w=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;case 3:this.w=Q;break;default:throw new Error("THREE.Vector4: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this.w=J.w!==void 0?J.w:1,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this.w+=J.w,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this.w+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this.w=J.w+Q.w,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this.w+=J.w*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this.w-=J.w,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this.w-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this.w=J.w-Q.w,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this.w*=J.w,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this.w*=J,this}applyMatrix4(J){let Q=this.x,$=this.y,W=this.z,Z=this.w,K=J.elements;return this.x=K[0]*Q+K[4]*$+K[8]*W+K[12]*Z,this.y=K[1]*Q+K[5]*$+K[9]*W+K[13]*Z,this.z=K[2]*Q+K[6]*$+K[10]*W+K[14]*Z,this.w=K[3]*Q+K[7]*$+K[11]*W+K[15]*Z,this}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this.w/=J.w,this}divideScalar(J){return this.multiplyScalar(1/J)}setAxisAngleFromQuaternion(J){this.w=2*Math.acos(J.w);let Q=Math.sqrt(1-J.w*J.w);if(Q<0.0001)this.x=1,this.y=0,this.z=0;else this.x=J.x/Q,this.y=J.y/Q,this.z=J.z/Q;return this}setAxisAngleFromRotationMatrix(J){let Q,$,W,Z,K=0.01,H=0.1,Y=J.elements,X=Y[0],U=Y[4],N=Y[8],E=Y[1],G=Y[5],q=Y[9],R=Y[2],B=Y[6],F=Y[10];if(Math.abs(U-E)<0.01&&Math.abs(N-R)<0.01&&Math.abs(q-B)<0.01){if(Math.abs(U+E)<0.1&&Math.abs(N+R)<0.1&&Math.abs(q+B)<0.1&&Math.abs(X+G+F-3)<0.1)return this.set(1,0,0,0),this;Q=Math.PI;let I=(X+1)/2,z=(G+1)/2,V=(F+1)/2,_=(U+E)/4,C=(N+R)/4,O=(q+B)/4;if(I>z&&I>V)if(I<0.01)$=0,W=0.707106781,Z=0.707106781;else $=Math.sqrt(I),W=_/$,Z=C/$;else if(z>V)if(z<0.01)$=0.707106781,W=0,Z=0.707106781;else W=Math.sqrt(z),$=_/W,Z=O/W;else if(V<0.01)$=0.707106781,W=0.707106781,Z=0;else Z=Math.sqrt(V),$=C/Z,W=O/Z;return this.set($,W,Z,Q),this}let D=Math.sqrt((B-q)*(B-q)+(N-R)*(N-R)+(E-U)*(E-U));if(Math.abs(D)<0.001)D=1;return this.x=(B-q)/D,this.y=(N-R)/D,this.z=(E-U)/D,this.w=Math.acos((X+G+F-1)/2),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this.w=Q[15],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this.w=Math.min(this.w,J.w),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this.w=Math.max(this.w,J.w),this}clamp(J,Q){return this.x=d0(this.x,J.x,Q.x),this.y=d0(this.y,J.y,Q.y),this.z=d0(this.z,J.z,Q.z),this.w=d0(this.w,J.w,Q.w),this}clampScalar(J,Q){return this.x=d0(this.x,J,Q),this.y=d0(this.y,J,Q),this.z=d0(this.z,J,Q),this.w=d0(this.w,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(d0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z+this.w*J.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this.w+=(J.w-this.w)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this.w=J.w+(Q.w-J.w)*$,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z&&J.w===this.w}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this.w=J[Q+3],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J[Q+3]=this.w,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this.w=J.getW(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class y$ extends B9{constructor(J=1,Q=1,$={}){super();$=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},$),this.isRenderTarget=!0,this.width=J,this.height=Q,this.depth=$.depth,this.scissor=new GJ(0,0,J,Q),this.scissorTest=!1,this.viewport=new GJ(0,0,J,Q),this.textures=[];let W=$.count;for(let Z=0;Z<W;Z++)this.textures[Z]=new PJ({width:J,height:Q,depth:$.depth}),this.textures[Z].isRenderTargetTexture=!0,this.textures[Z].renderTarget=this;this._setTextureOptions($),this.depthBuffer=$.depthBuffer,this.stencilBuffer=$.stencilBuffer,this.resolveColorBuffer=$.resolveColorBuffer,this.resolveDepthBuffer=$.resolveDepthBuffer,this.resolveStencilBuffer=$.resolveStencilBuffer,this.storeMultisampledColorBuffer=$.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=$.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=$.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=$.depthTexture,this.samples=$.samples,this.multiview=$.multiview,this.useArrayDepthTexture=$.useArrayDepthTexture}_setTextureOptions(J={}){let Q={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(J.mapping!==void 0)Q.mapping=J.mapping;if(J.wrapS!==void 0)Q.wrapS=J.wrapS;if(J.wrapT!==void 0)Q.wrapT=J.wrapT;if(J.wrapR!==void 0)Q.wrapR=J.wrapR;if(J.magFilter!==void 0)Q.magFilter=J.magFilter;if(J.minFilter!==void 0)Q.minFilter=J.minFilter;if(J.format!==void 0)Q.format=J.format;if(J.type!==void 0)Q.type=J.type;if(J.anisotropy!==void 0)Q.anisotropy=J.anisotropy;if(J.colorSpace!==void 0)Q.colorSpace=J.colorSpace;if(J.flipY!==void 0)Q.flipY=J.flipY;if(J.generateMipmaps!==void 0)Q.generateMipmaps=J.generateMipmaps;if(J.mipmapsAutoUpdate!==void 0)Q.mipmapsAutoUpdate=J.mipmapsAutoUpdate;if(J.internalFormat!==void 0)Q.internalFormat=J.internalFormat;for(let $=0;$<this.textures.length;$++)this.textures[$].setValues(Q)}get texture(){return this.textures[0]}set texture(J){this.textures[0]=J}set depthTexture(J){if(this._depthTexture!==null&&this._depthTexture.renderTarget===this)this._depthTexture.renderTarget=null;if(J!==null&&J.renderTarget===null)J.renderTarget=this;this._depthTexture=J}get depthTexture(){return this._depthTexture}setSize(J,Q,$=1){if(this.width!==J||this.height!==Q||this.depth!==$){this.width=J,this.height=Q,this.depth=$;for(let W=0,Z=this.textures.length;W<Z;W++)if(this.textures[W].image.width=J,this.textures[W].image.height=Q,this.textures[W].image.depth=$,this.textures[W].isData3DTexture!==!0)this.textures[W].isArrayTexture=this.textures[W].image.depth>1;this.dispose()}this.viewport.set(0,0,J,Q),this.scissor.set(0,0,J,Q)}clone(){return new this.constructor().copy(this)}copy(J){this.width=J.width,this.height=J.height,this.depth=J.depth,this.scissor.copy(J.scissor),this.scissorTest=J.scissorTest,this.viewport.copy(J.viewport),this.textures.length=0;for(let Q=0,$=J.textures.length;Q<$;Q++){this.textures[Q]=J.textures[Q].clone(),this.textures[Q].isRenderTargetTexture=!0,this.textures[Q].renderTarget=this;let W=Object.assign({},J.textures[Q].image);this.textures[Q].source=new V7(W)}if(this.depthBuffer=J.depthBuffer,this.stencilBuffer=J.stencilBuffer,this.resolveColorBuffer=J.resolveColorBuffer,this.resolveDepthBuffer=J.resolveDepthBuffer,this.resolveStencilBuffer=J.resolveStencilBuffer,this.storeMultisampledColorBuffer=J.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=J.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=J.storeMultisampledStencilBuffer,J.depthTexture!==null)if(J.depthTexture.renderTarget===J){let Q=J.depthTexture.clone();Q.renderTarget=null,this.depthTexture=Q}else this.depthTexture=J.depthTexture;else this.depthTexture=null;return this.samples=J.samples,this.multiview=J.multiview,this.useArrayDepthTexture=J.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class nJ extends y${constructor(J=1,Q=1,$={}){super(J,Q,$);this.isWebGLRenderTarget=!0}}class T6 extends PJ{constructor(J=null,Q=1,$=1,W=1){super(null);this.isDataArrayTexture=!0,this.image={data:J,width:Q,height:$,depth:W},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}addLayerUpdate(J){this.layerUpdates.add(J)}clearLayerUpdates(){this.layerUpdates.clear()}}class f$ extends PJ{constructor(J=null,Q=1,$=1,W=1){super(null);this.isData3DTexture=!0,this.image={data:J,width:Q,height:$,depth:W},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}}class t0{static{this.prototype.isMatrix4=!0}constructor(J,Q,$,W,Z,K,H,Y,X,U,N,E,G,q,R,B){if(this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],J!==void 0)this.set(J,Q,$,W,Z,K,H,Y,X,U,N,E,G,q,R,B)}set(J,Q,$,W,Z,K,H,Y,X,U,N,E,G,q,R,B){let F=this.elements;return F[0]=J,F[4]=Q,F[8]=$,F[12]=W,F[1]=Z,F[5]=K,F[9]=H,F[13]=Y,F[2]=X,F[6]=U,F[10]=N,F[14]=E,F[3]=G,F[7]=q,F[11]=R,F[15]=B,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new t0().fromArray(this.elements)}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],Q[9]=$[9],Q[10]=$[10],Q[11]=$[11],Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],Q[15]=$[15],this}copyPosition(J){let Q=this.elements,$=J.elements;return Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],this}setFromMatrix3(J){let Q=J.elements;return this.set(Q[0],Q[3],Q[6],0,Q[1],Q[4],Q[7],0,Q[2],Q[5],Q[8],0,0,0,0,1),this}extractBasis(J,Q,$){if(this.determinantAffine()===0)return J.set(1,0,0),Q.set(0,1,0),$.set(0,0,1),this;return J.setFromMatrixColumn(this,0),Q.setFromMatrixColumn(this,1),$.setFromMatrixColumn(this,2),this}makeBasis(J,Q,$){return this.set(J.x,Q.x,$.x,0,J.y,Q.y,$.y,0,J.z,Q.z,$.z,0,0,0,0,1),this}extractRotation(J){if(J.determinantAffine()===0)return this.identity();let Q=this.elements,$=J.elements,W=1/F8.setFromMatrixColumn(J,0).length(),Z=1/F8.setFromMatrixColumn(J,1).length(),K=1/F8.setFromMatrixColumn(J,2).length();return Q[0]=$[0]*W,Q[1]=$[1]*W,Q[2]=$[2]*W,Q[3]=0,Q[4]=$[4]*Z,Q[5]=$[5]*Z,Q[6]=$[6]*Z,Q[7]=0,Q[8]=$[8]*K,Q[9]=$[9]*K,Q[10]=$[10]*K,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromEuler(J){let Q=this.elements,$=J.x,W=J.y,Z=J.z,K=Math.cos($),H=Math.sin($),Y=Math.cos(W),X=Math.sin(W),U=Math.cos(Z),N=Math.sin(Z);if(J.order==="XYZ"){let E=K*U,G=K*N,q=H*U,R=H*N;Q[0]=Y*U,Q[4]=-Y*N,Q[8]=X,Q[1]=G+q*X,Q[5]=E-R*X,Q[9]=-H*Y,Q[2]=R-E*X,Q[6]=q+G*X,Q[10]=K*Y}else if(J.order==="YXZ"){let E=Y*U,G=Y*N,q=X*U,R=X*N;Q[0]=E+R*H,Q[4]=q*H-G,Q[8]=K*X,Q[1]=K*N,Q[5]=K*U,Q[9]=-H,Q[2]=G*H-q,Q[6]=R+E*H,Q[10]=K*Y}else if(J.order==="ZXY"){let E=Y*U,G=Y*N,q=X*U,R=X*N;Q[0]=E-R*H,Q[4]=-K*N,Q[8]=q+G*H,Q[1]=G+q*H,Q[5]=K*U,Q[9]=R-E*H,Q[2]=-K*X,Q[6]=H,Q[10]=K*Y}else if(J.order==="ZYX"){let E=K*U,G=K*N,q=H*U,R=H*N;Q[0]=Y*U,Q[4]=q*X-G,Q[8]=E*X+R,Q[1]=Y*N,Q[5]=R*X+E,Q[9]=G*X-q,Q[2]=-X,Q[6]=H*Y,Q[10]=K*Y}else if(J.order==="YZX"){let E=K*Y,G=K*X,q=H*Y,R=H*X;Q[0]=Y*U,Q[4]=R-E*N,Q[8]=q*N+G,Q[1]=N,Q[5]=K*U,Q[9]=-H*U,Q[2]=-X*U,Q[6]=G*N+q,Q[10]=E-R*N}else if(J.order==="XZY"){let E=K*Y,G=K*X,q=H*Y,R=H*X;Q[0]=Y*U,Q[4]=-N,Q[8]=X*U,Q[1]=E*N+R,Q[5]=K*U,Q[9]=G*N-q,Q[2]=q*N-G,Q[6]=H*U,Q[10]=R*N+E}return Q[3]=0,Q[7]=0,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromQuaternion(J){return this.compose(xH,J,gH)}lookAt(J,Q,$){let W=this.elements;if(pJ.subVectors(J,Q),pJ.lengthSq()===0)pJ.z=1;if(pJ.normalize(),C9.crossVectors($,pJ),C9.lengthSq()===0){if(Math.abs($.z)===1)pJ.x+=0.0001;else pJ.z+=0.0001;pJ.normalize(),C9.crossVectors($,pJ)}return C9.normalize(),m7.crossVectors(pJ,C9),W[0]=C9.x,W[4]=m7.x,W[8]=pJ.x,W[1]=C9.y,W[5]=m7.y,W[9]=pJ.y,W[2]=C9.z,W[6]=m7.z,W[10]=pJ.z,this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,W=Q.elements,Z=this.elements,K=$[0],H=$[4],Y=$[8],X=$[12],U=$[1],N=$[5],E=$[9],G=$[13],q=$[2],R=$[6],B=$[10],F=$[14],D=$[3],I=$[7],z=$[11],V=$[15],_=W[0],C=W[4],O=W[8],k=W[12],T=W[1],d=W[5],S=W[9],g=W[13],b=W[2],P=W[6],x=W[10],c=W[14],v=W[3],J0=W[7],u=W[11],a=W[15];return Z[0]=K*_+H*T+Y*b+X*v,Z[4]=K*C+H*d+Y*P+X*J0,Z[8]=K*O+H*S+Y*x+X*u,Z[12]=K*k+H*g+Y*c+X*a,Z[1]=U*_+N*T+E*b+G*v,Z[5]=U*C+N*d+E*P+G*J0,Z[9]=U*O+N*S+E*x+G*u,Z[13]=U*k+N*g+E*c+G*a,Z[2]=q*_+R*T+B*b+F*v,Z[6]=q*C+R*d+B*P+F*J0,Z[10]=q*O+R*S+B*x+F*u,Z[14]=q*k+R*g+B*c+F*a,Z[3]=D*_+I*T+z*b+V*v,Z[7]=D*C+I*d+z*P+V*J0,Z[11]=D*O+I*S+z*x+V*u,Z[15]=D*k+I*g+z*c+V*a,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[4]*=J,Q[8]*=J,Q[12]*=J,Q[1]*=J,Q[5]*=J,Q[9]*=J,Q[13]*=J,Q[2]*=J,Q[6]*=J,Q[10]*=J,Q[14]*=J,Q[3]*=J,Q[7]*=J,Q[11]*=J,Q[15]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[4],W=J[8],Z=J[12],K=J[1],H=J[5],Y=J[9],X=J[13],U=J[2],N=J[6],E=J[10],G=J[14],q=J[3],R=J[7],B=J[11],F=J[15],D=Y*G-X*E,I=H*G-X*N,z=H*E-Y*N,V=K*G-X*U,_=K*E-Y*U,C=K*N-H*U;return Q*(R*D-B*I+F*z)-$*(q*D-B*V+F*_)+W*(q*I-R*V+F*C)-Z*(q*z-R*_+B*C)}determinantAffine(){let J=this.elements,Q=J[0],$=J[4],W=J[8],Z=J[1],K=J[5],H=J[9],Y=J[2],X=J[6],U=J[10];return Q*(K*U-H*X)-$*(Z*U-H*Y)+W*(Z*X-K*Y)}transpose(){let J=this.elements,Q;return Q=J[1],J[1]=J[4],J[4]=Q,Q=J[2],J[2]=J[8],J[8]=Q,Q=J[6],J[6]=J[9],J[9]=Q,Q=J[3],J[3]=J[12],J[12]=Q,Q=J[7],J[7]=J[13],J[13]=Q,Q=J[11],J[11]=J[14],J[14]=Q,this}setPosition(J,Q,$){let W=this.elements;if(J.isVector3)W[12]=J.x,W[13]=J.y,W[14]=J.z;else W[12]=J,W[13]=Q,W[14]=$;return this}invert(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8],N=J[9],E=J[10],G=J[11],q=J[12],R=J[13],B=J[14],F=J[15],D=Q*H-$*K,I=Q*Y-W*K,z=Q*X-Z*K,V=$*Y-W*H,_=$*X-Z*H,C=W*X-Z*Y,O=U*R-N*q,k=U*B-E*q,T=U*F-G*q,d=N*B-E*R,S=N*F-G*R,g=E*F-G*B,b=D*g-I*S+z*d+V*T-_*k+C*O;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/b;return J[0]=(H*g-Y*S+X*d)*P,J[1]=(W*S-$*g-Z*d)*P,J[2]=(R*C-B*_+F*V)*P,J[3]=(E*_-N*C-G*V)*P,J[4]=(Y*T-K*g-X*k)*P,J[5]=(Q*g-W*T+Z*k)*P,J[6]=(B*z-q*C-F*I)*P,J[7]=(U*C-E*z+G*I)*P,J[8]=(K*S-H*T+X*O)*P,J[9]=($*T-Q*S-Z*O)*P,J[10]=(q*_-R*z+F*D)*P,J[11]=(N*z-U*_-G*D)*P,J[12]=(H*k-K*d-Y*O)*P,J[13]=(Q*d-$*k+W*O)*P,J[14]=(R*I-q*V-B*D)*P,J[15]=(U*V-N*I+E*D)*P,this}scale(J){let Q=this.elements,$=J.x,W=J.y,Z=J.z;return Q[0]*=$,Q[4]*=W,Q[8]*=Z,Q[1]*=$,Q[5]*=W,Q[9]*=Z,Q[2]*=$,Q[6]*=W,Q[10]*=Z,Q[3]*=$,Q[7]*=W,Q[11]*=Z,this}getMaxScaleOnAxis(){let J=this.elements,Q=J[0]*J[0]+J[1]*J[1]+J[2]*J[2],$=J[4]*J[4]+J[5]*J[5]+J[6]*J[6],W=J[8]*J[8]+J[9]*J[9]+J[10]*J[10];return Math.sqrt(Math.max(Q,$,W))}makeTranslation(J,Q,$){if(J.isVector3)this.set(1,0,0,J.x,0,1,0,J.y,0,0,1,J.z,0,0,0,1);else this.set(1,0,0,J,0,1,0,Q,0,0,1,$,0,0,0,1);return this}makeRotationX(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(1,0,0,0,0,Q,-$,0,0,$,Q,0,0,0,0,1),this}makeRotationY(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,0,$,0,0,1,0,0,-$,0,Q,0,0,0,0,1),this}makeRotationZ(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,0,$,Q,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(J,Q){let $=Math.cos(Q),W=Math.sin(Q),Z=1-$,K=J.x,H=J.y,Y=J.z,X=Z*K,U=Z*H;return this.set(X*K+$,X*H-W*Y,X*Y+W*H,0,X*H+W*Y,U*H+$,U*Y-W*K,0,X*Y-W*H,U*Y+W*K,Z*Y*Y+$,0,0,0,0,1),this}makeScale(J,Q,$){return this.set(J,0,0,0,0,Q,0,0,0,0,$,0,0,0,0,1),this}makeShear(J,Q,$,W,Z,K){return this.set(1,$,Z,0,J,1,K,0,Q,W,1,0,0,0,0,1),this}compose(J,Q,$){let W=this.elements,Z=Q._x,K=Q._y,H=Q._z,Y=Q._w,X=Z+Z,U=K+K,N=H+H,E=Z*X,G=Z*U,q=Z*N,R=K*U,B=K*N,F=H*N,D=Y*X,I=Y*U,z=Y*N,V=$.x,_=$.y,C=$.z;return W[0]=(1-(R+F))*V,W[1]=(G+z)*V,W[2]=(q-I)*V,W[3]=0,W[4]=(G-z)*_,W[5]=(1-(E+F))*_,W[6]=(B+D)*_,W[7]=0,W[8]=(q+I)*C,W[9]=(B-D)*C,W[10]=(1-(E+R))*C,W[11]=0,W[12]=J.x,W[13]=J.y,W[14]=J.z,W[15]=1,this}decompose(J,Q,$){let W=this.elements;J.x=W[12],J.y=W[13],J.z=W[14];let Z=this.determinantAffine();if(Z===0)return $.set(1,1,1),Q.identity(),this;let K=F8.set(W[0],W[1],W[2]).length(),H=F8.set(W[4],W[5],W[6]).length(),Y=F8.set(W[8],W[9],W[10]).length();if(Z<0)K=-K;tJ.copy(this);let X=1/K,U=1/H,N=1/Y;return tJ.elements[0]*=X,tJ.elements[1]*=X,tJ.elements[2]*=X,tJ.elements[4]*=U,tJ.elements[5]*=U,tJ.elements[6]*=U,tJ.elements[8]*=N,tJ.elements[9]*=N,tJ.elements[10]*=N,Q.setFromRotationMatrix(tJ),$.x=K,$.y=H,$.z=Y,this}makePerspective(J,Q,$,W,Z,K,H=2000,Y=!1){let X=this.elements,U=2*Z/(Q-J),N=2*Z/($-W),E=(Q+J)/(Q-J),G=($+W)/($-W),q,R;if(Y)q=Z/(K-Z),R=K*Z/(K-Z);else if(H===2000)q=-(K+Z)/(K-Z),R=-2*K*Z/(K-Z);else if(H===2001)q=-K/(K-Z),R=-K*Z/(K-Z);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+H);return X[0]=U,X[4]=0,X[8]=E,X[12]=0,X[1]=0,X[5]=N,X[9]=G,X[13]=0,X[2]=0,X[6]=0,X[10]=q,X[14]=R,X[3]=0,X[7]=0,X[11]=-1,X[15]=0,this}makeOrthographic(J,Q,$,W,Z,K,H=2000,Y=!1){let X=this.elements,U=2/(Q-J),N=2/($-W),E=-(Q+J)/(Q-J),G=-($+W)/($-W),q,R;if(Y)q=1/(K-Z),R=K/(K-Z);else if(H===2000)q=-2/(K-Z),R=-(K+Z)/(K-Z);else if(H===2001)q=-1/(K-Z),R=-Z/(K-Z);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+H);return X[0]=U,X[4]=0,X[8]=0,X[12]=E,X[1]=0,X[5]=N,X[9]=0,X[13]=G,X[2]=0,X[6]=0,X[10]=q,X[14]=R,X[3]=0,X[7]=0,X[11]=0,X[15]=1,this}equals(J){let Q=this.elements,$=J.elements;for(let W=0;W<16;W++)if(Q[W]!==$[W])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<16;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J[Q+9]=$[9],J[Q+10]=$[10],J[Q+11]=$[11],J[Q+12]=$[12],J[Q+13]=$[13],J[Q+14]=$[14],J[Q+15]=$[15],J}}var F8=new f,tJ=new t0,xH=new f(0,0,0),gH=new f(1,1,1),C9=new f,m7=new f,pJ=new f,yW=new t0,fW=new W9;class dJ{constructor(J=0,Q=0,$=0,W=dJ.DEFAULT_ORDER){this.isEuler=!0,this._x=J,this._y=Q,this._z=$,this._order=W}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get order(){return this._order}set order(J){this._order=J,this._onChangeCallback()}set(J,Q,$,W=this._order){return this._x=J,this._y=Q,this._z=$,this._order=W,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(J){return this._x=J._x,this._y=J._y,this._z=J._z,this._order=J._order,this._onChangeCallback(),this}setFromRotationMatrix(J,Q=this._order,$=!0){let W=J.elements,Z=W[0],K=W[4],H=W[8],Y=W[1],X=W[5],U=W[9],N=W[2],E=W[6],G=W[10];switch(Q){case"XYZ":if(this._y=Math.asin(d0(H,-1,1)),Math.abs(H)<0.9999999)this._x=Math.atan2(-U,G),this._z=Math.atan2(-K,Z);else this._x=Math.atan2(E,X),this._z=0;break;case"YXZ":if(this._x=Math.asin(-d0(U,-1,1)),Math.abs(U)<0.9999999)this._y=Math.atan2(H,G),this._z=Math.atan2(Y,X);else this._y=Math.atan2(-N,Z),this._z=0;break;case"ZXY":if(this._x=Math.asin(d0(E,-1,1)),Math.abs(E)<0.9999999)this._y=Math.atan2(-N,G),this._z=Math.atan2(-K,X);else this._y=0,this._z=Math.atan2(Y,Z);break;case"ZYX":if(this._y=Math.asin(-d0(N,-1,1)),Math.abs(N)<0.9999999)this._x=Math.atan2(E,G),this._z=Math.atan2(Y,Z);else this._x=0,this._z=Math.atan2(-K,X);break;case"YZX":if(this._z=Math.asin(d0(Y,-1,1)),Math.abs(Y)<0.9999999)this._x=Math.atan2(-U,X),this._y=Math.atan2(-N,Z);else this._x=0,this._y=Math.atan2(H,G);break;case"XZY":if(this._z=Math.asin(-d0(K,-1,1)),Math.abs(K)<0.9999999)this._x=Math.atan2(E,X),this._y=Math.atan2(H,Z);else this._x=Math.atan2(-U,G),this._y=0;break;default:j0("Euler: .setFromRotationMatrix() encountered an unknown order: "+Q)}if(this._order=Q,$===!0)this._onChangeCallback();return this}setFromQuaternion(J,Q,$){return yW.makeRotationFromQuaternion(J),this.setFromRotationMatrix(yW,Q,$)}setFromVector3(J,Q=this._order){return this.set(J.x,J.y,J.z,Q)}reorder(J){return fW.setFromEuler(this),this.setFromQuaternion(fW,J)}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._order===this._order}fromArray(J){if(this._x=J[0],this._y=J[1],this._z=J[2],J[3]!==void 0)this._order=J[3];return this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._order,J}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}dJ.DEFAULT_ORDER="XYZ";class w6{constructor(){this.mask=1}set(J){this.mask=(1<<J|0)>>>0}enable(J){this.mask|=1<<J|0}enableAll(){this.mask=-1}toggle(J){this.mask^=1<<J|0}disable(J){this.mask&=~(1<<J|0)}disableAll(){this.mask=0}test(J){return(this.mask&J.mask)!==0}isEnabled(J){return(this.mask&(1<<J|0))!==0}}var pH=0,bW=new f,D8=new W9,F9=new t0,l7=new f,o8=new f,mH=new f,lH=new W9,hW=new f(1,0,0),xW=new f(0,1,0),gW=new f(0,0,1),pW={type:"added"},dH={type:"removed"},O8={type:"childadded",child:null},NQ={type:"childremoved",child:null};class FJ extends B9{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:pH++}),this.uuid=h9(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=FJ.DEFAULT_UP.clone();let J=new f,Q=new dJ,$=new W9,W=new f(1,1,1);function Z(){$.setFromEuler(Q,!1)}function K(){Q.setFromQuaternion($,void 0,!1)}Q._onChange(Z),$._onChange(K),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:J},rotation:{configurable:!0,enumerable:!0,value:Q},quaternion:{configurable:!0,enumerable:!0,value:$},scale:{configurable:!0,enumerable:!0,value:W},modelViewMatrix:{value:new t0},normalMatrix:{value:new x0}}),this.matrix=new t0,this.matrixWorld=new t0,this.matrixAutoUpdate=FJ.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=FJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new w6,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrix.premultiply(J),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null)this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(J){return this.quaternion.premultiply(J),this}setRotationFromAxisAngle(J,Q){this.quaternion.setFromAxisAngle(J,Q)}setRotationFromEuler(J){this.quaternion.setFromEuler(J,!0)}setRotationFromMatrix(J){this.quaternion.setFromRotationMatrix(J)}setRotationFromQuaternion(J){this.quaternion.copy(J)}rotateOnAxis(J,Q){return D8.setFromAxisAngle(J,Q),this.quaternion.multiply(D8),this}rotateOnWorldAxis(J,Q){return D8.setFromAxisAngle(J,Q),this.quaternion.premultiply(D8),this}rotateX(J){return this.rotateOnAxis(hW,J)}rotateY(J){return this.rotateOnAxis(xW,J)}rotateZ(J){return this.rotateOnAxis(gW,J)}translateOnAxis(J,Q){return bW.copy(J).applyQuaternion(this.quaternion),this.position.add(bW.multiplyScalar(Q)),this}translateX(J){return this.translateOnAxis(hW,J)}translateY(J){return this.translateOnAxis(xW,J)}translateZ(J){return this.translateOnAxis(gW,J)}localToWorld(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(this.matrixWorld)}worldToLocal(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(F9.copy(this.matrixWorld).invert())}lookAt(J,Q,$){if(J.isVector3)l7.copy(J);else l7.set(J,Q,$);let W=this.parent;if(this.updateWorldMatrix(!0,!1),o8.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)F9.lookAt(o8,l7,this.up);else F9.lookAt(l7,o8,this.up);if(this.quaternion.setFromRotationMatrix(F9),W)F9.extractRotation(W.matrixWorld),D8.setFromRotationMatrix(F9),this.quaternion.premultiply(D8.invert())}add(J){if(arguments.length>1){for(let Q=0;Q<arguments.length;Q++)this.add(arguments[Q]);return this}if(J===this)return y0("Object3D.add: object can't be added as a child of itself.",J),this;if(J&&J.isObject3D)J.removeFromParent(),J.parent=this,this.children.push(J),J.dispatchEvent(pW),O8.child=J,this.dispatchEvent(O8),O8.child=null;else y0("Object3D.add: object not an instance of THREE.Object3D.",J);return this}remove(J){if(arguments.length>1){for(let $=0;$<arguments.length;$++)this.remove(arguments[$]);return this}let Q=this.children.indexOf(J);if(Q!==-1)J.parent=null,this.children.splice(Q,1),J.dispatchEvent(dH),NQ.child=J,this.dispatchEvent(NQ),NQ.child=null;return this}removeFromParent(){let J=this.parent;if(J!==null)J.remove(this);return this}clear(){return this.remove(...this.children)}attach(J){if(this.updateWorldMatrix(!0,!1),F9.copy(this.matrixWorld).invert(),J.parent!==null)J.parent.updateWorldMatrix(!0,!1),F9.multiply(J.parent.matrixWorld);return J.applyMatrix4(F9),J.removeFromParent(),J.parent=this,this.children.push(J),J.updateWorldMatrix(!1,!0),J.dispatchEvent(pW),O8.child=J,this.dispatchEvent(O8),O8.child=null,this}getObjectById(J){return this.getObjectByProperty("id",J)}getObjectByName(J){return this.getObjectByProperty("name",J)}getObjectByProperty(J,Q){if(this[J]===Q)return this;for(let $=0,W=this.children.length;$<W;$++){let K=this.children[$].getObjectByProperty(J,Q);if(K!==void 0)return K}return}getObjectsByProperty(J,Q,$=[]){if(this[J]===Q)$.push(this);let W=this.children;for(let Z=0,K=W.length;Z<K;Z++)W[Z].getObjectsByProperty(J,Q,$);return $}getWorldPosition(J){return this.updateWorldMatrix(!0,!1),J.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(o8,J,mH),J}getWorldScale(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(o8,lH,J),J}getWorldDirection(J){this.updateWorldMatrix(!0,!1);let Q=this.matrixWorld.elements;return J.set(Q[8],Q[9],Q[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(J){J(this);let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].traverse(J)}traverseVisible(J){if(this.visible===!1)return;J(this);let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].traverseVisible(J)}traverseAncestors(J){let Q=this.parent;if(Q!==null)J(Q),Q.traverseAncestors(J)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let J=this.pivot;if(J!==null){let{x:Q,y:$,z:W}=J,Z=this.matrix.elements;Z[12]+=Q-Z[0]*Q-Z[4]*$-Z[8]*W,Z[13]+=$-Z[1]*Q-Z[5]*$-Z[9]*W,Z[14]+=W-Z[2]*Q-Z[6]*$-Z[10]*W}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||J){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,J=!0}let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].updateMatrixWorld(J)}updateWorldMatrix(J,Q,$=!1){let W=this.parent;if(J===!0&&W!==null)W.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||$){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,$=!0}if(Q===!0){let Z=this.children;for(let K=0,H=Z.length;K<H;K++)Z[K].updateWorldMatrix(!1,!0,$)}}toJSON(J){let Q=J===void 0||typeof J==="string",$={};if(Q)J={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},$.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let W={};if(W.uuid=this.uuid,W.type=this.type,W.name=this.name,W.castShadow=this.castShadow,W.receiveShadow=this.receiveShadow,W.visible=this.visible,W.frustumCulled=this.frustumCulled,W.renderOrder=this.renderOrder,W.static=this.static,W.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0)W.userData=this.userData;if(W.layers=this.layers.mask,W.matrix=this.matrix.toArray(),W.up=this.up.toArray(),this.pivot!==null)W.pivot=this.pivot.toArray();if(this.morphTargetDictionary!==void 0)W.morphTargetDictionary=Object.assign({},this.morphTargetDictionary);if(this.morphTargetInfluences!==void 0)W.morphTargetInfluences=this.morphTargetInfluences.slice();if(this.isInstancedMesh){if(W.type="InstancedMesh",W.count=this.count,W.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)W.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(W.type="BatchedMesh",W.perObjectFrustumCulled=this.perObjectFrustumCulled,W.sortObjects=this.sortObjects,W.drawRanges=this._drawRanges,W.reservedRanges=this._reservedRanges,W.geometryInfo=this._geometryInfo.map((H)=>({...H,boundingBox:H.boundingBox?H.boundingBox.toJSON():void 0,boundingSphere:H.boundingSphere?H.boundingSphere.toJSON():void 0})),W.instanceInfo=this._instanceInfo.map((H)=>({...H})),W.availableInstanceIds=this._availableInstanceIds.slice(),W.availableGeometryIds=this._availableGeometryIds.slice(),W.nextIndexStart=this._nextIndexStart,W.nextVertexStart=this._nextVertexStart,W.geometryCount=this._geometryCount,W.maxInstanceCount=this._maxInstanceCount,W.maxVertexCount=this._maxVertexCount,W.maxIndexCount=this._maxIndexCount,W.geometryInitialized=this._geometryInitialized,W.matricesTexture=this._matricesTexture.toJSON(J),W.indirectTexture=this._indirectTexture.toJSON(J),this._colorsTexture!==null)W.colorsTexture=this._colorsTexture.toJSON(J);if(this.boundingSphere!==null)W.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)W.boundingBox=this.boundingBox.toJSON()}function Z(H,Y){if(H[Y.uuid]===void 0)H[Y.uuid]=Y.toJSON(J);return Y.uuid}if(this.isScene){if(this.background){if(this.background.isColor)W.background=this.background.toJSON();else if(this.background.isTexture)W.background=this.background.toJSON(J).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)W.environment=this.environment.toJSON(J).uuid}else if(this.isMesh||this.isLine||this.isPoints){W.geometry=Z(J.geometries,this.geometry);let H=this.geometry.parameters;if(H!==void 0&&H.shapes!==void 0){let Y=H.shapes;if(Array.isArray(Y))for(let X=0,U=Y.length;X<U;X++){let N=Y[X];Z(J.shapes,N)}else Z(J.shapes,Y)}}if(this.isSkinnedMesh){if(W.bindMode=this.bindMode,W.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)Z(J.skeletons,this.skeleton),W.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let H=[];for(let Y=0,X=this.material.length;Y<X;Y++)H.push(Z(J.materials,this.material[Y]));W.material=H}else W.material=Z(J.materials,this.material);if(this.children.length>0){W.children=[];for(let H=0;H<this.children.length;H++)W.children.push(this.children[H].toJSON(J).object)}if(this.animations.length>0){W.animations=[];for(let H=0;H<this.animations.length;H++){let Y=this.animations[H];W.animations.push(Z(J.animations,Y))}}if(Q){let H=K(J.geometries),Y=K(J.materials),X=K(J.textures),U=K(J.images),N=K(J.shapes),E=K(J.skeletons),G=K(J.animations),q=K(J.nodes);if(H.length>0)$.geometries=H;if(Y.length>0)$.materials=Y;if(X.length>0)$.textures=X;if(U.length>0)$.images=U;if(N.length>0)$.shapes=N;if(E.length>0)$.skeletons=E;if(G.length>0)$.animations=G;if(q.length>0)$.nodes=q}return $.object=W,$;function K(H){let Y=[];for(let X in H){let U=H[X];delete U.metadata,Y.push(U)}return Y}}clone(J){return new this.constructor().copy(this,J)}copy(J,Q=!0){if(this.name=J.name,this.up.copy(J.up),this.position.copy(J.position),this.rotation.order=J.rotation.order,this.quaternion.copy(J.quaternion),this.scale.copy(J.scale),this.pivot=J.pivot!==null?J.pivot.clone():null,this.matrix.copy(J.matrix),this.matrixWorld.copy(J.matrixWorld),this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrixWorldAutoUpdate=J.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=J.matrixWorldNeedsUpdate,this.layers.mask=J.layers.mask,this.visible=J.visible,this.castShadow=J.castShadow,this.receiveShadow=J.receiveShadow,this.frustumCulled=J.frustumCulled,this.renderOrder=J.renderOrder,this.static=J.static,this.animations=J.animations.slice(),this.userData=JSON.parse(JSON.stringify(J.userData)),Q===!0)for(let $=0;$<J.children.length;$++){let W=J.children[$];this.add(W.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}FJ.DEFAULT_UP=new f(0,1,0);FJ.DEFAULT_MATRIX_AUTO_UPDATE=!0;FJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class vJ extends FJ{constructor(){super();this.isGroup=!0,this.type="Group"}}var uH={type:"move"};class k7{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new vJ,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new vJ,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new f,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new f;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new vJ,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new f,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new f,this._grip.eventsEnabled=!1;return this._grip}dispatchEvent(J){if(this._targetRay!==null)this._targetRay.dispatchEvent(J);if(this._grip!==null)this._grip.dispatchEvent(J);if(this._hand!==null)this._hand.dispatchEvent(J);return this}connect(J){if(J&&J.hand){let Q=this._hand;if(Q)for(let $ of J.hand.values())this._getHandJoint(Q,$)}return this.dispatchEvent({type:"connected",data:J}),this}disconnect(J){if(this.dispatchEvent({type:"disconnected",data:J}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(J,Q,$){let W=null,Z=null,K=null,H=this._targetRay,Y=this._grip,X=this._hand;if(J&&Q.session.visibilityState!=="visible-blurred"){if(X&&J.hand){K=!0;for(let R of J.hand.values()){let B=Q.getJointPose(R,$),F=this._getHandJoint(X,R);if(B!==null)F.matrix.fromArray(B.transform.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale),F.matrixWorldNeedsUpdate=!0,F.jointRadius=B.radius;F.visible=B!==null}let U=X.joints["index-finger-tip"],N=X.joints["thumb-tip"],E=U.position.distanceTo(N.position),G=0.02,q=0.005;if(X.inputState.pinching&&E>G+q)X.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:J.handedness,target:this});else if(!X.inputState.pinching&&E<=G-q)X.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:J.handedness,target:this})}else if(Y!==null&&J.gripSpace){if(Z=Q.getPose(J.gripSpace,$),Z!==null){if(Y.matrix.fromArray(Z.transform.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldNeedsUpdate=!0,Z.linearVelocity)Y.hasLinearVelocity=!0,Y.linearVelocity.copy(Z.linearVelocity);else Y.hasLinearVelocity=!1;if(Z.angularVelocity)Y.hasAngularVelocity=!0,Y.angularVelocity.copy(Z.angularVelocity);else Y.hasAngularVelocity=!1;if(Y.eventsEnabled)Y.dispatchEvent({type:"gripUpdated",data:J,target:this})}}if(H!==null){if(W=Q.getPose(J.targetRaySpace,$),W===null&&Z!==null)W=Z;if(W!==null){if(H.matrix.fromArray(W.transform.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale),H.matrixWorldNeedsUpdate=!0,W.linearVelocity)H.hasLinearVelocity=!0,H.linearVelocity.copy(W.linearVelocity);else H.hasLinearVelocity=!1;if(W.angularVelocity)H.hasAngularVelocity=!0,H.angularVelocity.copy(W.angularVelocity);else H.hasAngularVelocity=!1;this.dispatchEvent(uH)}}}if(H!==null)H.visible=W!==null;if(Y!==null)Y.visible=Z!==null;if(X!==null)X.visible=K!==null;return this}_getHandJoint(J,Q){if(J.joints[Q.jointName]===void 0){let $=new vJ;$.matrixAutoUpdate=!1,$.visible=!1,J.joints[Q.jointName]=$,J.add($)}return J.joints[Q.jointName]}}var EK={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},T9={h:0,s:0,l:0},d7={h:0,s:0,l:0};function GQ(J,Q,$){if($<0)$+=1;if($>1)$-=1;if($<0.16666666666666666)return J+(Q-J)*6*$;if($<0.5)return Q;if($<0.6666666666666666)return J+(Q-J)*6*(0.6666666666666666-$);return J}class v0{constructor(J,Q,$){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(J,Q,$)}set(J,Q,$){if(Q===void 0&&$===void 0){let W=J;if(W&&W.isColor)this.copy(W);else if(typeof W==="number")this.setHex(W);else if(typeof W==="string")this.setStyle(W)}else this.setRGB(J,Q,$);return this}setScalar(J){return this.r=J,this.g=J,this.b=J,this}setHex(J,Q="srgb"){return J=Math.floor(J),this.r=(J>>16&255)/255,this.g=(J>>8&255)/255,this.b=(J&255)/255,i0.colorSpaceToWorking(this,Q),this}setRGB(J,Q,$,W=i0.workingColorSpace){return this.r=J,this.g=Q,this.b=$,i0.colorSpaceToWorking(this,W),this}setHSL(J,Q,$,W=i0.workingColorSpace){if(J=yH(J,1),Q=d0(Q,0,1),$=d0($,0,1),Q===0)this.r=this.g=this.b=$;else{let Z=$<=0.5?$*(1+Q):$+Q-$*Q,K=2*$-Z;this.r=GQ(K,Z,J+0.3333333333333333),this.g=GQ(K,Z,J),this.b=GQ(K,Z,J-0.3333333333333333)}return i0.colorSpaceToWorking(this,W),this}setStyle(J,Q="srgb"){function $(Z){if(Z===void 0)return;if(parseFloat(Z)<1)j0("Color: Alpha component of "+J+" will be ignored.")}let W;if(W=/^(\w+)\(([^\)]*)\)/.exec(J)){let Z,K=W[1],H=W[2];switch(K){case"rgb":case"rgba":if(Z=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setRGB(Math.min(255,parseInt(Z[1],10))/255,Math.min(255,parseInt(Z[2],10))/255,Math.min(255,parseInt(Z[3],10))/255,Q);if(Z=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setRGB(Math.min(100,parseFloat(Z[1]))/100,Math.min(100,parseFloat(Z[2]))/100,Math.min(100,parseFloat(Z[3]))/100,Q);break;case"hsl":case"hsla":if(Z=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setHSL(parseFloat(Z[1])/360,parseFloat(Z[2])/100,parseFloat(Z[3])/100,Q);break;default:j0("Color: Unknown color model "+J)}}else if(W=/^\#([A-Fa-f\d]+)$/.exec(J)){let Z=W[1],K=Z.length;if(K===3)return this.setRGB(parseInt(Z.charAt(0),16)/15,parseInt(Z.charAt(1),16)/15,parseInt(Z.charAt(2),16)/15,Q);else if(K===6)return this.setHex(parseInt(Z,16),Q);else j0("Color: Invalid hex color "+J)}else if(J&&J.length>0)return this.setColorName(J,Q);return this}setColorName(J,Q="srgb"){let $=EK[J.toLowerCase()];if($!==void 0)this.setHex($,Q);else j0("Color: Unknown color "+J);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(J){return this.r=J.r,this.g=J.g,this.b=J.b,this}copySRGBToLinear(J){return this.r=L9(J.r),this.g=L9(J.g),this.b=L9(J.b),this}copyLinearToSRGB(J){return this.r=S8(J.r),this.g=S8(J.g),this.b=S8(J.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(J="srgb"){return i0.workingToColorSpace(jJ.copy(this),J),Math.round(d0(jJ.r*255,0,255))*65536+Math.round(d0(jJ.g*255,0,255))*256+Math.round(d0(jJ.b*255,0,255))}getHexString(J="srgb"){return("000000"+this.getHex(J).toString(16)).slice(-6)}getHSL(J,Q=i0.workingColorSpace){i0.workingToColorSpace(jJ.copy(this),Q);let{r:$,g:W,b:Z}=jJ,K=Math.max($,W,Z),H=Math.min($,W,Z),Y,X,U=(H+K)/2;if(H===K)Y=0,X=0;else{let N=K-H;switch(X=U<=0.5?N/(K+H):N/(2-K-H),K){case $:Y=(W-Z)/N+(W<Z?6:0);break;case W:Y=(Z-$)/N+2;break;case Z:Y=($-W)/N+4;break}Y/=6}return J.h=Y,J.s=X,J.l=U,J}getRGB(J,Q=i0.workingColorSpace){return i0.workingToColorSpace(jJ.copy(this),Q),J.r=jJ.r,J.g=jJ.g,J.b=jJ.b,J}getStyle(J="srgb"){i0.workingToColorSpace(jJ.copy(this),J);let{r:Q,g:$,b:W}=jJ;if(J!=="srgb")return`color(${J} ${Q.toFixed(3)} ${$.toFixed(3)} ${W.toFixed(3)})`;return`rgb(${Math.round(Q*255)},${Math.round($*255)},${Math.round(W*255)})`}offsetHSL(J,Q,$){return this.getHSL(T9),this.setHSL(T9.h+J,T9.s+Q,T9.l+$)}add(J){return this.r+=J.r,this.g+=J.g,this.b+=J.b,this}addColors(J,Q){return this.r=J.r+Q.r,this.g=J.g+Q.g,this.b=J.b+Q.b,this}addScalar(J){return this.r+=J,this.g+=J,this.b+=J,this}sub(J){return this.r=Math.max(0,this.r-J.r),this.g=Math.max(0,this.g-J.g),this.b=Math.max(0,this.b-J.b),this}multiply(J){return this.r*=J.r,this.g*=J.g,this.b*=J.b,this}multiplyScalar(J){return this.r*=J,this.g*=J,this.b*=J,this}lerp(J,Q){return this.r+=(J.r-this.r)*Q,this.g+=(J.g-this.g)*Q,this.b+=(J.b-this.b)*Q,this}lerpColors(J,Q,$){return this.r=J.r+(Q.r-J.r)*$,this.g=J.g+(Q.g-J.g)*$,this.b=J.b+(Q.b-J.b)*$,this}lerpHSL(J,Q){this.getHSL(T9),J.getHSL(d7);let $=KQ(T9.h,d7.h,Q),W=KQ(T9.s,d7.s,Q),Z=KQ(T9.l,d7.l,Q);return this.setHSL($,W,Z),this}setFromVector3(J){return this.r=J.x,this.g=J.y,this.b=J.z,this}applyMatrix3(J){let Q=this.r,$=this.g,W=this.b,Z=J.elements;return this.r=Z[0]*Q+Z[3]*$+Z[6]*W,this.g=Z[1]*Q+Z[4]*$+Z[7]*W,this.b=Z[2]*Q+Z[5]*$+Z[8]*W,this}equals(J){return J.r===this.r&&J.g===this.g&&J.b===this.b}fromArray(J,Q=0){return this.r=J[Q],this.g=J[Q+1],this.b=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.r,J[Q+1]=this.g,J[Q+2]=this.b,J}fromBufferAttribute(J,Q){return this.r=J.getX(Q),this.g=J.getY(Q),this.b=J.getZ(Q),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var jJ=new v0;v0.NAMES=EK;class p8 extends FJ{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dJ,this.environmentIntensity=1,this.environmentRotation=new dJ,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(J,Q){return super.copy(J,Q),this.background=J.background!==null?J.background.clone():null,this.environment=J.environment!==null?J.environment.clone():null,this.fog=J.fog!==null?J.fog.clone():null,this.backgroundBlurriness=J.backgroundBlurriness,this.backgroundIntensity=J.backgroundIntensity,this.backgroundRotation.copy(J.backgroundRotation),this.environmentIntensity=J.environmentIntensity,this.environmentRotation.copy(J.environmentRotation),this.overrideMaterial=J.overrideMaterial!==null?J.overrideMaterial.clone():null,this.matrixAutoUpdate=J.matrixAutoUpdate,this}toJSON(J){let Q=super.toJSON(J);if(this.fog!==null)Q.object.fog=this.fog.toJSON();return Q.object.backgroundBlurriness=this.backgroundBlurriness,Q.object.backgroundIntensity=this.backgroundIntensity,Q.object.backgroundRotation=this.backgroundRotation.toArray(),Q.object.environmentIntensity=this.environmentIntensity,Q.object.environmentRotation=this.environmentRotation.toArray(),Q}}var eJ=new f,D9=new f,EQ=new f,O9=new f,R8=new f,M8=new f,mW=new f,qQ=new f,FQ=new f,DQ=new f,OQ=new GJ,RQ=new GJ,MQ=new GJ;class lJ{constructor(J=new f,Q=new f,$=new f){this.a=J,this.b=Q,this.c=$}static getNormal(J,Q,$,W){W.subVectors($,Q),eJ.subVectors(J,Q),W.cross(eJ);let Z=W.lengthSq();if(Z>0)return W.multiplyScalar(1/Math.sqrt(Z));return W.set(0,0,0)}static getBarycoord(J,Q,$,W,Z){eJ.subVectors(W,Q),D9.subVectors($,Q),EQ.subVectors(J,Q);let K=eJ.dot(eJ),H=eJ.dot(D9),Y=eJ.dot(EQ),X=D9.dot(D9),U=D9.dot(EQ),N=K*X-H*H;if(N===0)return Z.set(0,0,0),null;let E=1/N,G=(X*Y-H*U)*E,q=(K*U-H*Y)*E;return Z.set(1-G-q,q,G)}static containsPoint(J,Q,$,W){if(this.getBarycoord(J,Q,$,W,O9)===null)return!1;return O9.x>=0&&O9.y>=0&&O9.x+O9.y<=1}static getInterpolation(J,Q,$,W,Z,K,H,Y){if(this.getBarycoord(J,Q,$,W,O9)===null){if(Y.x=0,Y.y=0,"z"in Y)Y.z=0;if("w"in Y)Y.w=0;return null}return Y.setScalar(0),Y.addScaledVector(Z,O9.x),Y.addScaledVector(K,O9.y),Y.addScaledVector(H,O9.z),Y}static getInterpolatedAttribute(J,Q,$,W,Z,K){return OQ.setScalar(0),RQ.setScalar(0),MQ.setScalar(0),OQ.fromBufferAttribute(J,Q),RQ.fromBufferAttribute(J,$),MQ.fromBufferAttribute(J,W),K.setScalar(0),K.addScaledVector(OQ,Z.x),K.addScaledVector(RQ,Z.y),K.addScaledVector(MQ,Z.z),K}static isFrontFacing(J,Q,$,W){return eJ.subVectors($,Q),D9.subVectors(J,Q),eJ.cross(D9).dot(W)<0}set(J,Q,$){return this.a.copy(J),this.b.copy(Q),this.c.copy($),this}setFromPointsAndIndices(J,Q,$,W){return this.a.copy(J[Q]),this.b.copy(J[$]),this.c.copy(J[W]),this}setFromAttributeAndIndices(J,Q,$,W){return this.a.fromBufferAttribute(J,Q),this.b.fromBufferAttribute(J,$),this.c.fromBufferAttribute(J,W),this}clone(){return new this.constructor().copy(this)}copy(J){return this.a.copy(J.a),this.b.copy(J.b),this.c.copy(J.c),this}getArea(){return eJ.subVectors(this.c,this.b),D9.subVectors(this.a,this.b),eJ.cross(D9).length()*0.5}getMidpoint(J){return J.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(J){return lJ.getNormal(this.a,this.b,this.c,J)}getPlane(J){return J.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(J,Q){return lJ.getBarycoord(J,this.a,this.b,this.c,Q)}getInterpolation(J,Q,$,W,Z){return lJ.getInterpolation(J,this.a,this.b,this.c,Q,$,W,Z)}containsPoint(J){return lJ.containsPoint(J,this.a,this.b,this.c)}isFrontFacing(J){return lJ.isFrontFacing(this.a,this.b,this.c,J)}intersectsBox(J){return J.intersectsTriangle(this)}closestPointToPoint(J,Q){let $=this.a,W=this.b,Z=this.c,K,H;R8.subVectors(W,$),M8.subVectors(Z,$),qQ.subVectors(J,$);let Y=R8.dot(qQ),X=M8.dot(qQ);if(Y<=0&&X<=0)return Q.copy($);FQ.subVectors(J,W);let U=R8.dot(FQ),N=M8.dot(FQ);if(U>=0&&N<=U)return Q.copy(W);let E=Y*N-U*X;if(E<=0&&Y>=0&&U<=0&&Y-U>0)return K=Y/(Y-U),Q.copy($).addScaledVector(R8,K);DQ.subVectors(J,Z);let G=R8.dot(DQ),q=M8.dot(DQ);if(q>=0&&G<=q)return Q.copy(Z);let R=G*X-Y*q;if(R<=0&&X>=0&&q<=0)return H=X/(X-q),Q.copy($).addScaledVector(M8,H);let B=U*q-G*N;if(B<=0&&N-U>=0&&G-q>=0)return mW.subVectors(Z,W),H=(N-U)/(N-U+(G-q)),Q.copy(W).addScaledVector(mW,H);let F=1/(B+R+E);return K=R*F,H=E*F,Q.copy($).addScaledVector(R8,K).addScaledVector(M8,H)}equals(J){return J.a.equals(this.a)&&J.b.equals(this.b)&&J.c.equals(this.c)}}class z9{constructor(J=new f(1/0,1/0,1/0),Q=new f(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=J,this.max=Q}set(J,Q){return this.min.copy(J),this.max.copy(Q),this}setFromArray(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q+=3)this.expandByPoint(J9.fromArray(J,Q));return this}setFromBufferAttribute(J){this.makeEmpty();for(let Q=0,$=J.count;Q<$;Q++)this.expandByPoint(J9.fromBufferAttribute(J,Q));return this}setFromPoints(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q++)this.expandByPoint(J[Q]);return this}setFromCenterAndSize(J,Q){let $=J9.copy(Q).multiplyScalar(0.5);return this.min.copy(J).sub($),this.max.copy(J).add($),this}setFromObject(J,Q=!1){return this.makeEmpty(),this.expandByObject(J,Q)}clone(){return new this.constructor().copy(this)}copy(J){return this.min.copy(J.min),this.max.copy(J.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(J){return this.isEmpty()?J.set(0,0,0):J.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(J){return this.isEmpty()?J.set(0,0,0):J.subVectors(this.max,this.min)}expandByPoint(J){return this.min.min(J),this.max.max(J),this}expandByVector(J){return this.min.sub(J),this.max.add(J),this}expandByScalar(J){return this.min.addScalar(-J),this.max.addScalar(J),this}expandByObject(J,Q=!1){J.updateWorldMatrix(!1,!1);let $=J.geometry;if($!==void 0){let Z=$.getAttribute("position");if(Q===!0&&Z!==void 0&&J.isInstancedMesh!==!0&&J.isBatchedMesh!==!0)for(let K=0,H=Z.count;K<H;K++){if(J.isMesh===!0)J.getVertexPosition(K,J9);else J9.fromBufferAttribute(Z,K);J9.applyMatrix4(J.matrixWorld),this.expandByPoint(J9)}else{if(J.boundingBox!==void 0){if(J.boundingBox===null)J.computeBoundingBox();u7.copy(J.boundingBox)}else{if($.boundingBox===null)$.computeBoundingBox();u7.copy($.boundingBox)}u7.applyMatrix4(J.matrixWorld),this.union(u7)}}let W=J.children;for(let Z=0,K=W.length;Z<K;Z++)this.expandByObject(W[Z],Q);return this}containsPoint(J){return J.x>=this.min.x&&J.x<=this.max.x&&J.y>=this.min.y&&J.y<=this.max.y&&J.z>=this.min.z&&J.z<=this.max.z}containsBox(J){return this.min.x<=J.min.x&&J.max.x<=this.max.x&&this.min.y<=J.min.y&&J.max.y<=this.max.y&&this.min.z<=J.min.z&&J.max.z<=this.max.z}getParameter(J,Q){return Q.set((J.x-this.min.x)/(this.max.x-this.min.x),(J.y-this.min.y)/(this.max.y-this.min.y),(J.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(J){return J.max.x>=this.min.x&&J.min.x<=this.max.x&&J.max.y>=this.min.y&&J.min.y<=this.max.y&&J.max.z>=this.min.z&&J.min.z<=this.max.z}intersectsSphere(J){return this.clampPoint(J.center,J9),J9.distanceToSquared(J.center)<=J.radius*J.radius}intersectsPlane(J){let Q,$;if(J.normal.x>0)Q=J.normal.x*this.min.x,$=J.normal.x*this.max.x;else Q=J.normal.x*this.max.x,$=J.normal.x*this.min.x;if(J.normal.y>0)Q+=J.normal.y*this.min.y,$+=J.normal.y*this.max.y;else Q+=J.normal.y*this.max.y,$+=J.normal.y*this.min.y;if(J.normal.z>0)Q+=J.normal.z*this.min.z,$+=J.normal.z*this.max.z;else Q+=J.normal.z*this.max.z,$+=J.normal.z*this.min.z;return Q<=-J.constant&&$>=-J.constant}intersectsTriangle(J){if(this.isEmpty())return!1;this.getCenter(a8),c7.subVectors(this.max,a8),L8.subVectors(J.a,a8),V8.subVectors(J.b,a8),k8.subVectors(J.c,a8),w9.subVectors(V8,L8),S9.subVectors(k8,V8),s9.subVectors(L8,k8);let Q=[0,-w9.z,w9.y,0,-S9.z,S9.y,0,-s9.z,s9.y,w9.z,0,-w9.x,S9.z,0,-S9.x,s9.z,0,-s9.x,-w9.y,w9.x,0,-S9.y,S9.x,0,-s9.y,s9.x,0];if(!LQ(Q,L8,V8,k8,c7))return!1;if(Q=[1,0,0,0,1,0,0,0,1],!LQ(Q,L8,V8,k8,c7))return!1;return n7.crossVectors(w9,S9),Q=[n7.x,n7.y,n7.z],LQ(Q,L8,V8,k8,c7)}clampPoint(J,Q){return Q.copy(J).clamp(this.min,this.max)}distanceToPoint(J){return this.clampPoint(J,J9).distanceTo(J)}getBoundingSphere(J){if(this.isEmpty())J.makeEmpty();else this.getCenter(J.center),J.radius=this.getSize(J9).length()*0.5;return J}intersect(J){if(this.min.max(J.min),this.max.min(J.max),this.isEmpty())this.makeEmpty();return this}union(J){return this.min.min(J.min),this.max.max(J.max),this}applyMatrix4(J){if(this.isEmpty())return this;return R9[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(J),R9[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(J),R9[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(J),R9[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(J),R9[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(J),R9[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(J),R9[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(J),R9[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(J),this.setFromPoints(R9),this}translate(J){return this.min.add(J),this.max.add(J),this}equals(J){return J.min.equals(this.min)&&J.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(J){return this.min.fromArray(J.min),this.max.fromArray(J.max),this}}var R9=[new f,new f,new f,new f,new f,new f,new f,new f],J9=new f,u7=new z9,L8=new f,V8=new f,k8=new f,w9=new f,S9=new f,s9=new f,a8=new f,c7=new f,n7=new f,i9=new f;function LQ(J,Q,$,W,Z){for(let K=0,H=J.length-3;K<=H;K+=3){i9.fromArray(J,K);let Y=Z.x*Math.abs(i9.x)+Z.y*Math.abs(i9.y)+Z.z*Math.abs(i9.z),X=Q.dot(i9),U=$.dot(i9),N=W.dot(i9);if(Math.max(-Math.max(X,U,N),Math.min(X,U,N))>Y)return!1}return!0}var RJ=new f,s7=new F0,cH=0;class Q9 extends B9{constructor(J,Q,$=!1){super();if(Array.isArray(J))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:cH++}),this.name="",this.array=J,this.itemSize=Q,this.count=J!==void 0?J.length/Q:0,this.normalized=$,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=J!==void 0?C6(J):void 0}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.name=J.name,this.array=new J.array.constructor(J.array),this.itemSize=J.itemSize,this.count=J.count,this.normalized=J.normalized,this.usage=J.usage,this.gpuType=J.gpuType,this._normalizationScale=J._normalizationScale,this}copyAt(J,Q,$){J*=this.itemSize,$*=Q.itemSize;for(let W=0,Z=this.itemSize;W<Z;W++)this.array[J+W]=Q.array[$+W];return this}copyArray(J){return this.array.set(J),this}applyMatrix3(J){if(this.itemSize===2)for(let Q=0,$=this.count;Q<$;Q++)s7.fromBufferAttribute(this,Q),s7.applyMatrix3(J),this.setXY(Q,s7.x,s7.y);else if(this.itemSize===3)for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.applyMatrix3(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}applyMatrix4(J){for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.applyMatrix4(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.applyNormalMatrix(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.transformDirection(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}set(J,Q=0){return this.array.set(J,Q),this}getComponent(J,Q){let $=this.array[J*this.itemSize+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.array[J*this.itemSize+Q]=$,this}getX(J){let Q=this.array[J*this.itemSize];if(this.normalized)Q=this._denormalize(Q);return Q}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize]=Q,this}getY(J){let Q=this.array[J*this.itemSize+1];if(this.normalized)Q=this._denormalize(Q);return Q}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+1]=Q,this}getZ(J){let Q=this.array[J*this.itemSize+2];if(this.normalized)Q=this._denormalize(Q);return Q}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+2]=Q,this}getW(J){let Q=this.array[J*this.itemSize+3];if(this.normalized)Q=this._denormalize(Q);return Q}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+3]=Q,this}setXY(J,Q,$){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.array[J+0]=Q,this.array[J+1]=$,this}setXYZ(J,Q,$,W){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=W,this}setXYZW(J,Q,$,W,Z){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W),Z=this._normalize(Z);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=W,this.array[J+3]=Z,this}onUpload(J){return this.onUploadCallback=J,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let J={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return J.name=this.name,J.usage=this.usage,J.gpuType=this.gpuType,J}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):NK(J,this.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):GK(J,this.array)}}class S6 extends Q9{constructor(J,Q,$){super(new Uint16Array(J),Q,$)}}class j6 extends Q9{constructor(J,Q,$){super(new Uint32Array(J),Q,$)}}class u0 extends Q9{constructor(J,Q,$){super(new Float32Array(J),Q,$)}}var nH=new z9,r8=new f,VQ=new f;class Z8{constructor(J=new f,Q=-1){this.isSphere=!0,this.center=J,this.radius=Q}set(J,Q){return this.center.copy(J),this.radius=Q,this}setFromPoints(J,Q){let $=this.center;if(Q!==void 0)$.copy(Q);else nH.setFromPoints(J).getCenter($);let W=0;for(let Z=0,K=J.length;Z<K;Z++)W=Math.max(W,$.distanceToSquared(J[Z]));return this.radius=Math.sqrt(W),this}copy(J){return this.center.copy(J.center),this.radius=J.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(J){return J.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(J){return J.distanceTo(this.center)-this.radius}intersectsSphere(J){let Q=this.radius+J.radius;return J.center.distanceToSquared(this.center)<=Q*Q}intersectsBox(J){return J.intersectsSphere(this)}intersectsPlane(J){return Math.abs(J.distanceToPoint(this.center))<=this.radius}clampPoint(J,Q){let $=this.center.distanceToSquared(J);if(Q.copy(J),$>this.radius*this.radius)Q.sub(this.center).normalize(),Q.multiplyScalar(this.radius).add(this.center);return Q}getBoundingBox(J){if(this.isEmpty())return J.makeEmpty(),J;return J.set(this.center,this.center),J.expandByScalar(this.radius),J}applyMatrix4(J){return this.center.applyMatrix4(J),this.radius=this.radius*J.getMaxScaleOnAxis(),this}translate(J){return this.center.add(J),this}expandByPoint(J){if(this.isEmpty())return this.center.copy(J),this.radius=0,this;r8.subVectors(J,this.center);let Q=r8.lengthSq();if(Q>this.radius*this.radius){let $=Math.sqrt(Q),W=($-this.radius)*0.5;this.center.addScaledVector(r8,W/$),this.radius+=W}return this}union(J){if(J.isEmpty())return this;if(this.isEmpty())return this.copy(J),this;if(this.center.equals(J.center)===!0)this.radius=Math.max(this.radius,J.radius);else VQ.subVectors(J.center,this.center).setLength(J.radius),this.expandByPoint(r8.copy(J.center).add(VQ)),this.expandByPoint(r8.copy(J.center).sub(VQ));return this}equals(J){return J.center.equals(this.center)&&J.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(J){return this.radius=J.radius,this.center.fromArray(J.center),this}}var sH=0,uJ=new t0,kQ=new FJ,B8=new f,mJ=new z9,t8=new z9,AJ=new f;class MJ extends B9{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:sH++}),this.uuid=h9(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(J){if(Array.isArray(J))this.index=new((jH(J))?j6:S6)(J,1);else this.index=J;return this}setIndirect(J,Q=0){return this.indirect=J,this.indirectOffset=Q,this}getIndirect(){return this.indirect}getAttribute(J){return this.attributes[J]}setAttribute(J,Q){return this.attributes[J]=Q,this}deleteAttribute(J){return delete this.attributes[J],this}hasAttribute(J){return this.attributes[J]!==void 0}addGroup(J,Q,$=0){this.groups.push({start:J,count:Q,materialIndex:$})}clearGroups(){this.groups=[]}setDrawRange(J,Q){this.drawRange.start=J,this.drawRange.count=Q}applyMatrix4(J){let Q=this.attributes.position;if(Q!==void 0)Q.applyMatrix4(J),Q.needsUpdate=!0;let $=this.attributes.normal;if($!==void 0){let Z=new x0().getNormalMatrix(J);$.applyNormalMatrix(Z),$.needsUpdate=!0}let W=this.attributes.tangent;if(W!==void 0)W.transformDirection(J),W.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this._transformed=!0,this}applyQuaternion(J){return uJ.makeRotationFromQuaternion(J),this.applyMatrix4(uJ),this}rotateX(J){return uJ.makeRotationX(J),this.applyMatrix4(uJ),this}rotateY(J){return uJ.makeRotationY(J),this.applyMatrix4(uJ),this}rotateZ(J){return uJ.makeRotationZ(J),this.applyMatrix4(uJ),this}translate(J,Q,$){return uJ.makeTranslation(J,Q,$),this.applyMatrix4(uJ),this}scale(J,Q,$){return uJ.makeScale(J,Q,$),this.applyMatrix4(uJ),this}lookAt(J){return kQ.lookAt(J),kQ.updateMatrix(),this.applyMatrix4(kQ.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(B8).negate(),this.translate(B8.x,B8.y,B8.z),this}setFromPoints(J){let Q=this.getAttribute("position");if(Q===void 0){let $=[];for(let W=0,Z=J.length;W<Z;W++){let K=J[W];$.push(K.x,K.y,K.z||0)}this.setAttribute("position",new u0($,3))}else{let $=Math.min(J.length,Q.count);for(let W=0;W<$;W++){let Z=J[W];Q.setXYZ(W,Z.x,Z.y,Z.z||0)}if(J.length>Q.count)j0("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");Q.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new z9;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){y0("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new f(-1/0,-1/0,-1/0),new f(1/0,1/0,1/0));return}if(J!==void 0){if(this.boundingBox.setFromBufferAttribute(J),Q)for(let $=0,W=Q.length;$<W;$++){let Z=Q[$];if(mJ.setFromBufferAttribute(Z),this.morphTargetsRelative)AJ.addVectors(this.boundingBox.min,mJ.min),this.boundingBox.expandByPoint(AJ),AJ.addVectors(this.boundingBox.max,mJ.max),this.boundingBox.expandByPoint(AJ);else this.boundingBox.expandByPoint(mJ.min),this.boundingBox.expandByPoint(mJ.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))y0('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new Z8;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){y0("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new f,1/0);return}if(J){let $=this.boundingSphere.center;if(mJ.setFromBufferAttribute(J),Q)for(let Z=0,K=Q.length;Z<K;Z++){let H=Q[Z];if(t8.setFromBufferAttribute(H),this.morphTargetsRelative)AJ.addVectors(mJ.min,t8.min),mJ.expandByPoint(AJ),AJ.addVectors(mJ.max,t8.max),mJ.expandByPoint(AJ);else mJ.expandByPoint(t8.min),mJ.expandByPoint(t8.max)}mJ.getCenter($);let W=0;for(let Z=0,K=J.count;Z<K;Z++)AJ.fromBufferAttribute(J,Z),W=Math.max(W,$.distanceToSquared(AJ));if(Q)for(let Z=0,K=Q.length;Z<K;Z++){let H=Q[Z],Y=this.morphTargetsRelative;for(let X=0,U=H.count;X<U;X++){if(AJ.fromBufferAttribute(H,X),Y)B8.fromBufferAttribute(J,X),AJ.add(B8);W=Math.max(W,$.distanceToSquared(AJ))}}if(this.boundingSphere.radius=Math.sqrt(W),isNaN(this.boundingSphere.radius))y0('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let J=this.index,Q=this.attributes;if(J===null||Q.position===void 0||Q.normal===void 0||Q.uv===void 0){y0("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:$,normal:W,uv:Z}=Q,K=this.getAttribute("tangent");if(K===void 0||K.count!==$.count)K=new Q9(new Float32Array(4*$.count),4),this.setAttribute("tangent",K);let H=[],Y=[],X=new Uint8Array($.count);for(let k=0;k<$.count;k++)H[k]=new f,Y[k]=new f;let U=new f,N=new f,E=new f,G=new F0,q=new F0,R=new F0,B=new f,F=new f;function D(k,T,d){X[k]=X[T]=X[d]=1,U.fromBufferAttribute($,k),N.fromBufferAttribute($,T),E.fromBufferAttribute($,d),G.fromBufferAttribute(Z,k),q.fromBufferAttribute(Z,T),R.fromBufferAttribute(Z,d),N.sub(U),E.sub(U),q.sub(G),R.sub(G);let S=1/(q.x*R.y-R.x*q.y);if(!isFinite(S))return;B.copy(N).multiplyScalar(R.y).addScaledVector(E,-q.y).multiplyScalar(S),F.copy(E).multiplyScalar(q.x).addScaledVector(N,-R.x).multiplyScalar(S),H[k].add(B),H[T].add(B),H[d].add(B),Y[k].add(F),Y[T].add(F),Y[d].add(F)}let I=this.groups;if(I.length===0)I=[{start:0,count:J.count}];for(let k=0,T=I.length;k<T;++k){let d=I[k],S=d.start,g=d.count;for(let b=S,P=S+g;b<P;b+=3)D(J.getX(b+0),J.getX(b+1),J.getX(b+2))}let z=new f,V=new f,_=new f,C=new f;function O(k){_.fromBufferAttribute(W,k),C.copy(_);let T=H[k];z.copy(T),z.sub(_.multiplyScalar(_.dot(T))).normalize(),V.crossVectors(C,T);let S=V.dot(Y[k])<0?-1:1;K.setXYZW(k,z.x,z.y,z.z,S)}for(let k=0,T=$.count;k<T;++k)if(X[k])O(k);this._transformed=!0}computeVertexNormals(){let J=this.index,Q=this.getAttribute("position");if(Q!==void 0){let $=this.getAttribute("normal");if($===void 0||$.count!==Q.count)$=new Q9(new Float32Array(Q.count*3),3),this.setAttribute("normal",$);else for(let E=0,G=$.count;E<G;E++)$.setXYZ(E,0,0,0);let W=new f,Z=new f,K=new f,H=new f,Y=new f,X=new f,U=new f,N=new f;if(J)for(let E=0,G=J.count;E<G;E+=3){let q=J.getX(E+0),R=J.getX(E+1),B=J.getX(E+2);W.fromBufferAttribute(Q,q),Z.fromBufferAttribute(Q,R),K.fromBufferAttribute(Q,B),U.subVectors(K,Z),N.subVectors(W,Z),U.cross(N),H.fromBufferAttribute($,q),Y.fromBufferAttribute($,R),X.fromBufferAttribute($,B),H.add(U),Y.add(U),X.add(U),$.setXYZ(q,H.x,H.y,H.z),$.setXYZ(R,Y.x,Y.y,Y.z),$.setXYZ(B,X.x,X.y,X.z)}else for(let E=0,G=Q.count;E<G;E+=3)W.fromBufferAttribute(Q,E+0),Z.fromBufferAttribute(Q,E+1),K.fromBufferAttribute(Q,E+2),U.subVectors(K,Z),N.subVectors(W,Z),U.cross(N),$.setXYZ(E+0,U.x,U.y,U.z),$.setXYZ(E+1,U.x,U.y,U.z),$.setXYZ(E+2,U.x,U.y,U.z);this.normalizeNormals(),$.needsUpdate=!0}}normalizeNormals(){let J=this.attributes.normal;for(let Q=0,$=J.count;Q<$;Q++)AJ.fromBufferAttribute(J,Q),AJ.normalize(),J.setXYZ(Q,AJ.x,AJ.y,AJ.z)}toNonIndexed(){function J(H,Y){let{array:X,itemSize:U,normalized:N}=H,E=new X.constructor(Y.length*U),G=0,q=0;for(let R=0,B=Y.length;R<B;R++){if(H.isInterleavedBufferAttribute)G=Y[R]*H.data.stride+H.offset;else G=Y[R]*U;for(let F=0;F<U;F++)E[q++]=X[G++]}return new Q9(E,U,N)}if(this.index===null)return j0("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let Q=new MJ,$=this.index.array,W=this.attributes;for(let H in W){let Y=W[H],X=J(Y,$);Q.setAttribute(H,X)}let Z=this.morphAttributes;for(let H in Z){let Y=[],X=Z[H];for(let U=0,N=X.length;U<N;U++){let E=X[U],G=J(E,$);Y.push(G)}Q.morphAttributes[H]=Y}Q.morphTargetsRelative=this.morphTargetsRelative;let K=this.groups;for(let H=0,Y=K.length;H<Y;H++){let X=K[H];Q.addGroup(X.start,X.count,X.materialIndex)}return Q}toJSON(){let J={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(J.uuid=this.uuid,J.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,J.name=this.name,Object.keys(this.userData).length>0)J.userData=this.userData;if(this.parameters!==void 0&&this._transformed!==!0){let Y=this.parameters;for(let X in Y)if(Y[X]!==void 0)J[X]=Y[X];return J}J.data={attributes:{}};let Q=this.index;if(Q!==null)J.data.index={type:Q.array.constructor.name,array:Array.prototype.slice.call(Q.array)};let $=this.attributes;for(let Y in $){let X=$[Y];J.data.attributes[Y]=X.toJSON(J.data)}let W={},Z=!1;for(let Y in this.morphAttributes){let X=this.morphAttributes[Y],U=[];for(let N=0,E=X.length;N<E;N++){let G=X[N];U.push(G.toJSON(J.data))}if(U.length>0)W[Y]=U,Z=!0}if(Z)J.data.morphAttributes=W,J.data.morphTargetsRelative=this.morphTargetsRelative;let K=this.groups;if(K.length>0)J.data.groups=JSON.parse(JSON.stringify(K));let H=this.boundingSphere;if(H!==null)J.data.boundingSphere=H.toJSON();return J}clone(){return new this.constructor().copy(this)}copy(J){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let Q={};this.name=J.name;let $=J.index;if($!==null)this.setIndex($.clone());let W=J.attributes;for(let X in W){let U=W[X];this.setAttribute(X,U.clone(Q))}let Z=J.morphAttributes;for(let X in Z){let U=[],N=Z[X];for(let E=0,G=N.length;E<G;E++)U.push(N[E].clone(Q));this.morphAttributes[X]=U}this.morphTargetsRelative=J.morphTargetsRelative;let K=J.groups;for(let X=0,U=K.length;X<U;X++){let N=K[X];this.addGroup(N.start,N.count,N.materialIndex)}let H=J.boundingBox;if(H!==null)this.boundingBox=H.clone();let Y=J.boundingSphere;if(Y!==null)this.boundingSphere=Y.clone();return this.drawRange.start=J.drawRange.start,this.drawRange.count=J.drawRange.count,this.userData=J.userData,this._transformed=J._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class b${constructor(J,Q){this.isInterleavedBuffer=!0,this.array=J,this.stride=Q,this.count=J!==void 0?J.length/Q:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=h9()}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.array=new J.array.constructor(J.array),this.count=J.count,this.stride=J.stride,this.usage=J.usage,this}copyAt(J,Q,$){J*=this.stride,$*=Q.stride;for(let W=0,Z=this.stride;W<Z;W++)this.array[J+W]=Q.array[$+W];return this}set(J,Q=0){return this.array.set(J,Q),this}clone(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=lW(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=this.array.slice(0).buffer;let $=new this.array.constructor(J.arrayBuffers[Q]),W=new this.constructor($,this.stride);return W.setUsage(this.usage),W}onUpload(J){return this.onUploadCallback=J,this}toJSON(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=lW(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=Array.from(new Uint32Array(this.array.slice(0).buffer));let $={uuid:this.uuid,buffer:Q,type:this.array.constructor.name,stride:this.stride};return $.usage=this.usage,$}}function lW(J){if(J.buffer._uuid===void 0)J.buffer._uuid=h9();if(J.byteOffset===0&&J.byteLength===J.buffer.byteLength)return J.buffer._uuid;return J.buffer._uuid+":"+J.byteOffset+":"+J.byteLength}var hJ=new f;class U7{constructor(J,Q,$,W=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=J,this.itemSize=Q,this.offset=$,this.normalized=W,this._normalizationScale=J!==void 0?C6(J.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(J){this.data.needsUpdate=J}applyMatrix4(J){for(let Q=0,$=this.data.count;Q<$;Q++)hJ.fromBufferAttribute(this,Q),hJ.applyMatrix4(J),this.setXYZ(Q,hJ.x,hJ.y,hJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)hJ.fromBufferAttribute(this,Q),hJ.applyNormalMatrix(J),this.setXYZ(Q,hJ.x,hJ.y,hJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)hJ.fromBufferAttribute(this,Q),hJ.transformDirection(J),this.setXYZ(Q,hJ.x,hJ.y,hJ.z);return this}getComponent(J,Q){let $=this.array[J*this.data.stride+this.offset+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.data.array[J*this.data.stride+this.offset+Q]=$,this}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset]=Q,this}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+1]=Q,this}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+2]=Q,this}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+3]=Q,this}getX(J){let Q=this.data.array[J*this.data.stride+this.offset];if(this.normalized)Q=this._denormalize(Q);return Q}getY(J){let Q=this.data.array[J*this.data.stride+this.offset+1];if(this.normalized)Q=this._denormalize(Q);return Q}getZ(J){let Q=this.data.array[J*this.data.stride+this.offset+2];if(this.normalized)Q=this._denormalize(Q);return Q}getW(J){let Q=this.data.array[J*this.data.stride+this.offset+3];if(this.normalized)Q=this._denormalize(Q);return Q}setXY(J,Q,$){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this}setXYZ(J,Q,$,W){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=W,this}setXYZW(J,Q,$,W,Z){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W),Z=this._normalize(Z);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=W,this.data.array[J+3]=Z,this}clone(J){if(J===void 0){X7("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let W=$*this.data.stride+this.offset;for(let Z=0;Z<this.itemSize;Z++)Q.push(this.data.array[W+Z])}return new Q9(new this.array.constructor(Q),this.itemSize,this.normalized)}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.clone(J);return new U7(J.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(J){if(J===void 0){X7("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let W=$*this.data.stride+this.offset;for(let Z=0;Z<this.itemSize;Z++)Q.push(this.data.array[W+Z])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:Q,normalized:this.normalized}}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.toJSON(J);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):NK(J,this.data.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):GK(J,this.data.array)}}var BQ=new f,iH=new f,oH=new x0;class Y9{constructor(J=new f(1,0,0),Q=0){this.isPlane=!0,this.normal=J,this.constant=Q}set(J,Q){return this.normal.copy(J),this.constant=Q,this}setComponents(J,Q,$,W){return this.normal.set(J,Q,$),this.constant=W,this}setFromNormalAndCoplanarPoint(J,Q){return this.normal.copy(J),this.constant=-Q.dot(this.normal),this}setFromCoplanarPoints(J,Q,$){let W=BQ.subVectors($,Q).cross(iH.subVectors(J,Q)).normalize();return this.setFromNormalAndCoplanarPoint(W,J),this}copy(J){return this.normal.copy(J.normal),this.constant=J.constant,this}normalize(){let J=1/this.normal.length();return this.normal.multiplyScalar(J),this.constant*=J,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(J){return this.normal.dot(J)+this.constant}distanceToSphere(J){return this.distanceToPoint(J.center)-J.radius}projectPoint(J,Q){return Q.copy(J).addScaledVector(this.normal,-this.distanceToPoint(J))}intersectLine(J,Q,$=!0){let W=J.delta(BQ),Z=this.normal.dot(W);if(Z===0){if(this.distanceToPoint(J.start)===0)return Q.copy(J.start);return null}let K=-(J.start.dot(this.normal)+this.constant)/Z;if($===!0&&(K<0||K>1))return null;return Q.copy(J.start).addScaledVector(W,K)}intersectsLine(J){let Q=this.distanceToPoint(J.start),$=this.distanceToPoint(J.end);return Q<0&&$>0||$<0&&Q>0}intersectsBox(J){return J.intersectsPlane(this)}intersectsSphere(J){return J.intersectsPlane(this)}coplanarPoint(J){return J.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(J,Q){let $=Q||oH.getNormalMatrix(J),W=this.coplanarPoint(BQ).applyMatrix4(J),Z=this.normal.applyMatrix3($).normalize();return this.constant=-W.dot(Z),this}translate(J){return this.constant-=J.dot(this.normal),this}equals(J){return J.normal.equals(this.normal)&&J.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(J){return this.normal.fromArray(J.normal),this.constant=J.constant,this}}var aH=0;class I9 extends B9{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:aH++}),this.uuid=h9(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new v0(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(J){if(this._alphaTest>0!==J>0)this.version++;this._alphaTest=J}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(J){if(J===void 0)return;for(let Q in J){let $=J[Q];if($===void 0){j0(`Material: parameter '${Q}' has value of undefined.`);continue}let W=this[Q];if(W===void 0){j0(`Material: '${Q}' is not a property of THREE.${this.type}.`);continue}if(W&&W.isColor)W.set($);else if(W&&W.isVector2&&($&&$.isVector2)||W&&W.isEuler&&($&&$.isEuler)||W&&W.isVector3&&($&&$.isVector3))W.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(Q)J={textures:{},images:{}};let $={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if($.uuid=this.uuid,$.type=this.type,$.blending=this.blending,$.side=this.side,$.shadowSide=this.shadowSide,$.vertexColors=this.vertexColors,$.opacity=this.opacity,$.transparent=this.transparent,$.blendSrc=this.blendSrc,$.blendDst=this.blendDst,$.blendEquation=this.blendEquation,$.blendSrcAlpha=this.blendSrcAlpha,$.blendDstAlpha=this.blendDstAlpha,$.blendEquationAlpha=this.blendEquationAlpha,$.blendColor=this.blendColor.getHex(),$.blendAlpha=this.blendAlpha,$.depthFunc=this.depthFunc,$.depthTest=this.depthTest,$.depthWrite=this.depthWrite,$.colorWrite=this.colorWrite,$.clipIntersection=this.clipIntersection,$.clipShadows=this.clipShadows,$.stencilWriteMask=this.stencilWriteMask,$.stencilFunc=this.stencilFunc,$.stencilRef=this.stencilRef,$.stencilFuncMask=this.stencilFuncMask,$.stencilFail=this.stencilFail,$.stencilZFail=this.stencilZFail,$.stencilZPass=this.stencilZPass,$.stencilWrite=this.stencilWrite,$.polygonOffset=this.polygonOffset,$.polygonOffsetFactor=this.polygonOffsetFactor,$.polygonOffsetUnits=this.polygonOffsetUnits,$.dithering=this.dithering,$.alphaTest=this.alphaTest,$.alphaHash=this.alphaHash,$.alphaToCoverage=this.alphaToCoverage,$.premultipliedAlpha=this.premultipliedAlpha,$.forceSinglePass=this.forceSinglePass,$.allowOverride=this.allowOverride,$.visible=this.visible,$.toneMapped=this.toneMapped,$.name=this.name,this.color&&this.color.isColor)$.color=this.color.getHex();if(this.roughness!==void 0)$.roughness=this.roughness;if(this.metalness!==void 0)$.metalness=this.metalness;if(this.sheen!==void 0)$.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)$.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)$.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)$.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0)$.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)$.specular=this.specular.getHex();if(this.specularIntensity!==void 0)$.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)$.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)$.shininess=this.shininess;if(this.clearcoat!==void 0)$.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)$.clearcoatRoughness=this.clearcoatRoughness;if(this.diffuseRoughness!==void 0)$.diffuseRoughness=this.diffuseRoughness;if(this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture)$.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(J).uuid;if(this.clearcoatMap&&this.clearcoatMap.isTexture)$.clearcoatMap=this.clearcoatMap.toJSON(J).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)$.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(J).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)$.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(J).uuid,$.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)$.sheenColorMap=this.sheenColorMap.toJSON(J).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)$.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(J).uuid;if(this.dispersion!==void 0)$.dispersion=this.dispersion;if(this.retroreflectivity!==void 0)$.retroreflectivity=this.retroreflectivity;if(this.iridescence!==void 0)$.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)$.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessMinimum!==void 0)$.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum;if(this.iridescenceThicknessMaximum!==void 0)$.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum;if(this.iridescenceMap&&this.iridescenceMap.isTexture)$.iridescenceMap=this.iridescenceMap.toJSON(J).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)$.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(J).uuid;if(this.anisotropy!==void 0)$.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)$.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)$.anisotropyMap=this.anisotropyMap.toJSON(J).uuid;if(this.map&&this.map.isTexture)$.map=this.map.toJSON(J).uuid;if(this.matcap&&this.matcap.isTexture)$.matcap=this.matcap.toJSON(J).uuid;if(this.alphaMap&&this.alphaMap.isTexture)$.alphaMap=this.alphaMap.toJSON(J).uuid;if(this.lightMap&&this.lightMap.isTexture)$.lightMap=this.lightMap.toJSON(J).uuid,$.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)$.aoMap=this.aoMap.toJSON(J).uuid,$.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)$.bumpMap=this.bumpMap.toJSON(J).uuid,$.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)$.normalMap=this.normalMap.toJSON(J).uuid,$.normalMapType=this.normalMapType,$.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)$.displacementMap=this.displacementMap.toJSON(J).uuid,$.displacementScale=this.displacementScale,$.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)$.roughnessMap=this.roughnessMap.toJSON(J).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)$.metalnessMap=this.metalnessMap.toJSON(J).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)$.emissiveMap=this.emissiveMap.toJSON(J).uuid;if(this.specularMap&&this.specularMap.isTexture)$.specularMap=this.specularMap.toJSON(J).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)$.specularIntensityMap=this.specularIntensityMap.toJSON(J).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)$.specularColorMap=this.specularColorMap.toJSON(J).uuid;if(this.envMap&&this.envMap.isTexture){if($.envMap=this.envMap.toJSON(J).uuid,this.combine!==void 0)$.combine=this.combine}if(this.envMapRotation!==void 0)$.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)$.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)$.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)$.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)$.gradientMap=this.gradientMap.toJSON(J).uuid;if(this.transmission!==void 0)$.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)$.transmissionMap=this.transmissionMap.toJSON(J).uuid;if(this.thickness!==void 0)$.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)$.thicknessMap=this.thicknessMap.toJSON(J).uuid;if(this.attenuationDistance!==void 0)$.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)$.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)$.size=this.size;if(this.sizeAttenuation!==void 0)$.sizeAttenuation=this.sizeAttenuation;if(Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0)$.clippingPlanes=this.clippingPlanes.map((Z)=>Z.toJSON());if(this.rotation!==void 0)$.rotation=this.rotation;if(this.depthPacking!==void 0)$.depthPacking=this.depthPacking;if(this.linewidth!==void 0)$.linewidth=this.linewidth;if(this.linecap!==void 0)$.linecap=this.linecap;if(this.linejoin!==void 0)$.linejoin=this.linejoin;if(this.dashSize!==void 0)$.dashSize=this.dashSize;if(this.gapSize!==void 0)$.gapSize=this.gapSize;if(this.scale!==void 0)$.scale=this.scale;if(this.wireframe!==void 0)$.wireframe=this.wireframe;if(this.wireframeLinewidth!==void 0)$.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!==void 0)$.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!==void 0)$.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading!==void 0)$.flatShading=this.flatShading;if(this.fog!==void 0)$.fog=this.fog;if(Object.keys(this.userData).length>0)$.userData=this.userData;function W(Z){let K=[];for(let H in Z){let Y=Z[H];delete Y.metadata,K.push(Y)}return K}if(Q){let Z=W(J.textures),K=W(J.images);if(Z.length>0)$.textures=Z;if(K.length>0)$.images=K}return $}fromJSON(J,Q){if(J.uuid!==void 0)this.uuid=J.uuid;if(J.name!==void 0)this.name=J.name;if(J.color!==void 0&&this.color!==void 0)this.color.setHex(J.color);if(J.roughness!==void 0)this.roughness=J.roughness;if(J.metalness!==void 0)this.metalness=J.metalness;if(J.sheen!==void 0)this.sheen=J.sheen;if(J.sheenColor!==void 0)this.sheenColor=new v0().setHex(J.sheenColor);if(J.sheenRoughness!==void 0)this.sheenRoughness=J.sheenRoughness;if(J.emissive!==void 0&&this.emissive!==void 0)this.emissive.setHex(J.emissive);if(J.specular!==void 0&&this.specular!==void 0)this.specular.setHex(J.specular);if(J.specularIntensity!==void 0)this.specularIntensity=J.specularIntensity;if(J.specularColor!==void 0&&this.specularColor!==void 0)this.specularColor.setHex(J.specularColor);if(J.shininess!==void 0)this.shininess=J.shininess;if(J.clearcoat!==void 0)this.clearcoat=J.clearcoat;if(J.clearcoatRoughness!==void 0)this.clearcoatRoughness=J.clearcoatRoughness;if(J.diffuseRoughness!==void 0)this.diffuseRoughness=J.diffuseRoughness;if(J.dispersion!==void 0)this.dispersion=J.dispersion;if(J.retroreflectivity!==void 0)this.retroreflectivity=J.retroreflectivity;if(J.iridescence!==void 0)this.iridescence=J.iridescence;if(J.iridescenceIOR!==void 0)this.iridescenceIOR=J.iridescenceIOR;if(J.iridescenceThicknessMinimum!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum;if(J.iridescenceThicknessMaximum!==void 0)this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum;if(J.iridescenceThicknessRange!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=J.iridescenceThicknessRange[1];if(J.transmission!==void 0)this.transmission=J.transmission;if(J.thickness!==void 0)this.thickness=J.thickness;if(J.attenuationDistance!==void 0)this.attenuationDistance=J.attenuationDistance;if(J.attenuationColor!==void 0&&this.attenuationColor!==void 0)this.attenuationColor.setHex(J.attenuationColor);if(J.anisotropy!==void 0)this.anisotropy=J.anisotropy;if(J.anisotropyRotation!==void 0)this.anisotropyRotation=J.anisotropyRotation;if(J.fog!==void 0)this.fog=J.fog;if(J.flatShading!==void 0)this.flatShading=J.flatShading;if(J.blending!==void 0)this.blending=J.blending;if(J.combine!==void 0)this.combine=J.combine;if(J.side!==void 0)this.side=J.side;if(J.shadowSide!==void 0)this.shadowSide=J.shadowSide;if(J.opacity!==void 0)this.opacity=J.opacity;if(J.transparent!==void 0)this.transparent=J.transparent;if(J.alphaTest!==void 0)this.alphaTest=J.alphaTest;if(J.alphaHash!==void 0)this.alphaHash=J.alphaHash;if(J.depthFunc!==void 0)this.depthFunc=J.depthFunc;if(J.depthTest!==void 0)this.depthTest=J.depthTest;if(J.depthWrite!==void 0)this.depthWrite=J.depthWrite;if(J.colorWrite!==void 0)this.colorWrite=J.colorWrite;if(J.clippingPlanes!==void 0)this.clippingPlanes=J.clippingPlanes.map(($)=>new Y9().fromJSON($));if(J.clipIntersection!==void 0)this.clipIntersection=J.clipIntersection;if(J.clipShadows!==void 0)this.clipShadows=J.clipShadows;if(J.depthPacking!==void 0)this.depthPacking=J.depthPacking;if(J.blendSrc!==void 0)this.blendSrc=J.blendSrc;if(J.blendDst!==void 0)this.blendDst=J.blendDst;if(J.blendEquation!==void 0)this.blendEquation=J.blendEquation;if(J.blendSrcAlpha!==void 0)this.blendSrcAlpha=J.blendSrcAlpha;if(J.blendDstAlpha!==void 0)this.blendDstAlpha=J.blendDstAlpha;if(J.blendEquationAlpha!==void 0)this.blendEquationAlpha=J.blendEquationAlpha;if(J.blendColor!==void 0&&this.blendColor!==void 0)this.blendColor.setHex(J.blendColor);if(J.blendAlpha!==void 0)this.blendAlpha=J.blendAlpha;if(J.stencilWriteMask!==void 0)this.stencilWriteMask=J.stencilWriteMask;if(J.stencilFunc!==void 0)this.stencilFunc=J.stencilFunc;if(J.stencilRef!==void 0)this.stencilRef=J.stencilRef;if(J.stencilFuncMask!==void 0)this.stencilFuncMask=J.stencilFuncMask;if(J.stencilFail!==void 0)this.stencilFail=J.stencilFail;if(J.stencilZFail!==void 0)this.stencilZFail=J.stencilZFail;if(J.stencilZPass!==void 0)this.stencilZPass=J.stencilZPass;if(J.stencilWrite!==void 0)this.stencilWrite=J.stencilWrite;if(J.wireframe!==void 0)this.wireframe=J.wireframe;if(J.wireframeLinewidth!==void 0)this.wireframeLinewidth=J.wireframeLinewidth;if(J.wireframeLinecap!==void 0)this.wireframeLinecap=J.wireframeLinecap;if(J.wireframeLinejoin!==void 0)this.wireframeLinejoin=J.wireframeLinejoin;if(J.rotation!==void 0)this.rotation=J.rotation;if(J.linewidth!==void 0)this.linewidth=J.linewidth;if(J.linecap!==void 0)this.linecap=J.linecap;if(J.linejoin!==void 0)this.linejoin=J.linejoin;if(J.dashSize!==void 0)this.dashSize=J.dashSize;if(J.gapSize!==void 0)this.gapSize=J.gapSize;if(J.scale!==void 0)this.scale=J.scale;if(J.polygonOffset!==void 0)this.polygonOffset=J.polygonOffset;if(J.polygonOffsetFactor!==void 0)this.polygonOffsetFactor=J.polygonOffsetFactor;if(J.polygonOffsetUnits!==void 0)this.polygonOffsetUnits=J.polygonOffsetUnits;if(J.dithering!==void 0)this.dithering=J.dithering;if(J.alphaToCoverage!==void 0)this.alphaToCoverage=J.alphaToCoverage;if(J.premultipliedAlpha!==void 0)this.premultipliedAlpha=J.premultipliedAlpha;if(J.forceSinglePass!==void 0)this.forceSinglePass=J.forceSinglePass;if(J.allowOverride!==void 0)this.allowOverride=J.allowOverride;if(J.visible!==void 0)this.visible=J.visible;if(J.toneMapped!==void 0)this.toneMapped=J.toneMapped;if(J.userData!==void 0)this.userData=J.userData;if(J.vertexColors!==void 0)if(typeof J.vertexColors==="number")this.vertexColors=J.vertexColors>0;else this.vertexColors=J.vertexColors;if(J.size!==void 0)this.size=J.size;if(J.sizeAttenuation!==void 0)this.sizeAttenuation=J.sizeAttenuation;if(J.map!==void 0)this.map=Q[J.map]||null;if(J.matcap!==void 0)this.matcap=Q[J.matcap]||null;if(J.alphaMap!==void 0)this.alphaMap=Q[J.alphaMap]||null;if(J.bumpMap!==void 0)this.bumpMap=Q[J.bumpMap]||null;if(J.bumpScale!==void 0)this.bumpScale=J.bumpScale;if(J.normalMap!==void 0)this.normalMap=Q[J.normalMap]||null;if(J.normalMapType!==void 0)this.normalMapType=J.normalMapType;if(J.normalScale!==void 0){let $=J.normalScale;if(Array.isArray($)===!1)$=[$,$];this.normalScale=new F0().fromArray($)}if(J.displacementMap!==void 0)this.displacementMap=Q[J.displacementMap]||null;if(J.displacementScale!==void 0)this.displacementScale=J.displacementScale;if(J.displacementBias!==void 0)this.displacementBias=J.displacementBias;if(J.roughnessMap!==void 0)this.roughnessMap=Q[J.roughnessMap]||null;if(J.metalnessMap!==void 0)this.metalnessMap=Q[J.metalnessMap]||null;if(J.emissiveMap!==void 0)this.emissiveMap=Q[J.emissiveMap]||null;if(J.emissiveIntensity!==void 0)this.emissiveIntensity=J.emissiveIntensity;if(J.specularMap!==void 0)this.specularMap=Q[J.specularMap]||null;if(J.specularIntensityMap!==void 0)this.specularIntensityMap=Q[J.specularIntensityMap]||null;if(J.specularColorMap!==void 0)this.specularColorMap=Q[J.specularColorMap]||null;if(J.envMap!==void 0)this.envMap=Q[J.envMap]||null;if(J.envMapRotation!==void 0)this.envMapRotation.fromArray(J.envMapRotation);if(J.envMapIntensity!==void 0)this.envMapIntensity=J.envMapIntensity;if(J.reflectivity!==void 0)this.reflectivity=J.reflectivity;if(J.refractionRatio!==void 0)this.refractionRatio=J.refractionRatio;if(J.lightMap!==void 0)this.lightMap=Q[J.lightMap]||null;if(J.lightMapIntensity!==void 0)this.lightMapIntensity=J.lightMapIntensity;if(J.aoMap!==void 0)this.aoMap=Q[J.aoMap]||null;if(J.aoMapIntensity!==void 0)this.aoMapIntensity=J.aoMapIntensity;if(J.gradientMap!==void 0)this.gradientMap=Q[J.gradientMap]||null;if(J.clearcoatMap!==void 0)this.clearcoatMap=Q[J.clearcoatMap]||null;if(J.clearcoatRoughnessMap!==void 0)this.clearcoatRoughnessMap=Q[J.clearcoatRoughnessMap]||null;if(J.clearcoatNormalMap!==void 0)this.clearcoatNormalMap=Q[J.clearcoatNormalMap]||null;if(J.clearcoatNormalScale!==void 0)this.clearcoatNormalScale=new F0().fromArray(J.clearcoatNormalScale);if(J.diffuseRoughnessMap!==void 0)this.diffuseRoughnessMap=Q[J.diffuseRoughnessMap]||null;if(J.iridescenceMap!==void 0)this.iridescenceMap=Q[J.iridescenceMap]||null;if(J.iridescenceThicknessMap!==void 0)this.iridescenceThicknessMap=Q[J.iridescenceThicknessMap]||null;if(J.transmissionMap!==void 0)this.transmissionMap=Q[J.transmissionMap]||null;if(J.thicknessMap!==void 0)this.thicknessMap=Q[J.thicknessMap]||null;if(J.anisotropyMap!==void 0)this.anisotropyMap=Q[J.anisotropyMap]||null;if(J.sheenColorMap!==void 0)this.sheenColorMap=Q[J.sheenColorMap]||null;if(J.sheenRoughnessMap!==void 0)this.sheenRoughnessMap=Q[J.sheenRoughnessMap]||null;return this}clone(){return new this.constructor().copy(this)}copy(J){this.name=J.name,this.blending=J.blending,this.side=J.side,this.vertexColors=J.vertexColors,this.opacity=J.opacity,this.transparent=J.transparent,this.blendSrc=J.blendSrc,this.blendDst=J.blendDst,this.blendEquation=J.blendEquation,this.blendSrcAlpha=J.blendSrcAlpha,this.blendDstAlpha=J.blendDstAlpha,this.blendEquationAlpha=J.blendEquationAlpha,this.blendColor.copy(J.blendColor),this.blendAlpha=J.blendAlpha,this.depthFunc=J.depthFunc,this.depthTest=J.depthTest,this.depthWrite=J.depthWrite,this.stencilWriteMask=J.stencilWriteMask,this.stencilFunc=J.stencilFunc,this.stencilRef=J.stencilRef,this.stencilFuncMask=J.stencilFuncMask,this.stencilFail=J.stencilFail,this.stencilZFail=J.stencilZFail,this.stencilZPass=J.stencilZPass,this.stencilWrite=J.stencilWrite;let Q=J.clippingPlanes,$=null;if(Q!==null){let W=Q.length;$=new Array(W);for(let Z=0;Z!==W;++Z)$[Z]=Q[Z].clone()}return this.clippingPlanes=$,this.clipIntersection=J.clipIntersection,this.clipShadows=J.clipShadows,this.shadowSide=J.shadowSide,this.colorWrite=J.colorWrite,this.precision=J.precision,this.polygonOffset=J.polygonOffset,this.polygonOffsetFactor=J.polygonOffsetFactor,this.polygonOffsetUnits=J.polygonOffsetUnits,this.dithering=J.dithering,this.alphaTest=J.alphaTest,this.alphaHash=J.alphaHash,this.alphaToCoverage=J.alphaToCoverage,this.premultipliedAlpha=J.premultipliedAlpha,this.forceSinglePass=J.forceSinglePass,this.allowOverride=J.allowOverride,this.visible=J.visible,this.toneMapped=J.toneMapped,this.userData=JSON.parse(JSON.stringify(J.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(J){if(J===!0)this.version++}}class B7 extends I9{constructor(J){super();this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new v0(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.alphaMap=J.alphaMap,this.rotation=J.rotation,this.sizeAttenuation=J.sizeAttenuation,this.fog=J.fog,this}}var z8,e8=new f,I8=new f,A8=new f,_8=new F0,J7=new F0,qK=new t0,i7=new f,Q7=new f,o7=new f,dW=new F0,zQ=new F0,uW=new F0;class v6 extends FJ{constructor(J=new B7){super();if(this.isSprite=!0,this.type="Sprite",z8===void 0){z8=new MJ;let Q=new Float32Array([-0.5,-0.5,0,0,0,0.5,-0.5,0,1,0,0.5,0.5,0,1,1,-0.5,0.5,0,0,1]),$=new b$(Q,5);z8.setIndex([0,1,2,0,2,3]),z8.setAttribute("position",new U7($,3,0,!1)),z8.setAttribute("uv",new U7($,2,3,!1))}this.geometry=z8,this.material=J,this.center=new F0(0.5,0.5),this.count=1}intersectsFrustum(J){return J.intersectsSprite(this)}raycast(J,Q){if(J.camera===null)y0('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.');if(I8.setFromMatrixScale(this.matrixWorld),qK.copy(J.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(J.camera.matrixWorldInverse,this.matrixWorld),A8.setFromMatrixPosition(this.modelViewMatrix),J.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1)I8.multiplyScalar(-A8.z);let $=this.material.rotation,W,Z;if($!==0)Z=Math.cos($),W=Math.sin($);let K=this.center;a7(i7.set(-0.5,-0.5,0),A8,K,I8,W,Z),a7(Q7.set(0.5,-0.5,0),A8,K,I8,W,Z),a7(o7.set(0.5,0.5,0),A8,K,I8,W,Z),dW.set(0,0),zQ.set(1,0),uW.set(1,1);let H=J.ray.intersectTriangle(i7,Q7,o7,!1,e8);if(H===null){if(a7(Q7.set(-0.5,0.5,0),A8,K,I8,W,Z),zQ.set(0,1),H=J.ray.intersectTriangle(i7,o7,Q7,!1,e8),H===null)return}let Y=J.ray.origin.distanceTo(e8);if(Y<J.near||Y>J.far)return;Q.push({distance:Y,point:e8.clone(),uv:lJ.getInterpolation(e8,i7,Q7,o7,dW,zQ,uW,new F0),face:null,object:this})}copy(J,Q){if(super.copy(J,Q),J.center!==void 0)this.center.copy(J.center);return this.material=J.material,this}toJSON(J){let Q=super.toJSON(J);return Q.object.center=this.center.toArray(),Q}}function a7(J,Q,$,W,Z,K){if(_8.subVectors(J,$).addScalar(0.5).multiply(W),Z!==void 0)J7.x=K*_8.x-Z*_8.y,J7.y=Z*_8.x+K*_8.y;else J7.copy(_8);J.copy(Q),J.x+=J7.x,J.y+=J7.y,J.applyMatrix4(qK)}var M9=new f,IQ=new f,r7=new f,t7=new f;class h${constructor(J=new f,Q=new f(0,0,-1)){this.origin=J,this.direction=Q}set(J,Q){return this.origin.copy(J),this.direction.copy(Q),this}copy(J){return this.origin.copy(J.origin),this.direction.copy(J.direction),this}at(J,Q){return Q.copy(this.origin).addScaledVector(this.direction,J)}lookAt(J){return this.direction.copy(J).sub(this.origin).normalize(),this}recast(J){return this.origin.copy(this.at(J,M9)),this}closestPointToPoint(J,Q){Q.subVectors(J,this.origin);let $=Q.dot(this.direction);if($<0)return Q.copy(this.origin);return Q.copy(this.origin).addScaledVector(this.direction,$)}distanceToPoint(J){return Math.sqrt(this.distanceSqToPoint(J))}distanceSqToPoint(J){let Q=M9.subVectors(J,this.origin).dot(this.direction);if(Q<0)return this.origin.distanceToSquared(J);return M9.copy(this.origin).addScaledVector(this.direction,Q),M9.distanceToSquared(J)}distanceSqToSegment(J,Q,$,W){IQ.copy(J).add(Q).multiplyScalar(0.5),r7.copy(Q).sub(J).normalize(),t7.copy(this.origin).sub(IQ);let Z=J.distanceTo(Q)*0.5,K=-this.direction.dot(r7),H=t7.dot(this.direction),Y=-t7.dot(r7),X=t7.lengthSq(),U=Math.abs(1-K*K),N,E,G,q;if(U>0)if(N=K*Y-H,E=K*H-Y,q=Z*U,N>=0)if(E>=-q)if(E<=q){let R=1/U;N*=R,E*=R,G=N*(N+K*E+2*H)+E*(K*N+E+2*Y)+X}else E=Z,N=Math.max(0,-(K*E+H)),G=-N*N+E*(E+2*Y)+X;else E=-Z,N=Math.max(0,-(K*E+H)),G=-N*N+E*(E+2*Y)+X;else if(E<=-q)N=Math.max(0,-(-K*Z+H)),E=N>0?-Z:Math.min(Math.max(-Z,-Y),Z),G=-N*N+E*(E+2*Y)+X;else if(E<=q)N=0,E=Math.min(Math.max(-Z,-Y),Z),G=E*(E+2*Y)+X;else N=Math.max(0,-(K*Z+H)),E=N>0?Z:Math.min(Math.max(-Z,-Y),Z),G=-N*N+E*(E+2*Y)+X;else E=K>0?-Z:Z,N=Math.max(0,-(K*E+H)),G=-N*N+E*(E+2*Y)+X;if($)$.copy(this.origin).addScaledVector(this.direction,N);if(W)W.copy(IQ).addScaledVector(r7,E);return G}intersectSphere(J,Q){if(J.radius<0)return null;M9.subVectors(J.center,this.origin);let $=M9.dot(this.direction),W=M9.dot(M9)-$*$,Z=J.radius*J.radius;if(W>Z)return null;let K=Math.sqrt(Z-W),H=$-K,Y=$+K;if(Y<0)return null;if(H<0)return this.at(Y,Q);return this.at(H,Q)}intersectsSphere(J){if(J.radius<0)return!1;return this.distanceSqToPoint(J.center)<=J.radius*J.radius}distanceToPlane(J){let Q=J.normal.dot(this.direction);if(Q===0){if(J.distanceToPoint(this.origin)===0)return 0;return null}let $=-(this.origin.dot(J.normal)+J.constant)/Q;return $>=0?$:null}intersectPlane(J,Q){let $=this.distanceToPlane(J);if($===null)return null;return this.at($,Q)}intersectsPlane(J){let Q=J.distanceToPoint(this.origin);if(Q===0)return!0;if(J.normal.dot(this.direction)*Q<0)return!0;return!1}intersectBox(J,Q){let $,W,Z,K,H,Y,X=1/this.direction.x,U=1/this.direction.y,N=1/this.direction.z,E=this.origin;if(X>=0)$=(J.min.x-E.x)*X,W=(J.max.x-E.x)*X;else $=(J.max.x-E.x)*X,W=(J.min.x-E.x)*X;if(U>=0)Z=(J.min.y-E.y)*U,K=(J.max.y-E.y)*U;else Z=(J.max.y-E.y)*U,K=(J.min.y-E.y)*U;if($>K||Z>W)return null;if(Z>$||isNaN($))$=Z;if(K<W||isNaN(W))W=K;if(N>=0)H=(J.min.z-E.z)*N,Y=(J.max.z-E.z)*N;else H=(J.max.z-E.z)*N,Y=(J.min.z-E.z)*N;if($>Y||H>W)return null;if(H>$||$!==$)$=H;if(Y<W||W!==W)W=Y;if(W<0)return null;return this.at($>=0?$:W,Q)}intersectsBox(J){return this.intersectBox(J,M9)!==null}intersectTriangle(J,Q,$,W,Z){let K=this.origin,H=this.direction,Y=H.x,X=H.y,U=H.z,N=J.x-K.x,E=J.y-K.y,G=J.z-K.z,q=Q.x-K.x,R=Q.y-K.y,B=Q.z-K.z,F=$.x-K.x,D=$.y-K.y,I=$.z-K.z,z=Math.abs(Y),V=Math.abs(X),_=Math.abs(U),C,O,k,T,d,S,g,b,P,x,c,v;if(z>=V&&z>=_)if(k=Y,S=N,P=q,v=F,Y>=0)C=X,O=U,T=E,d=G,g=R,b=B,x=D,c=I;else C=U,O=X,T=G,d=E,g=B,b=R,x=I,c=D;else if(V>=_)if(k=X,S=E,P=R,v=D,X>=0)C=U,O=Y,T=G,d=N,g=B,b=q,x=I,c=F;else C=Y,O=U,T=N,d=G,g=q,b=B,x=F,c=I;else if(k=U,S=G,P=B,v=I,U>=0)C=Y,O=X,T=N,d=E,g=q,b=R,x=F,c=D;else C=X,O=Y,T=E,d=N,g=R,b=q,x=D,c=F;if(k===0)return null;let J0=C/k,u=O/k,a=1/k,Q0=T-J0*S,$0=d-u*S,y=g-J0*P,s=b-u*P,H0=x-J0*v,V0=c-u*v,k0=H0*s-V0*y,N0=Q0*V0-$0*H0,f0=y*$0-s*Q0;if(W){if(k0<0||N0<0||f0<0)return null}else if((k0<0||N0<0||f0<0)&&(k0>0||N0>0||f0>0))return null;let A0=k0+N0+f0;if(A0===0)return null;let w0=a*(k0*S+N0*P+f0*v);if(A0>0?w0<0:w0>0)return null;return this.at(w0/A0,Z)}applyMatrix4(J){return this.origin.applyMatrix4(J),this.direction.transformDirection(J),this}equals(J){return J.origin.equals(this.origin)&&J.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class m8 extends I9{constructor(J){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new v0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dJ,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.fog=J.fog,this}}var cW=new t0,o9=new h$,e7=new Z8,nW=new f,J6=new f,Q6=new f,$6=new f,AQ=new f,W6=new f,sW=new f,Z6=new f;class qJ extends FJ{constructor(J=new MJ,Q=new m8){super();this.isMesh=!0,this.type="Mesh",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(J,Q){if(super.copy(J,Q),J.morphTargetInfluences!==void 0)this.morphTargetInfluences=J.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(J.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},J.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let W=Q[$[0]];if(W!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let Z=0,K=W.length;Z<K;Z++){let H=W[Z].name||String(Z);this.morphTargetInfluences.push(0),this.morphTargetDictionary[H]=Z}}}}getVertexPosition(J,Q){let $=this.geometry,W=$.attributes.position,Z=$.morphAttributes.position,K=$.morphTargetsRelative;Q.fromBufferAttribute(W,J);let H=this.morphTargetInfluences;if(Z&&H){W6.set(0,0,0);for(let Y=0,X=Z.length;Y<X;Y++){let U=H[Y],N=Z[Y];if(U===0)continue;if(AQ.fromBufferAttribute(N,J),K)W6.addScaledVector(AQ,U);else W6.addScaledVector(AQ.sub(Q),U)}Q.add(W6)}return Q}intersectsFrustum(J){return J.intersectsObject(this)}raycast(J,Q){let $=this.geometry,W=this.material,Z=this.matrixWorld;if(W===void 0)return;if($.boundingSphere===null)$.computeBoundingSphere();if(e7.copy($.boundingSphere),e7.applyMatrix4(Z),o9.copy(J.ray).recast(J.near),e7.containsPoint(o9.origin)===!1){if(o9.intersectSphere(e7,nW)===null)return;if(o9.origin.distanceToSquared(nW)>(J.far-J.near)**2)return}if(cW.copy(Z).invert(),o9.copy(J.ray).applyMatrix4(cW),$.boundingBox!==null){if(o9.intersectsBox($.boundingBox)===!1)return}this._computeIntersections(J,Q,o9)}_computeIntersections(J,Q,$){let W,Z=this.geometry,K=this.material,H=Z.index,Y=Z.attributes.position,X=Z.attributes.uv,U=Z.attributes.uv1,N=Z.attributes.normal,E=Z.groups,G=Z.drawRange;if(H!==null)if(Array.isArray(K))for(let q=0,R=E.length;q<R;q++){let B=E[q],F=K[B.materialIndex],D=Math.max(B.start,G.start),I=Math.min(H.count,Math.min(B.start+B.count,G.start+G.count));for(let z=D,V=I;z<V;z+=3){let _=H.getX(z),C=H.getX(z+1),O=H.getX(z+2);if(W=K6(this,F,J,$,X,U,N,_,C,O),W)W.faceIndex=Math.floor(z/3),W.face.materialIndex=B.materialIndex,Q.push(W)}}else{let q=Math.max(0,G.start),R=Math.min(H.count,G.start+G.count);for(let B=q,F=R;B<F;B+=3){let D=H.getX(B),I=H.getX(B+1),z=H.getX(B+2);if(W=K6(this,K,J,$,X,U,N,D,I,z),W)W.faceIndex=Math.floor(B/3),Q.push(W)}}else if(Y!==void 0)if(Array.isArray(K))for(let q=0,R=E.length;q<R;q++){let B=E[q],F=K[B.materialIndex],D=Math.max(B.start,G.start),I=Math.min(Y.count,Math.min(B.start+B.count,G.start+G.count));for(let z=D,V=I;z<V;z+=3){let _=z,C=z+1,O=z+2;if(W=K6(this,F,J,$,X,U,N,_,C,O),W)W.faceIndex=Math.floor(z/3),W.face.materialIndex=B.materialIndex,Q.push(W)}}else{let q=Math.max(0,G.start),R=Math.min(Y.count,G.start+G.count);for(let B=q,F=R;B<F;B+=3){let D=B,I=B+1,z=B+2;if(W=K6(this,K,J,$,X,U,N,D,I,z),W)W.faceIndex=Math.floor(B/3),Q.push(W)}}}}function rH(J,Q,$,W,Z,K,H,Y){let X;if(Q.side===1)X=W.intersectTriangle(H,K,Z,!0,Y);else X=W.intersectTriangle(Z,K,H,Q.side===0,Y);if(X===null)return null;Z6.copy(Y),Z6.applyMatrix4(J.matrixWorld);let U=$.ray.origin.distanceTo(Z6);if(U<$.near||U>$.far)return null;return{distance:U,point:Z6.clone(),object:J}}function K6(J,Q,$,W,Z,K,H,Y,X,U){J.getVertexPosition(Y,J6),J.getVertexPosition(X,Q6),J.getVertexPosition(U,$6);let N=rH(J,Q,$,W,J6,Q6,$6,sW);if(N){let E=new f;if(lJ.getBarycoord(sW,J6,Q6,$6,E),Z)N.uv=lJ.getInterpolatedAttribute(Z,Y,X,U,E,new F0);if(K)N.uv1=lJ.getInterpolatedAttribute(K,Y,X,U,E,new F0);if(H){if(N.normal=lJ.getInterpolatedAttribute(H,Y,X,U,E,new f),N.normal.dot(W.direction)>0)N.normal.multiplyScalar(-1)}let G={a:Y,b:X,c:U,normal:new f,materialIndex:0};lJ.getNormal(J6,Q6,$6,G.normal),N.face=G,N.barycoord=E}return N}class y6 extends PJ{constructor(J=null,Q=1,$=1,W,Z,K,H,Y,X=1003,U=1003,N,E){super(null,K,H,Y,X,U,W,Z,N,E);this.isDataTexture=!0,this.image={data:J,width:Q,height:$},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class F6 extends Q9{constructor(J,Q,$,W=1){super(J,Q,$);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=W}copy(J){return super.copy(J),this.meshPerAttribute=J.meshPerAttribute,this}toJSON(){let J=super.toJSON();return J.meshPerAttribute=this.meshPerAttribute,J.isInstancedBufferAttribute=!0,J}}var P8=new t0,iW=new t0,H6=[],oW=new z9,tH=new t0,$7=new qJ,W7=new Z8;class l8 extends qJ{constructor(J,Q,$){super(J,Q);this.isInstancedMesh=!0,this.instanceMatrix=new F6(new Float32Array($*16),16),this.instanceColor=null,this.morphTexture=null,this.count=$,this.boundingBox=null,this.boundingSphere=null;for(let W=0;W<$;W++)this.setMatrixAt(W,tH)}computeBoundingBox(){let J=this.geometry,Q=this.count;if(this.boundingBox===null)this.boundingBox=new z9;if(J.boundingBox===null)J.computeBoundingBox();this.boundingBox.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,P8),oW.copy(J.boundingBox).applyMatrix4(P8),this.boundingBox.union(oW)}computeBoundingSphere(){let J=this.geometry,Q=this.count;if(this.boundingSphere===null)this.boundingSphere=new Z8;if(J.boundingSphere===null)J.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,P8),W7.copy(J.boundingSphere).applyMatrix4(P8),this.boundingSphere.union(W7)}copy(J,Q){return super.copy(J,Q),this.instanceMatrix.copy(J.instanceMatrix),this.morphTexture=J.morphTexture!==null?J.morphTexture.clone():null,this.instanceColor=J.instanceColor!==null?J.instanceColor.clone():null,this.count=J.count,this.boundingBox=J.boundingBox!==null?J.boundingBox.clone():null,this.boundingSphere=J.boundingSphere!==null?J.boundingSphere.clone():null,this}getColorAt(J,Q){if(this.instanceColor===null)return Q.setRGB(1,1,1);else return Q.fromArray(this.instanceColor.array,J*3)}getMatrixAt(J,Q){return Q.fromArray(this.instanceMatrix.array,J*16)}getMorphAt(J,Q){let $=Q.morphTargetInfluences,W=this.morphTexture.source.data.data,Z=$.length+1,K=J*Z+1;for(let H=0;H<$.length;H++)$[H]=W[K+H]}raycast(J,Q){let $=this.matrixWorld,W=this.count;if($7.geometry=this.geometry,$7.material=this.material,$7.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(W7.copy(this.boundingSphere),W7.applyMatrix4($),J.ray.intersectsSphere(W7)===!1)return;for(let Z=0;Z<W;Z++){this.getMatrixAt(Z,P8),iW.multiplyMatrices($,P8),$7.matrixWorld=iW,$7.raycast(J,H6);for(let K=0,H=H6.length;K<H;K++){let Y=H6[K];Y.instanceId=Z,Y.object=this,Q.push(Y)}H6.length=0}}setColorAt(J,Q){if(this.instanceColor===null)this.instanceColor=new F6(new Float32Array(this.instanceMatrix.count*3).fill(1),3);return Q.toArray(this.instanceColor.array,J*3),this}setMatrixAt(J,Q){return Q.toArray(this.instanceMatrix.array,J*16),this}setMorphAt(J,Q){let $=Q.morphTargetInfluences,W=$.length+1;if(this.morphTexture===null)this.morphTexture=new y6(new Float32Array(W*this.count),W,this.count,1028,1015);let Z=this.morphTexture.source.data.data,K=0;for(let X=0;X<$.length;X++)K+=$[X];let H=this.geometry.morphTargetsRelative?1:1-K,Y=W*J;return Z[Y]=H,Z.set($,Y+1),this}updateMorphTargets(){}dispose(){if(super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null)this.instanceColor.dispose();if(this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null}}var a9=new Z8,eH=new F0(0.5,0.5),Y6=new f;class t9{constructor(J=new Y9,Q=new Y9,$=new Y9,W=new Y9,Z=new Y9,K=new Y9){this.planes=[J,Q,$,W,Z,K]}set(J,Q,$,W,Z,K){let H=this.planes;return H[0].copy(J),H[1].copy(Q),H[2].copy($),H[3].copy(W),H[4].copy(Z),H[5].copy(K),this}copy(J){let Q=this.planes;for(let $=0;$<6;$++)Q[$].copy(J.planes[$]);return this}setFromProjectionMatrix(J,Q=2000,$=!1){let W=this.planes,Z=J.elements,K=Z[0],H=Z[1],Y=Z[2],X=Z[3],U=Z[4],N=Z[5],E=Z[6],G=Z[7],q=Z[8],R=Z[9],B=Z[10],F=Z[11],D=Z[12],I=Z[13],z=Z[14],V=Z[15];if(W[0].setComponents(X-K,G-U,F-q,V-D).normalize(),W[1].setComponents(X+K,G+U,F+q,V+D).normalize(),W[2].setComponents(X+H,G+N,F+R,V+I).normalize(),W[3].setComponents(X-H,G-N,F-R,V-I).normalize(),$)W[4].setComponents(Y,E,B,z).normalize(),W[5].setComponents(X-Y,G-E,F-B,V-z).normalize();else if(W[4].setComponents(X-Y,G-E,F-B,V-z).normalize(),Q===2000)W[5].setComponents(X+Y,G+E,F+B,V+z).normalize();else if(Q===2001)W[5].setComponents(Y,E,B,z).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+Q);return this}intersectsObject(J){if(J.boundingSphere!==void 0){if(J.boundingSphere===null)J.computeBoundingSphere();a9.copy(J.boundingSphere).applyMatrix4(J.matrixWorld)}else{let Q=J.geometry;if(Q.boundingSphere===null)Q.computeBoundingSphere();a9.copy(Q.boundingSphere).applyMatrix4(J.matrixWorld)}return this.intersectsSphere(a9)}intersectsSprite(J){a9.center.set(0,0,0);let Q=eH.distanceTo(J.center);return a9.radius=0.7071067811865476+Q,a9.applyMatrix4(J.matrixWorld),this.intersectsSphere(a9)}intersectsSphere(J){let Q=this.planes,$=J.center,W=-J.radius;for(let Z=0;Z<6;Z++)if(Q[Z].distanceToPoint($)<W)return!1;return!0}intersectsBox(J){let Q=this.planes;for(let $=0;$<6;$++){let W=Q[$];if(Y6.x=W.normal.x>0?J.max.x:J.min.x,Y6.y=W.normal.y>0?J.max.y:J.min.y,Y6.z=W.normal.z>0?J.max.z:J.min.z,W.distanceToPoint(Y6)<0)return!1}return!0}containsPoint(J){let Q=this.planes;for(let $=0;$<6;$++)if(Q[$].distanceToPoint(J)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}var aW=new t0;class f6{constructor(){this.coordinateSystem=2000,this._frustums=[],this._count=0}setFromArrayCamera(J){let Q=J.cameras,$=this._frustums;for(let W=0;W<Q.length;W++){let Z=Q[W];if(aW.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),$[W]===void 0)$[W]=new t9;$[W].setFromProjectionMatrix(aW,Z.coordinateSystem,Z.reversedDepth)}return this._count=Q.length,this}getFrustum(J){return this._frustums[J]}intersectsObject(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsObject(J))return!0;return!1}intersectsSprite(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSprite(J))return!0;return!1}intersectsSphere(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSphere(J))return!0;return!1}intersectsBox(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsBox(J))return!0;return!1}containsPoint(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].containsPoint(J))return!0;return!1}copy(J){this.coordinateSystem=J.coordinateSystem;let Q=this._frustums,$=J._frustums;for(let W=0;W<J._count;W++){if(Q[W]===void 0)Q[W]=new t9;Q[W].copy($[W])}return this._count=J._count,this}clone(){return new f6().copy(this)}}class b6 extends PJ{constructor(J=[],Q=301,$,W,Z,K,H,Y,X,U){super(J,Q,$,W,Z,K,H,Y,X,U);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(J){this.image=J}}class h6 extends PJ{constructor(J,Q,$,W,Z,K,H,Y,X){super(J,Q,$,W,Z,K,H,Y,X);this.isCanvasTexture=!0,this.needsUpdate=!0}}class x9 extends PJ{constructor(J,Q,$=1014,W,Z,K,H=1003,Y=1003,X,U=1026,N=1){if(U!==1026&&U!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let E={width:J,height:Q,depth:N};super(E,W,Z,K,H,Y,U,$,X);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(J){return super.copy(J),this.source=new V7(Object.assign({},J.image)),this.compareFunction=J.compareFunction,this}toJSON(J){let Q=super.toJSON(J);return Q.compareFunction=this.compareFunction,Q}}class x6 extends x9{constructor(J,Q=1014,$=301,W,Z,K=1003,H=1003,Y,X=1026){let U={width:J,height:J,depth:1},N=[U,U,U,U,U,U];super(J,J,Q,$,W,Z,K,H,Y,X);this.image=N,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(J){this.image=J}}class g6 extends PJ{constructor(J=null){super();this.sourceTexture=J,this.isExternalTexture=!0}copy(J){return super.copy(J),this.sourceTexture=J.sourceTexture,this}}class g9 extends MJ{constructor(J=1,Q=1,$=1,W=1,Z=1,K=1){super();this.type="BoxGeometry",this.parameters={width:J,height:Q,depth:$,widthSegments:W,heightSegments:Z,depthSegments:K};let H=this;W=Math.floor(W),Z=Math.floor(Z),K=Math.floor(K);let Y=[],X=[],U=[],N=[],E=0,G=0;q("z","y","x",-1,-1,$,Q,J,K,Z,0),q("z","y","x",1,-1,$,Q,-J,K,Z,1),q("x","z","y",1,1,J,$,Q,W,K,2),q("x","z","y",1,-1,J,$,-Q,W,K,3),q("x","y","z",1,-1,J,Q,$,W,Z,4),q("x","y","z",-1,-1,J,Q,-$,W,Z,5),this.setIndex(Y),this.setAttribute("position",new u0(X,3)),this.setAttribute("normal",new u0(U,3)),this.setAttribute("uv",new u0(N,2));function q(R,B,F,D,I,z,V,_,C,O,k){let T=z/C,d=V/O,S=z/2,g=V/2,b=_/2,P=C+1,x=O+1,c=0,v=0,J0=new f;for(let u=0;u<x;u++){let a=u*d-g;for(let Q0=0;Q0<P;Q0++){let $0=Q0*T-S;J0[R]=$0*D,J0[B]=a*I,J0[F]=b,X.push(J0.x,J0.y,J0.z),J0[R]=0,J0[B]=0,J0[F]=_>0?1:-1,U.push(J0.x,J0.y,J0.z),N.push(Q0/C),N.push(1-u/O),c+=1}}for(let u=0;u<O;u++)for(let a=0;a<C;a++){let Q0=E+a+P*u,$0=E+a+P*(u+1),y=E+(a+1)+P*(u+1),s=E+(a+1)+P*u;Y.push(Q0,$0,s),Y.push($0,y,s),v+=6}H.addGroup(G,v,k),G+=v,E+=c}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new g9(J.width,J.height,J.depth,J.widthSegments,J.heightSegments,J.depthSegments)}}class z7 extends MJ{constructor(J=1,Q=1,$=4,W=8,Z=1){super();this.type="CapsuleGeometry",this.parameters={radius:J,height:Q,capSegments:$,radialSegments:W,heightSegments:Z},Q=Math.max(0,Q),$=Math.max(1,Math.floor($)),W=Math.max(3,Math.floor(W)),Z=Math.max(1,Math.floor(Z));let K=[],H=[],Y=[],X=[],U=Q/2,N=Math.PI/2*J,E=Q,G=2*N+E,q=$*2+Z,R=W+1,B=new f,F=new f;for(let D=0;D<=q;D++){let I=0,z=0,V=0,_=0;if(D<=$){let k=D/$,T=k*Math.PI/2;z=-U-J*Math.cos(T),V=J*Math.sin(T),_=-J*Math.cos(T),I=k*N}else if(D<=$+Z){let k=(D-$)/Z;z=-U+k*Q,V=J,_=0,I=N+k*E}else{let k=(D-$-Z)/$,T=k*Math.PI/2;z=U+J*Math.sin(T),V=J*Math.cos(T),_=J*Math.sin(T),I=N+E+k*N}let C=Math.max(0,Math.min(1,I/G)),O=0;if(D===0)O=0.5/W;else if(D===q)O=-0.5/W;for(let k=0;k<=W;k++){let T=k/W,d=T*Math.PI*2,S=Math.sin(d),g=Math.cos(d);F.x=-V*g,F.y=z,F.z=V*S,H.push(F.x,F.y,F.z),B.set(-V*g,_,V*S),B.normalize(),Y.push(B.x,B.y,B.z),X.push(T+O,C)}if(D>0){let k=(D-1)*R;for(let T=0;T<W;T++){let d=k+T,S=k+T+1,g=D*R+T,b=D*R+T+1;K.push(d,S,g),K.push(S,b,g)}}}this.setIndex(K),this.setAttribute("position",new u0(H,3)),this.setAttribute("normal",new u0(Y,3)),this.setAttribute("uv",new u0(X,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new z7(J.radius,J.height,J.capSegments,J.radialSegments,J.heightSegments)}}class I7 extends MJ{constructor(J=1,Q=32,$=0,W=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:J,segments:Q,thetaStart:$,thetaLength:W},Q=Math.max(3,Q);let Z=[],K=[],H=[],Y=[],X=new f,U=new F0;K.push(0,0,0),H.push(0,0,1),Y.push(0.5,0.5);for(let N=0,E=3;N<=Q;N++,E+=3){let G=$+N/Q*W;X.x=J*Math.cos(G),X.y=J*Math.sin(G),K.push(X.x,X.y,X.z),H.push(0,0,1),U.x=(K[E]/J+1)/2,U.y=(K[E+1]/J+1)/2,Y.push(U.x,U.y)}for(let N=1;N<=Q;N++)Z.push(N,N+1,0);this.setIndex(Z),this.setAttribute("position",new u0(K,3)),this.setAttribute("normal",new u0(H,3)),this.setAttribute("uv",new u0(Y,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new I7(J.radius,J.segments,J.thetaStart,J.thetaLength)}}class K8 extends MJ{constructor(J=1,Q=1,$=1,W=32,Z=1,K=!1,H=0,Y=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:J,radiusBottom:Q,height:$,radialSegments:W,heightSegments:Z,openEnded:K,thetaStart:H,thetaLength:Y};let X=this;W=Math.floor(W),Z=Math.floor(Z);let U=[],N=[],E=[],G=[],q=0,R=[],B=$/2,F=0;if(D(),K===!1){if(J>0)I(!0);if(Q>0)I(!1)}this.setIndex(U),this.setAttribute("position",new u0(N,3)),this.setAttribute("normal",new u0(E,3)),this.setAttribute("uv",new u0(G,2));function D(){let z=new f,V=new f,_=0,C=(Q-J)/$;for(let O=0;O<=Z;O++){let k=[],T=O/Z,d=T*(Q-J)+J;for(let S=0;S<=W;S++){let g=S/W,b=g*Y+H,P=Math.sin(b),x=Math.cos(b);V.x=d*P,V.y=-T*$+B,V.z=d*x,N.push(V.x,V.y,V.z),z.set(P,C,x).normalize(),E.push(z.x,z.y,z.z),G.push(g,1-T),k.push(q++)}R.push(k)}for(let O=0;O<W;O++)for(let k=0;k<Z;k++){let T=R[k][O],d=R[k+1][O],S=R[k+1][O+1],g=R[k][O+1];if(J>0||k!==0)U.push(T,d,g),_+=3;if(Q>0||k!==Z-1)U.push(d,S,g),_+=3}X.addGroup(F,_,0),F+=_}function I(z){let V=q,_=new F0,C=new f,O=0,k=z===!0?J:Q,T=z===!0?1:-1;for(let S=1;S<=W;S++)N.push(0,B*T,0),E.push(0,T,0),G.push(0.5,0.5),q++;let d=q;for(let S=0;S<=W;S++){let b=S/W*Y+H,P=Math.cos(b),x=Math.sin(b);C.x=k*x,C.y=B*T,C.z=k*P,N.push(C.x,C.y,C.z),E.push(0,T,0),_.x=P*0.5+0.5,_.y=x*0.5*T+0.5,G.push(_.x,_.y),q++}for(let S=0;S<W;S++){let g=V+S,b=d+S;if(z===!0)U.push(b,b+1,g);else U.push(b+1,b,g);O+=3}X.addGroup(F,O,z===!0?1:2),F+=O}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new K8(J.radiusTop,J.radiusBottom,J.height,J.radialSegments,J.heightSegments,J.openEnded,J.thetaStart,J.thetaLength)}}class sJ{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){j0("Curve: .getPoint() not implemented.")}getPointAt(J,Q){let $=this.getUtoTmapping(J);return this.getPoint($,Q)}getPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));return Q}getSpacedPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPointAt($/J));return Q}getLength(){let J=this.getLengths();return J[J.length-1]}getLengths(J=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===J+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let Q=[],$,W=this.getPoint(0),Z=0;Q.push(0);for(let K=1;K<=J;K++)$=this.getPoint(K/J),Z+=$.distanceTo(W),Q.push(Z),W=$;return this.cacheArcLengths=Q,Q}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(J,Q=null){let $=this.getLengths(),W=0,Z=$.length,K;if(Q)K=Q;else K=J*$[Z-1];let H=0,Y=Z-1,X;while(H<=Y)if(W=Math.floor(H+(Y-H)/2),X=$[W]-K,X<0)H=W+1;else if(X>0)Y=W-1;else{Y=W;break}if(W=Y,$[W]===K)return W/(Z-1);let U=$[W],E=$[W+1]-U,G=(K-U)/E;return(W+G)/(Z-1)}getTangent(J,Q){let W=J-0.0001,Z=J+0.0001;if(W<0)W=0;if(Z>1)Z=1;let K=this.getPoint(W),H=this.getPoint(Z),Y=Q||(K.isVector2?new F0:new f);return Y.copy(H).sub(K).normalize(),Y}getTangentAt(J,Q){let $=this.getUtoTmapping(J);return this.getTangent($,Q)}computeFrenetFrames(J,Q=!1){let $=new f,W=[],Z=[],K=[],H=new f,Y=new t0;for(let G=0;G<=J;G++){let q=G/J;W[G]=this.getTangentAt(q,new f)}Z[0]=new f,K[0]=new f;let X=Number.MAX_VALUE,U=Math.abs(W[0].x),N=Math.abs(W[0].y),E=Math.abs(W[0].z);if(U<=X)X=U,$.set(1,0,0);if(N<=X)X=N,$.set(0,1,0);if(E<=X)$.set(0,0,1);H.crossVectors(W[0],$).normalize(),Z[0].crossVectors(W[0],H),K[0].crossVectors(W[0],Z[0]);for(let G=1;G<=J;G++){if(Z[G]=Z[G-1].clone(),K[G]=K[G-1].clone(),H.crossVectors(W[G-1],W[G]),H.length()>Number.EPSILON){H.normalize();let q=Math.acos(d0(W[G-1].dot(W[G]),-1,1));Z[G].applyMatrix4(Y.makeRotationAxis(H,q))}K[G].crossVectors(W[G],Z[G])}if(Q===!0){let G=Math.acos(d0(Z[0].dot(Z[J]),-1,1));if(G/=J,W[0].dot(H.crossVectors(Z[0],Z[J]))>0)G=-G;for(let q=1;q<=J;q++)Z[q].applyMatrix4(Y.makeRotationAxis(W[q],G*q)),K[q].crossVectors(W[q],Z[q])}return{tangents:W,normals:Z,binormals:K}}clone(){return new this.constructor().copy(this)}copy(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let J={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return J.arcLengthDivisions=this.arcLengthDivisions,J.type=this.type,J}fromJSON(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}}class A7 extends sJ{constructor(J=0,Q=0,$=1,W=1,Z=0,K=Math.PI*2,H=!1,Y=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=J,this.aY=Q,this.xRadius=$,this.yRadius=W,this.aStartAngle=Z,this.aEndAngle=K,this.aClockwise=H,this.aRotation=Y}getPoint(J,Q=new F0){let $=Q,W=Math.PI*2,Z=this.aEndAngle-this.aStartAngle,K=Math.abs(Z)<Number.EPSILON;while(Z<0)Z+=W;while(Z>W)Z-=W;if(Z<Number.EPSILON)if(K)Z=0;else Z=W;if(this.aClockwise===!0&&!K)if(Z===W)Z=-W;else Z=Z-W;let H=this.aStartAngle+J*Z,Y=this.aX+this.xRadius*Math.cos(H),X=this.aY+this.yRadius*Math.sin(H);if(this.aRotation!==0){let U=Math.cos(this.aRotation),N=Math.sin(this.aRotation),E=Y-this.aX,G=X-this.aY;Y=E*U-G*N+this.aX,X=E*N+G*U+this.aY}return $.set(Y,X)}copy(J){return super.copy(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}toJSON(){let J=super.toJSON();return J.aX=this.aX,J.aY=this.aY,J.xRadius=this.xRadius,J.yRadius=this.yRadius,J.aStartAngle=this.aStartAngle,J.aEndAngle=this.aEndAngle,J.aClockwise=this.aClockwise,J.aRotation=this.aRotation,J}fromJSON(J){return super.fromJSON(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}}class x$ extends A7{constructor(J,Q,$,W,Z,K){super(J,Q,$,$,W,Z,K);this.isArcCurve=!0,this.type="ArcCurve"}}function g$(){let J=0,Q=0,$=0,W=0;function Z(K,H,Y,X){J=K,Q=Y,$=-3*K+3*H-2*Y-X,W=2*K-2*H+Y+X}return{initCatmullRom:function(K,H,Y,X,U){Z(H,Y,U*(Y-K),U*(X-H))},initNonuniformCatmullRom:function(K,H,Y,X,U,N,E){let G=(H-K)/U-(Y-K)/(U+N)+(Y-H)/N,q=(Y-H)/N-(X-H)/(N+E)+(X-Y)/E;G*=N,q*=N,Z(H,Y,G,q)},calc:function(K){let H=K*K,Y=H*K;return J+Q*K+$*H+W*Y}}}var rW=new f,tW=new f,_Q=new g$,PQ=new g$,CQ=new g$;class p$ extends sJ{constructor(J=[],Q=!1,$="centripetal",W=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=J,this.closed=Q,this.curveType=$,this.tension=W}getPoint(J,Q=new f){let $=Q,W=this.points,Z=W.length,K=(Z-(this.closed?0:1))*J,H=Math.floor(K),Y=K-H;if(this.closed)H+=H>0?0:(Math.floor(Math.abs(H)/Z)+1)*Z;else if(Y===0&&H===Z-1)H=Z-2,Y=1;let X,U;if(this.closed||H>0)X=W[(H-1)%Z];else tW.subVectors(W[0],W[1]).add(W[0]),X=tW;let N=W[H%Z],E=W[(H+1)%Z];if(this.closed||H+2<Z)U=W[(H+2)%Z];else rW.subVectors(W[Z-1],W[Z-2]).add(W[Z-1]),U=rW;if(this.curveType==="centripetal"||this.curveType==="chordal"){let G=this.curveType==="chordal"?0.5:0.25,q=Math.pow(X.distanceToSquared(N),G),R=Math.pow(N.distanceToSquared(E),G),B=Math.pow(E.distanceToSquared(U),G);if(R<0.0001)R=1;if(q<0.0001)q=R;if(B<0.0001)B=R;_Q.initNonuniformCatmullRom(X.x,N.x,E.x,U.x,q,R,B),PQ.initNonuniformCatmullRom(X.y,N.y,E.y,U.y,q,R,B),CQ.initNonuniformCatmullRom(X.z,N.z,E.z,U.z,q,R,B)}else if(this.curveType==="catmullrom")_Q.initCatmullRom(X.x,N.x,E.x,U.x,this.tension),PQ.initCatmullRom(X.y,N.y,E.y,U.y,this.tension),CQ.initCatmullRom(X.z,N.z,E.z,U.z,this.tension);return $.set(_Q.calc(Y),PQ.calc(Y),CQ.calc(Y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(W.clone())}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let W=this.points[Q];J.points.push(W.toArray())}return J.closed=this.closed,J.curveType=this.curveType,J.tension=this.tension,J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(new f().fromArray(W))}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}}function eW(J,Q,$,W,Z){let K=(W-Q)*0.5,H=(Z-$)*0.5,Y=J*J,X=J*Y;return(2*$-2*W+K+H)*X+(-3*$+3*W-2*K-H)*Y+K*J+$}function JY(J,Q){let $=1-J;return $*$*Q}function QY(J,Q){return 2*(1-J)*J*Q}function $Y(J,Q){return J*J*Q}function K7(J,Q,$,W){return JY(J,Q)+QY(J,$)+$Y(J,W)}function WY(J,Q){let $=1-J;return $*$*$*Q}function ZY(J,Q){let $=1-J;return 3*$*$*J*Q}function KY(J,Q){return 3*(1-J)*J*J*Q}function HY(J,Q){return J*J*J*Q}function H7(J,Q,$,W,Z){return WY(J,Q)+ZY(J,$)+KY(J,W)+HY(J,Z)}class p6 extends sJ{constructor(J=new F0,Q=new F0,$=new F0,W=new F0){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=J,this.v1=Q,this.v2=$,this.v3=W}getPoint(J,Q=new F0){let $=Q,W=this.v0,Z=this.v1,K=this.v2,H=this.v3;return $.set(H7(J,W.x,Z.x,K.x,H.x),H7(J,W.y,Z.y,K.y,H.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class m$ extends sJ{constructor(J=new f,Q=new f,$=new f,W=new f){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=J,this.v1=Q,this.v2=$,this.v3=W}getPoint(J,Q=new f){let $=Q,W=this.v0,Z=this.v1,K=this.v2,H=this.v3;return $.set(H7(J,W.x,Z.x,K.x,H.x),H7(J,W.y,Z.y,K.y,H.y),H7(J,W.z,Z.z,K.z,H.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class m6 extends sJ{constructor(J=new F0,Q=new F0){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=J,this.v2=Q}getPoint(J,Q=new F0){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new F0){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class l$ extends sJ{constructor(J=new f,Q=new f){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=J,this.v2=Q}getPoint(J,Q=new f){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new f){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class l6 extends sJ{constructor(J=new F0,Q=new F0,$=new F0){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new F0){let $=Q,W=this.v0,Z=this.v1,K=this.v2;return $.set(K7(J,W.x,Z.x,K.x),K7(J,W.y,Z.y,K.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class d$ extends sJ{constructor(J=new f,Q=new f,$=new f){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new f){let $=Q,W=this.v0,Z=this.v1,K=this.v2;return $.set(K7(J,W.x,Z.x,K.x),K7(J,W.y,Z.y,K.y),K7(J,W.z,Z.z,K.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class d6 extends sJ{constructor(J=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=J}getPoint(J,Q=new F0){let $=Q,W=this.points,Z=(W.length-1)*J,K=Math.floor(Z),H=Z-K,Y=W[K===0?K:K-1],X=W[K],U=W[K>W.length-2?W.length-1:K+1],N=W[K>W.length-3?W.length-1:K+2];return $.set(eW(H,Y.x,X.x,U.x,N.x),eW(H,Y.y,X.y,U.y,N.y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(W.clone())}return this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let W=this.points[Q];J.points.push(W.toArray())}return J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(new F0().fromArray(W))}return this}}var JZ=Object.freeze({__proto__:null,ArcCurve:x$,CatmullRomCurve3:p$,CubicBezierCurve:p6,CubicBezierCurve3:m$,EllipseCurve:A7,LineCurve:m6,LineCurve3:l$,QuadraticBezierCurve:l6,QuadraticBezierCurve3:d$,SplineCurve:d6});class u$ extends sJ{constructor(){super();this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(J){this.curves.push(J)}closePath(){let J=this.curves[0].getPoint(0),Q=this.curves[this.curves.length-1].getPoint(1);if(!J.equals(Q)){let $=J.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new JZ[$](Q,J))}return this}getPoint(J,Q){let $=J*this.getLength(),W=this.getCurveLengths(),Z=0;while(Z<W.length){if(W[Z]>=$){let K=W[Z]-$,H=this.curves[Z],Y=H.getLength(),X=Y===0?0:1-K/Y;return H.getPointAt(X,Q)}Z++}return null}getLength(){let J=this.getCurveLengths();return J[J.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let J=[],Q=0;for(let $=0,W=this.curves.length;$<W;$++)Q+=this.curves[$].getLength(),J.push(Q);return this.cacheLengths=J,J}getSpacedPoints(J=40){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));if(this.autoClose)Q.push(Q[0]);return Q}getPoints(J=12){let Q=[],$;for(let W=0,Z=this.curves;W<Z.length;W++){let K=Z[W],H=K.isEllipseCurve?J*2:K.isLineCurve||K.isLineCurve3?1:K.isSplineCurve?J*K.points.length:J,Y=K.getPoints(H);for(let X=0;X<Y.length;X++){let U=Y[X];if($&&$.equals(U))continue;Q.push(U),$=U}}if(this.autoClose&&Q.length>1&&!Q[Q.length-1].equals(Q[0]))Q.push(Q[0]);return Q}copy(J){super.copy(J),this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let W=J.curves[Q];this.curves.push(W.clone())}return this.autoClose=J.autoClose,this.cacheLengths=null,this}toJSON(){let J=super.toJSON();J.autoClose=this.autoClose,J.curves=[];for(let Q=0,$=this.curves.length;Q<$;Q++){let W=this.curves[Q];J.curves.push(W.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.autoClose=J.autoClose,this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let W=J.curves[Q];this.curves.push(new JZ[W.type]().fromJSON(W))}return this.cacheLengths=null,this}}class D6 extends u${constructor(J){super();if(this.type="Path",this.currentPoint=new F0,J)this.setFromPoints(J)}setFromPoints(J){this.moveTo(J[0].x,J[0].y);for(let Q=1,$=J.length;Q<$;Q++)this.lineTo(J[Q].x,J[Q].y);return this}moveTo(J,Q){return this.currentPoint.set(J,Q),this}lineTo(J,Q){let $=new m6(this.currentPoint.clone(),new F0(J,Q));return this.curves.push($),this.currentPoint.set(J,Q),this}quadraticCurveTo(J,Q,$,W){let Z=new l6(this.currentPoint.clone(),new F0(J,Q),new F0($,W));return this.curves.push(Z),this.currentPoint.set($,W),this}bezierCurveTo(J,Q,$,W,Z,K){let H=new p6(this.currentPoint.clone(),new F0(J,Q),new F0($,W),new F0(Z,K));return this.curves.push(H),this.currentPoint.set(Z,K),this}splineThru(J){let Q=[this.currentPoint.clone()].concat(J),$=new d6(Q);return this.curves.push($),this.currentPoint.copy(J[J.length-1]),this}arc(J,Q,$,W,Z,K){let H=this.currentPoint.x,Y=this.currentPoint.y;return this.absarc(J+H,Q+Y,$,W,Z,K),this}absarc(J,Q,$,W,Z,K){return this.absellipse(J,Q,$,$,W,Z,K),this}ellipse(J,Q,$,W,Z,K,H,Y){let X=this.currentPoint.x,U=this.currentPoint.y;return this.absellipse(J+X,Q+U,$,W,Z,K,H,Y),this}absellipse(J,Q,$,W,Z,K,H,Y){let X=new A7(J,Q,$,W,Z,K,H,Y);if(this.curves.length>0){let N=X.getPoint(0);if(!N.equals(this.currentPoint))this.lineTo(N.x,N.y)}this.curves.push(X);let U=X.getPoint(1);return this.currentPoint.copy(U),this}copy(J){return super.copy(J),this.currentPoint.copy(J.currentPoint),this}toJSON(){let J=super.toJSON();return J.currentPoint=this.currentPoint.toArray(),J}fromJSON(J){return super.fromJSON(J),this.currentPoint.fromArray(J.currentPoint),this}}class _7 extends D6{constructor(J){super(J);this.uuid=h9(),this.type="Shape",this.holes=[]}getPointsHoles(J){let Q=[];for(let $=0,W=this.holes.length;$<W;$++)Q[$]=this.holes[$].getPoints(J);return Q}extractPoints(J){return{shape:this.getPoints(J),holes:this.getPointsHoles(J)}}copy(J){super.copy(J),this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let W=J.holes[Q];this.holes.push(W.clone())}return this}toJSON(){let J=super.toJSON();J.uuid=this.uuid,J.holes=[];for(let Q=0,$=this.holes.length;Q<$;Q++){let W=this.holes[Q];J.holes.push(W.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.uuid=J.uuid,this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let W=J.holes[Q];this.holes.push(new D6().fromJSON(W))}return this}}function YY(J,Q,$=2){let W=Q&&Q.length,Z=W?Q[0]*$:J.length,K=FK(J,0,Z,$,!0),H=[];if(!K||K.next===K.prev)return H;let Y,X,U;if(W)K=EY(J,Q,K,$);if(J.length>80*$){Y=J[0],X=J[1];let N=Y,E=X;for(let G=$;G<Z;G+=$){let q=J[G],R=J[G+1];if(q<Y)Y=q;if(R<X)X=R;if(q>N)N=q;if(R>E)E=R}U=Math.max(N-Y,E-X),U=U!==0?32767/U:0}return N7(K,H,$,Y,X,U,0),H}function FK(J,Q,$,W,Z){let K;if(Z===zY(J,Q,$,W)>0)for(let H=Q;H<$;H+=W)K=QZ(H/W|0,J[H],J[H+1],K);else for(let H=$-W;H>=Q;H-=W)K=QZ(H/W|0,J[H],J[H+1],K);if(K&&y8(K,K.next))E7(K),K=K.next;return K}function e9(J,Q){if(!J)return J;if(!Q)Q=J;let $=J,W;do if(W=!1,!$.steiner&&(y8($,$.next)||NJ($.prev,$,$.next)===0)){if(E7($),$=Q=$.prev,$===$.next)break;W=!0}else $=$.next;while(W||$!==Q);return Q}function N7(J,Q,$,W,Z,K,H){if(!J)return;if(!H&&K)RY(J,W,Z,K);let Y=J;while(J.prev!==J.next){let{prev:X,next:U}=J;if(K?UY(J,W,Z,K):XY(J)){Q.push(X.i,J.i,U.i),E7(J),J=U.next,Y=U.next;continue}if(J=U,J===Y){if(!H)N7(e9(J),Q,$,W,Z,K,1);else if(H===1)J=NY(e9(J),Q),N7(J,Q,$,W,Z,K,2);else if(H===2)GY(J,Q,$,W,Z,K);break}}}function XY(J){let Q=J.prev,$=J,W=J.next;if(NJ(Q,$,W)>=0)return!1;let Z=Q.x,K=$.x,H=W.x,Y=Q.y,X=$.y,U=W.y,N=Math.min(Z,K,H),E=Math.min(Y,X,U),G=Math.max(Z,K,H),q=Math.max(Y,X,U),R=W.next;while(R!==Q){if(R.x>=N&&R.x<=G&&R.y>=E&&R.y<=q&&Z7(Z,Y,K,X,H,U,R.x,R.y)&&NJ(R.prev,R,R.next)>=0)return!1;R=R.next}return!0}function UY(J,Q,$,W){let Z=J.prev,K=J,H=J.next;if(NJ(Z,K,H)>=0)return!1;let Y=Z.x,X=K.x,U=H.x,N=Z.y,E=K.y,G=H.y,q=Math.min(Y,X,U),R=Math.min(N,E,G),B=Math.max(Y,X,U),F=Math.max(N,E,G),D=wQ(q,R,Q,$,W),I=wQ(B,F,Q,$,W),z=J.prevZ,V=J.nextZ;while(z&&z.z>=D&&V&&V.z<=I){if(z.x>=q&&z.x<=B&&z.y>=R&&z.y<=F&&z!==Z&&z!==H&&Z7(Y,N,X,E,U,G,z.x,z.y)&&NJ(z.prev,z,z.next)>=0)return!1;if(z=z.prevZ,V.x>=q&&V.x<=B&&V.y>=R&&V.y<=F&&V!==Z&&V!==H&&Z7(Y,N,X,E,U,G,V.x,V.y)&&NJ(V.prev,V,V.next)>=0)return!1;V=V.nextZ}while(z&&z.z>=D){if(z.x>=q&&z.x<=B&&z.y>=R&&z.y<=F&&z!==Z&&z!==H&&Z7(Y,N,X,E,U,G,z.x,z.y)&&NJ(z.prev,z,z.next)>=0)return!1;z=z.prevZ}while(V&&V.z<=I){if(V.x>=q&&V.x<=B&&V.y>=R&&V.y<=F&&V!==Z&&V!==H&&Z7(Y,N,X,E,U,G,V.x,V.y)&&NJ(V.prev,V,V.next)>=0)return!1;V=V.nextZ}return!0}function NY(J,Q){let $=J;do{let W=$.prev,Z=$.next.next;if(!y8(W,Z)&&OK(W,$,$.next,Z)&&G7(W,Z)&&G7(Z,W))Q.push(W.i,$.i,Z.i),E7($),E7($.next),$=J=Z;$=$.next}while($!==J);return e9($)}function GY(J,Q,$,W,Z,K){let H=J;do{let Y=H.next.next;while(Y!==H.prev){if(H.i!==Y.i&&VY(H,Y)){let X=RK(H,Y);H=e9(H,H.next),X=e9(X,X.next),N7(H,Q,$,W,Z,K,0),N7(X,Q,$,W,Z,K,0);return}Y=Y.next}H=H.next}while(H!==J)}function EY(J,Q,$,W){let Z=[];for(let K=0,H=Q.length;K<H;K++){let Y=Q[K]*W,X=K<H-1?Q[K+1]*W:J.length,U=FK(J,Y,X,W,!1);if(U===U.next)U.steiner=!0;Z.push(LY(U))}Z.sort(qY);for(let K=0;K<Z.length;K++)$=FY(Z[K],$);return $}function qY(J,Q){let $=J.x-Q.x;if($===0){if($=J.y-Q.y,$===0){let W=(J.next.y-J.y)/(J.next.x-J.x),Z=(Q.next.y-Q.y)/(Q.next.x-Q.x);$=W-Z}}return $}function FY(J,Q){let $=DY(J,Q);if(!$)return Q;let W=RK($,J);return e9(W,W.next),e9($,$.next)}function DY(J,Q){let $=Q,W=J.x,Z=J.y,K=-1/0,H;if(y8(J,$))return $;do{if(y8(J,$.next))return $.next;else if(Z<=$.y&&Z>=$.next.y&&$.next.y!==$.y){let E=$.x+(Z-$.y)*($.next.x-$.x)/($.next.y-$.y);if(E<=W&&E>K){if(K=E,H=$.x<$.next.x?$:$.next,E===W)return H}}$=$.next}while($!==Q);if(!H)return null;let Y=H,X=H.x,U=H.y,N=1/0;$=H;do{if(W>=$.x&&$.x>=X&&W!==$.x&&DK(Z<U?W:K,Z,X,U,Z<U?K:W,Z,$.x,$.y)){let E=Math.abs(Z-$.y)/(W-$.x);if(G7($,J)&&(E<N||E===N&&($.x>H.x||$.x===H.x&&OY(H,$))))H=$,N=E}$=$.next}while($!==Y);return H}function OY(J,Q){return NJ(J.prev,J,Q.prev)<0&&NJ(Q.next,J,J.next)<0}function RY(J,Q,$,W){let Z=J;do{if(Z.z===0)Z.z=wQ(Z.x,Z.y,Q,$,W);Z.prevZ=Z.prev,Z.nextZ=Z.next,Z=Z.next}while(Z!==J);Z.prevZ.nextZ=null,Z.prevZ=null,MY(Z)}function MY(J){let Q,$=1;do{let W=J,Z;J=null;let K=null;Q=0;while(W){Q++;let H=W,Y=0;for(let U=0;U<$;U++)if(Y++,H=H.nextZ,!H)break;let X=$;while(Y>0||X>0&&H){if(Y!==0&&(X===0||!H||W.z<=H.z))Z=W,W=W.nextZ,Y--;else Z=H,H=H.nextZ,X--;if(K)K.nextZ=Z;else J=Z;Z.prevZ=K,K=Z}W=H}K.nextZ=null,$*=2}while(Q>1);return J}function wQ(J,Q,$,W,Z){return J=(J-$)*Z|0,Q=(Q-W)*Z|0,J=(J|J<<8)&16711935,J=(J|J<<4)&252645135,J=(J|J<<2)&858993459,J=(J|J<<1)&1431655765,Q=(Q|Q<<8)&16711935,Q=(Q|Q<<4)&252645135,Q=(Q|Q<<2)&858993459,Q=(Q|Q<<1)&1431655765,J|Q<<1}function LY(J){let Q=J,$=J;do{if(Q.x<$.x||Q.x===$.x&&Q.y<$.y)$=Q;Q=Q.next}while(Q!==J);return $}function DK(J,Q,$,W,Z,K,H,Y){return(Z-H)*(Q-Y)>=(J-H)*(K-Y)&&(J-H)*(W-Y)>=($-H)*(Q-Y)&&($-H)*(K-Y)>=(Z-H)*(W-Y)}function Z7(J,Q,$,W,Z,K,H,Y){return!(J===H&&Q===Y)&&DK(J,Q,$,W,Z,K,H,Y)}function VY(J,Q){return J.next.i!==Q.i&&J.prev.i!==Q.i&&!kY(J,Q)&&(G7(J,Q)&&G7(Q,J)&&BY(J,Q)&&(NJ(J.prev,J,Q.prev)||NJ(J,Q.prev,Q))||y8(J,Q)&&NJ(J.prev,J,J.next)>0&&NJ(Q.prev,Q,Q.next)>0)}function NJ(J,Q,$){return(Q.y-J.y)*($.x-Q.x)-(Q.x-J.x)*($.y-Q.y)}function y8(J,Q){return J.x===Q.x&&J.y===Q.y}function OK(J,Q,$,W){let Z=U6(NJ(J,Q,$)),K=U6(NJ(J,Q,W)),H=U6(NJ($,W,J)),Y=U6(NJ($,W,Q));if(Z!==K&&H!==Y)return!0;if(Z===0&&X6(J,$,Q))return!0;if(K===0&&X6(J,W,Q))return!0;if(H===0&&X6($,J,W))return!0;if(Y===0&&X6($,Q,W))return!0;return!1}function X6(J,Q,$){return Q.x<=Math.max(J.x,$.x)&&Q.x>=Math.min(J.x,$.x)&&Q.y<=Math.max(J.y,$.y)&&Q.y>=Math.min(J.y,$.y)}function U6(J){return J>0?1:J<0?-1:0}function kY(J,Q){let $=J;do{if($.i!==J.i&&$.next.i!==J.i&&$.i!==Q.i&&$.next.i!==Q.i&&OK($,$.next,J,Q))return!0;$=$.next}while($!==J);return!1}function G7(J,Q){return NJ(J.prev,J,J.next)<0?NJ(J,Q,J.next)>=0&&NJ(J,J.prev,Q)>=0:NJ(J,Q,J.prev)<0||NJ(J,J.next,Q)<0}function BY(J,Q){let $=J,W=!1,Z=(J.x+Q.x)/2,K=(J.y+Q.y)/2;do{if($.y>K!==$.next.y>K&&$.next.y!==$.y&&Z<($.next.x-$.x)*(K-$.y)/($.next.y-$.y)+$.x)W=!W;$=$.next}while($!==J);return W}function RK(J,Q){let $=SQ(J.i,J.x,J.y),W=SQ(Q.i,Q.x,Q.y),Z=J.next,K=Q.prev;return J.next=Q,Q.prev=J,$.next=Z,Z.prev=$,W.next=$,$.prev=W,K.next=W,W.prev=K,W}function QZ(J,Q,$,W){let Z=SQ(J,Q,$);if(!W)Z.prev=Z,Z.next=Z;else Z.next=W.next,Z.prev=W,W.next.prev=Z,W.next=Z;return Z}function E7(J){if(J.next.prev=J.prev,J.prev.next=J.next,J.prevZ)J.prevZ.nextZ=J.nextZ;if(J.nextZ)J.nextZ.prevZ=J.prevZ}function SQ(J,Q,$){return{i:J,x:Q,y:$,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function zY(J,Q,$,W){let Z=0;for(let K=Q,H=$-W;K<$;K+=W)Z+=(J[H]-J[K])*(J[K+1]+J[H+1]),H=K;return Z}class MK{static triangulate(J,Q,$=2){return YY(J,Q,$)}}class j8{static area(J){let Q=J.length,$=0;for(let W=Q-1,Z=0;Z<Q;W=Z++)$+=J[W].x*J[Z].y-J[Z].x*J[W].y;return $*0.5}static isClockWise(J){return j8.area(J)<0}static triangulateShape(J,Q){let $=[],W=[],Z=[];$Z(J),WZ($,J);let K=J.length;Q.forEach($Z);for(let Y=0;Y<Q.length;Y++)W.push(K),K+=Q[Y].length,WZ($,Q[Y]);let H=MK.triangulate($,W);for(let Y=0;Y<H.length;Y+=3)Z.push(H.slice(Y,Y+3));return Z}}function $Z(J){let Q=J.length;if(Q>2&&J[Q-1].equals(J[0]))J.pop()}function WZ(J,Q){for(let $=0;$<Q.length;$++)J.push(Q[$].x),J.push(Q[$].y)}class H8 extends MJ{constructor(J=[new F0(0,-0.5),new F0(0.5,0),new F0(0,0.5)],Q=12,$=0,W=Math.PI*2){super();this.type="LatheGeometry",this.parameters={points:J,segments:Q,phiStart:$,phiLength:W},Q=Math.floor(Q),W=d0(W,0,Math.PI*2);let Z=[],K=[],H=[],Y=[],X=[],U=1/Q,N=new f,E=new F0,G=new f,q=new f,R=new f,B=0,F=0;for(let D=0;D<=J.length-1;D++)switch(D){case 0:B=J[D+1].x-J[D].x,F=J[D+1].y-J[D].y,G.x=F*1,G.y=-B,G.z=F*0,R.copy(G),G.normalize(),Y.push(G.x,G.y,G.z);break;case J.length-1:R.normalize(),Y.push(R.x,R.y,R.z);break;default:B=J[D+1].x-J[D].x,F=J[D+1].y-J[D].y,G.x=F*1,G.y=-B,G.z=F*0,q.copy(G),G.x+=R.x,G.y+=R.y,G.z+=R.z,G.normalize(),Y.push(G.x,G.y,G.z),R.copy(q)}for(let D=0;D<=Q;D++){let I=$+D*U*W,z=Math.sin(I),V=Math.cos(I);for(let _=0;_<=J.length-1;_++){N.x=J[_].x*z,N.y=J[_].y,N.z=J[_].x*V,K.push(N.x,N.y,N.z),E.x=D/Q,E.y=_/(J.length-1),H.push(E.x,E.y);let C=Y[3*_+0]*z,O=Y[3*_+1],k=Y[3*_+0]*V;X.push(C,O,k)}}for(let D=0;D<Q;D++)for(let I=0;I<J.length-1;I++){let z=I+D*J.length,V=z,_=z+J.length,C=z+J.length+1,O=z+1;Z.push(V,_,O),Z.push(C,O,_)}this.setIndex(Z),this.setAttribute("position",new u0(K,3)),this.setAttribute("uv",new u0(H,2)),this.setAttribute("normal",new u0(X,3))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new H8(J.points,J.segments,J.phiStart,J.phiLength)}}class Y8 extends MJ{constructor(J=1,Q=1,$=1,W=1){super();this.type="PlaneGeometry",this.parameters={width:J,height:Q,widthSegments:$,heightSegments:W};let Z=J/2,K=Q/2,H=Math.floor($),Y=Math.floor(W),X=H+1,U=Y+1,N=J/H,E=Q/Y,G=[],q=[],R=[],B=[];for(let F=0;F<U;F++){let D=F*E-K;for(let I=0;I<X;I++){let z=I*N-Z;q.push(z,-D,0),R.push(0,0,1),B.push(I/H),B.push(1-F/Y)}}for(let F=0;F<Y;F++)for(let D=0;D<H;D++){let I=D+X*F,z=D+X*(F+1),V=D+1+X*(F+1),_=D+1+X*F;G.push(I,z,_),G.push(z,V,_)}this.setIndex(G),this.setAttribute("position",new u0(q,3)),this.setAttribute("normal",new u0(R,3)),this.setAttribute("uv",new u0(B,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new Y8(J.width,J.height,J.widthSegments,J.heightSegments)}}class d8 extends MJ{constructor(J=new _7([new F0(0,0.5),new F0(-0.5,-0.5),new F0(0.5,-0.5)]),Q=12){super();this.type="ShapeGeometry",this.parameters={shapes:J,curveSegments:Q};let $=[],W=[],Z=[],K=[],H=0,Y=0;if(Array.isArray(J)===!1)X(J);else for(let U=0;U<J.length;U++)X(J[U]),this.addGroup(H,Y,U),H+=Y,Y=0;this.setIndex($),this.setAttribute("position",new u0(W,3)),this.setAttribute("normal",new u0(Z,3)),this.setAttribute("uv",new u0(K,2));function X(U){let N=W.length/3,E=U.extractPoints(Q),G=E.shape,q=E.holes;if(j8.isClockWise(G)===!1)G=G.reverse();for(let B=0,F=q.length;B<F;B++){let D=q[B];if(j8.isClockWise(D)===!0)q[B]=D.reverse()}let R=j8.triangulateShape(G,q);for(let B=0,F=q.length;B<F;B++){let D=q[B];G=G.concat(D)}for(let B=0,F=G.length;B<F;B++){let D=G[B];W.push(D.x,D.y,0),Z.push(0,0,1),K.push(D.x,D.y)}for(let B=0,F=R.length;B<F;B++){let D=R[B],I=D[0]+N,z=D[1]+N,V=D[2]+N;$.push(I,z,V),Y+=3}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes;return IY(Q,J)}static fromJSON(J,Q){let $=[];for(let W=0,Z=J.shapes.length;W<Z;W++){let K=Q[J.shapes[W]];$.push(K)}return new d8($,J.curveSegments)}}function IY(J,Q){if(Q.shapes=[],Array.isArray(J))for(let $=0,W=J.length;$<W;$++){let Z=J[$];Q.shapes.push(Z.uuid)}else Q.shapes.push(J.uuid);return Q}class p9 extends MJ{constructor(J=1,Q=32,$=16,W=0,Z=Math.PI*2,K=0,H=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:J,widthSegments:Q,heightSegments:$,phiStart:W,phiLength:Z,thetaStart:K,thetaLength:H},Q=Math.max(3,Math.floor(Q)),$=Math.max(2,Math.floor($));let Y=Math.min(K+H,Math.PI),X=0,U=[],N=new f,E=new f,G=[],q=[],R=[],B=[];for(let F=0;F<=$;F++){let D=[],I=F/$,z=K+I*H,V=J*Math.cos(z),_=Math.sqrt(J*J-V*V),C=0;if(F===0&&K===0)C=0.5/Q;else if(F===$&&Y===Math.PI)C=-0.5/Q;for(let O=0;O<=Q;O++){let k=O/Q,T=W+k*Z;N.x=-_*Math.cos(T),N.y=V,N.z=_*Math.sin(T),q.push(N.x,N.y,N.z),E.copy(N).normalize(),R.push(E.x,E.y,E.z),B.push(k+C,1-I),D.push(X++)}U.push(D)}for(let F=0;F<$;F++)for(let D=0;D<Q;D++){let I=U[F][D+1],z=U[F][D],V=U[F+1][D],_=U[F+1][D+1];if(F!==0||K>0)G.push(I,z,_);if(F!==$-1||Y<Math.PI)G.push(z,V,_)}this.setIndex(G),this.setAttribute("position",new u0(q,3)),this.setAttribute("normal",new u0(R,3)),this.setAttribute("uv",new u0(B,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new p9(J.radius,J.widthSegments,J.heightSegments,J.phiStart,J.phiLength,J.thetaStart,J.thetaLength)}}class P7 extends MJ{constructor(J=1,Q=0.4,$=12,W=48,Z=Math.PI*2,K=0,H=Math.PI*2){super();this.type="TorusGeometry",this.parameters={radius:J,tube:Q,radialSegments:$,tubularSegments:W,arc:Z,thetaStart:K,thetaLength:H},$=Math.floor($),W=Math.floor(W);let Y=[],X=[],U=[],N=[],E=new f,G=new f,q=new f;for(let R=0;R<=$;R++){let B=K+R/$*H;for(let F=0;F<=W;F++){let D=F/W*Z;G.x=(J+Q*Math.cos(B))*Math.cos(D),G.y=(J+Q*Math.cos(B))*Math.sin(D),G.z=Q*Math.sin(B),X.push(G.x,G.y,G.z),E.x=J*Math.cos(D),E.y=J*Math.sin(D),q.subVectors(G,E).normalize(),U.push(q.x,q.y,q.z),N.push(F/W),N.push(R/$)}}for(let R=1;R<=$;R++)for(let B=1;B<=W;B++){let F=(W+1)*R+B-1,D=(W+1)*(R-1)+B-1,I=(W+1)*(R-1)+B,z=(W+1)*R+B;Y.push(F,D,z),Y.push(D,I,z)}this.setIndex(Y),this.setAttribute("position",new u0(X,3)),this.setAttribute("normal",new u0(U,3)),this.setAttribute("uv",new u0(N,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new P7(J.radius,J.tube,J.radialSegments,J.tubularSegments,J.arc,J.thetaStart,J.thetaLength)}}function X8(J){let Q={};for(let $ in J){Q[$]={};for(let W in J[$]){let Z=J[$][W];if(ZZ(Z))if(Z.isRenderTargetTexture)j0("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),Q[$][W]=null;else Q[$][W]=Z.clone();else if(Array.isArray(Z))if(ZZ(Z[0])){let K=[];for(let H=0,Y=Z.length;H<Y;H++)K[H]=Z[H].clone();Q[$][W]=K}else Q[$][W]=Z.slice();else Q[$][W]=Z}}return Q}function fJ(J){let Q={};for(let $=0;$<J.length;$++){let W=X8(J[$]);for(let Z in W)Q[Z]=W[Z]}return Q}function ZZ(J){return J&&(J.isColor||J.isMatrix3||J.isMatrix4||J.isVector2||J.isVector3||J.isVector4||J.isTexture||J.isQuaternion)}function AY(J){let Q=[];for(let $=0;$<J.length;$++)Q.push(J[$].clone());return Q}function c$(J){let Q=J.getRenderTarget();if(Q===null)return J.outputColorSpace;if(Q.isXRRenderTarget===!0)return Q.texture.colorSpace;return i0.workingColorSpace}var LK={clone:X8,merge:fJ},_Y=`void main() {
\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,PY=`void main() {
\tgl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class A9 extends I9{constructor(J){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_Y,this.fragmentShader=PY,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,J!==void 0)this.setValues(J)}copy(J){return super.copy(J),this.fragmentShader=J.fragmentShader,this.vertexShader=J.vertexShader,this.uniforms=X8(J.uniforms),this.uniformsGroups=AY(J.uniformsGroups),this.defines=Object.assign({},J.defines),this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.fog=J.fog,this.lights=J.lights,this.clipping=J.clipping,this.extensions=Object.assign({},J.extensions),this.glslVersion=J.glslVersion,this.defaultAttributeValues=Object.assign({},J.defaultAttributeValues),this.index0AttributeName=J.index0AttributeName,this.uniformsNeedUpdate=J.uniformsNeedUpdate,this}toJSON(J){let Q=super.toJSON(J);Q.glslVersion=this.glslVersion,Q.uniforms={};for(let W in this.uniforms){let K=this.uniforms[W].value;if(K&&K.isTexture)Q.uniforms[W]={type:"t",value:K.toJSON(J).uuid};else if(K&&K.isColor)Q.uniforms[W]={type:"c",value:K.getHex()};else if(K&&K.isVector2)Q.uniforms[W]={type:"v2",value:K.toArray()};else if(K&&K.isVector3)Q.uniforms[W]={type:"v3",value:K.toArray()};else if(K&&K.isVector4)Q.uniforms[W]={type:"v4",value:K.toArray()};else if(K&&K.isMatrix3)Q.uniforms[W]={type:"m3",value:K.toArray()};else if(K&&K.isMatrix4)Q.uniforms[W]={type:"m4",value:K.toArray()};else Q.uniforms[W]={value:K}}if(Object.keys(this.defines).length>0)Q.defines=this.defines;Q.vertexShader=this.vertexShader,Q.fragmentShader=this.fragmentShader,Q.lights=this.lights,Q.clipping=this.clipping;let $={};for(let W in this.extensions)if(this.extensions[W]===!0)$[W]=!0;if(Object.keys($).length>0)Q.extensions=$;return Q}fromJSON(J,Q){if(super.fromJSON(J,Q),J.uniforms!==void 0)for(let $ in J.uniforms){let W=J.uniforms[$];switch(this.uniforms[$]={},W.type){case"t":this.uniforms[$].value=Q[W.value]||null;break;case"c":this.uniforms[$].value=new v0().setHex(W.value);break;case"v2":this.uniforms[$].value=new F0().fromArray(W.value);break;case"v3":this.uniforms[$].value=new f().fromArray(W.value);break;case"v4":this.uniforms[$].value=new GJ().fromArray(W.value);break;case"m3":this.uniforms[$].value=new x0().fromArray(W.value);break;case"m4":this.uniforms[$].value=new t0().fromArray(W.value);break;default:this.uniforms[$].value=W.value}}if(J.defines!==void 0)this.defines=J.defines;if(J.vertexShader!==void 0)this.vertexShader=J.vertexShader;if(J.fragmentShader!==void 0)this.fragmentShader=J.fragmentShader;if(J.glslVersion!==void 0)this.glslVersion=J.glslVersion;if(J.extensions!==void 0)for(let $ in J.extensions)this.extensions[$]=J.extensions[$];if(J.lights!==void 0)this.lights=J.lights;if(J.clipping!==void 0)this.clipping=J.clipping;return this}}class n$ extends A9{constructor(J){super(J);this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class m9 extends I9{constructor(J){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new v0(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new v0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new F0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dJ,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.defines={STANDARD:""},this.color.copy(J.color),this.roughness=J.roughness,this.metalness=J.metalness,this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.roughnessMap=J.roughnessMap,this.metalnessMap=J.metalnessMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.envMapIntensity=J.envMapIntensity,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class C7 extends m9{constructor(J){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new F0(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return d0(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(Q){this.ior=(1+0.4*Q)/(1-0.4*Q)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new v0(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new v0(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new v0(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(J)}get anisotropy(){return this._anisotropy}set anisotropy(J){if(this._anisotropy>0!==J>0)this.version++;this._anisotropy=J}get clearcoat(){return this._clearcoat}set clearcoat(J){if(this._clearcoat>0!==J>0)this.version++;this._clearcoat=J}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(J){if(this._diffuseRoughness>0!==J>0)this.version++;this._diffuseRoughness=J}get iridescence(){return this._iridescence}set iridescence(J){if(this._iridescence>0!==J>0)this.version++;this._iridescence=J}get dispersion(){return this._dispersion}set dispersion(J){if(this._dispersion>0!==J>0)this.version++;this._dispersion=J}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(J){if(this._retroreflectivity>0!==J>0)this.version++;this._retroreflectivity=J}get sheen(){return this._sheen}set sheen(J){if(this._sheen>0!==J>0)this.version++;this._sheen=J}get transmission(){return this._transmission}set transmission(J){if(this._transmission>0!==J>0)this.version++;this._transmission=J}get iridescenceThicknessRange(){return r9('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(J){r9('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=J[0],this.iridescenceThicknessMaximum=J[1]}copy(J){return super.copy(J),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=J.anisotropy,this.anisotropyRotation=J.anisotropyRotation,this.anisotropyMap=J.anisotropyMap,this.clearcoat=J.clearcoat,this.clearcoatMap=J.clearcoatMap,this.clearcoatRoughness=J.clearcoatRoughness,this.clearcoatRoughnessMap=J.clearcoatRoughnessMap,this.clearcoatNormalMap=J.clearcoatNormalMap,this.clearcoatNormalScale.copy(J.clearcoatNormalScale),this.diffuseRoughness=J.diffuseRoughness,this.diffuseRoughnessMap=J.diffuseRoughnessMap,this.dispersion=J.dispersion,this.ior=J.ior,this.iridescence=J.iridescence,this.iridescenceMap=J.iridescenceMap,this.iridescenceIOR=J.iridescenceIOR,this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum,this.iridescenceThicknessMap=J.iridescenceThicknessMap,this.retroreflectivity=J.retroreflectivity,this.sheen=J.sheen,this.sheenColor.copy(J.sheenColor),this.sheenColorMap=J.sheenColorMap,this.sheenRoughness=J.sheenRoughness,this.sheenRoughnessMap=J.sheenRoughnessMap,this.transmission=J.transmission,this.transmissionMap=J.transmissionMap,this.thickness=J.thickness,this.thicknessMap=J.thicknessMap,this.attenuationDistance=J.attenuationDistance,this.attenuationColor.copy(J.attenuationColor),this.specularIntensity=J.specularIntensity,this.specularIntensityMap=J.specularIntensityMap,this.specularColor.copy(J.specularColor),this.specularColorMap=J.specularColorMap,this}}class u6 extends I9{constructor(J){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new v0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new v0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new F0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dJ,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.envMapIntensity=J.envMapIntensity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class s$ extends I9{constructor(J){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(J)}copy(J){return super.copy(J),this.depthPacking=J.depthPacking,this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this}}class i$ extends I9{constructor(J){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(J)}copy(J){return super.copy(J),this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this}}function C8(J,Q){if(!J||J.constructor===Q)return J;if(typeof Q.BYTES_PER_ELEMENT==="number")return new Q(J);return Array.prototype.slice.call(J)}function N6(J){return J!==void 0&&J.inTangents!==void 0&&J.outTangents!==void 0}class U8{constructor(J,Q,$,W){this.parameterPositions=J,this._cachedIndex=0,this.resultBuffer=W!==void 0?W:new Q.constructor($),this.sampleValues=Q,this.valueSize=$,this.settings=null,this.DefaultSettings_={}}evaluate(J){let Q=this.parameterPositions,$=this._cachedIndex,W=Q[$],Z=Q[$-1];$:{J:{let K;Q:{W:if(!(J<W)){for(let H=$+2;;){if(W===void 0){if(J<Z)break W;return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}if($===H)break;if(Z=W,W=Q[++$],J<W)break J}K=Q.length;break Q}if(!(J>=Z)){let H=Q[1];if(J<H)$=2,Z=H;for(let Y=$-2;;){if(Z===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if($===Y)break;if(W=Z,Z=Q[--$-1],J>=Z)break J}K=$,$=0;break Q}break $}while($<K){let H=$+K>>>1;if(J<Q[H])K=H;else $=H+1}if(W=Q[$],Z=Q[$-1],Z===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(W===void 0)return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}this._cachedIndex=$,this.intervalChanged_($,Z,W)}return this.interpolate_($,Z,J,W)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(J){let Q=this.resultBuffer,$=this.sampleValues,W=this.valueSize,Z=J*W;for(let K=0;K!==W;++K)Q[K]=$[Z+K];return Q}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}}class o$ extends U8{constructor(J,Q,$,W){super(J,Q,$,W);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(J,Q,$){let W=this.parameterPositions,Z=J-2,K=J+1,H=W[Z],Y=W[K];if(H===void 0)switch(this.getSettings_().endingStart){case 2401:Z=J,H=2*Q-$;break;case 2402:Z=W.length-2,H=Q+W[Z]-W[Z+1];break;default:Z=J,H=$}if(Y===void 0)switch(this.getSettings_().endingEnd){case 2401:K=J,Y=2*$-Q;break;case 2402:K=1,Y=$+W[1]-W[0];break;default:K=J-1,Y=Q}let X=($-Q)*0.5,U=this.valueSize;this._weightPrev=X/(Q-H),this._weightNext=X/(Y-$),this._offsetPrev=Z*U,this._offsetNext=K*U}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=this._offsetPrev,N=this._offsetNext,E=this._weightPrev,G=this._weightNext,q=($-Q)/(W-Q),R=q*q,B=R*q,F=-E*B+2*E*R-E*q,D=(1+E)*B+(-1.5-2*E)*R+(-0.5+E)*q+1,I=(-1-G)*B+(1.5+G)*R+0.5*q,z=G*B-G*R;for(let V=0;V!==H;++V)Z[V]=F*K[U+V]+D*K[X+V]+I*K[Y+V]+z*K[N+V];return Z}}class a$ extends U8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=($-Q)/(W-Q),N=1-U;for(let E=0;E!==H;++E)Z[E]=K[X+E]*N+K[Y+E]*U;return Z}}class r$ extends U8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J){return this.copySampleValue_(J-1)}}class t$ extends U8{interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=this.inTangents,N=this.outTangents;if(!U||!N){let q=($-Q)/(W-Q),R=1-q;for(let B=0;B!==H;++B)Z[B]=K[X+B]*R+K[Y+B]*q;return Z}let E=H*2,G=J-1;for(let q=0;q!==H;++q){let R=K[X+q],B=K[Y+q],F=G*E+q*2,D=N[F],I=N[F+1],z=J*E+q*2,V=U[z],_=U[z+1],C=TY($,Q,D,V,W);Z[q]=VK(C,R,I,_,B)}return Z}}function VK(J,Q,$,W,Z){let K=1-J;return K*K*K*Q+3*K*K*J*$+3*K*J*J*W+J*J*J*Z}function CY(J,Q,$,W,Z){let K=1-J;return 3*K*K*($-Q)+6*K*J*(W-$)+3*J*J*(Z-W)}function TY(J,Q,$,W,Z){let K=(J-Q)/(Z-Q);for(let H=0;H<8;H++){let Y=VK(K,Q,$,W,Z)-J;if(Math.abs(Y)<0.0000000001)break;let X=CY(K,Q,$,W,Z);if(Math.abs(X)<0.0000000001)break;K=Math.max(0,Math.min(1,K-Y/X))}return K}class iJ{constructor(J,Q,$,W){if(J===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(Q===void 0||Q.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+J);this.name=J,this.times=C8(Q,this.TimeBufferType),this.values=C8($,this.ValueBufferType),this.setInterpolation(W||this.DefaultInterpolation)}static toJSON(J){let Q=J.constructor,$;if(Q.toJSON!==this.toJSON)$=Q.toJSON(J);else{$={name:J.name,times:C8(J.times,Array),values:C8(J.values,Array)};let W=J.getInterpolation();if(W!==J.DefaultInterpolation)$.interpolation=W;if(N6(J.settings))$.settings={inTangents:C8(J.settings.inTangents,Array),outTangents:C8(J.settings.outTangents,Array)}}return $.type=J.ValueTypeName,$}InterpolantFactoryMethodDiscrete(J){return new r$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodLinear(J){return new a$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodSmooth(J){return new o$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodBezier(J){let Q=new t$(this.times,this.values,this.getValueSize(),J);if(this.settings)Q.inTangents=this.settings.inTangents,Q.outTangents=this.settings.outTangents;return Q}setInterpolation(J){let Q;switch(J){case 2300:Q=this.InterpolantFactoryMethodDiscrete;break;case 2301:Q=this.InterpolantFactoryMethodLinear;break;case 2302:Q=this.InterpolantFactoryMethodSmooth;break;case 2303:Q=this.InterpolantFactoryMethodBezier;break}if(Q===void 0){let $="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(J!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error($);return j0("KeyframeTrack:",$),this}return this.createInterpolant=Q,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302;case this.InterpolantFactoryMethodBezier:return 2303}}getValueSize(){return this.values.length/this.times.length}shift(J){if(J!==0){let Q=this.times;for(let $=0,W=Q.length;$!==W;++$)Q[$]+=J;if(N6(this.settings))KZ(this.settings.inTangents,J),KZ(this.settings.outTangents,J)}return this}scale(J){if(J!==1){let Q=this.times;for(let $=0,W=Q.length;$!==W;++$)Q[$]*=J;if(N6(this.settings))HZ(this.settings.inTangents,J),HZ(this.settings.outTangents,J)}return this}trim(J,Q){let $=this.times,W=$.length,Z=0,K=W-1;while(Z!==W&&$[Z]<J)++Z;while(K!==-1&&$[K]>Q)--K;if(++K,Z!==0||K!==W){if(Z>=K)K=Math.max(K,1),Z=K-1;let H=this.getValueSize();this.times=$.slice(Z,K),this.values=this.values.slice(Z*H,K*H)}return this}validate(){let J=!0,Q=this.getValueSize();if(Q-Math.floor(Q)!==0)y0("KeyframeTrack: Invalid value size in track.",this),J=!1;let $=this.times,W=this.values,Z=$.length;if(Z===0)y0("KeyframeTrack: Track is empty.",this),J=!1;let K=null;for(let H=0;H!==Z;H++){let Y=$[H];if(typeof Y==="number"&&isNaN(Y)){y0("KeyframeTrack: Time is not a valid number.",this,H,Y),J=!1;break}if(K!==null&&K>Y){y0("KeyframeTrack: Out of order keys.",this,H,Y,K),J=!1;break}K=Y}if(W!==void 0){if(vH(W))for(let H=0,Y=W.length;H!==Y;++H){let X=W[H];if(isNaN(X)){y0("KeyframeTrack: Value is not a valid number.",this,H,X),J=!1;break}}}return J}optimize(){let J=this.times.slice(),Q=this.values.slice(),$=this.getValueSize(),W=this.getInterpolation()===2302,Z=J.length-1,K=1;for(let H=1;H<Z;++H){let Y=!1,X=J[H],U=J[H+1];if(X!==U&&(H!==1||X!==J[0]))if(!W){let N=H*$,E=N-$,G=N+$;for(let q=0;q!==$;++q){let R=Q[N+q];if(R!==Q[E+q]||R!==Q[G+q]){Y=!0;break}}}else Y=!0;if(Y){if(H!==K){J[K]=J[H];let N=H*$,E=K*$;for(let G=0;G!==$;++G)Q[E+G]=Q[N+G]}++K}}if(Z>0){J[K]=J[Z];for(let H=Z*$,Y=K*$,X=0;X!==$;++X)Q[Y+X]=Q[H+X];++K}if(K!==J.length)this.times=J.slice(0,K),this.values=Q.slice(0,K*$);else this.times=J,this.values=Q;return this}clone(){let J=this.times.slice(),Q=this.values.slice(),W=new this.constructor(this.name,J,Q);if(W.createInterpolant=this.createInterpolant,N6(this.settings))W.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()};return W}}function KZ(J,Q){for(let $=0,W=J.length;$!==W;$+=2)J[$]+=Q}function HZ(J,Q){for(let $=0,W=J.length;$!==W;$+=2)J[$]*=Q}iJ.prototype.ValueTypeName="";iJ.prototype.TimeBufferType=Float32Array;iJ.prototype.ValueBufferType=Float32Array;iJ.prototype.DefaultInterpolation=2301;class N8 extends iJ{constructor(J,Q,$){super(J,Q,$)}}N8.prototype.ValueTypeName="bool";N8.prototype.ValueBufferType=Array;N8.prototype.DefaultInterpolation=2300;N8.prototype.InterpolantFactoryMethodLinear=void 0;N8.prototype.InterpolantFactoryMethodSmooth=void 0;class e$ extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}}e$.prototype.ValueTypeName="color";class JW extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}}JW.prototype.ValueTypeName="number";class QW extends U8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=($-Q)/(W-Q),X=J*H;for(let U=X+H;X!==U;X+=4)W9.slerpFlat(Z,0,K,X-H,K,X,Y);return Z}}class c6 extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}InterpolantFactoryMethodLinear(J){return new QW(this.times,this.values,this.getValueSize(),J)}}c6.prototype.ValueTypeName="quaternion";c6.prototype.InterpolantFactoryMethodSmooth=void 0;class G8 extends iJ{constructor(J,Q,$){super(J,Q,$)}}G8.prototype.ValueTypeName="string";G8.prototype.ValueBufferType=Array;G8.prototype.DefaultInterpolation=2300;G8.prototype.InterpolantFactoryMethodLinear=void 0;G8.prototype.InterpolantFactoryMethodSmooth=void 0;class $W extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}}$W.prototype.ValueTypeName="vector";class WW{constructor(J,Q,$){let W=this,Z=!1,K=0,H=0,Y=void 0,X=[];this.onStart=void 0,this.onLoad=J,this.onProgress=Q,this.onError=$,this._abortController=null,this.itemStart=function(U){if(H++,Z===!1){if(W.onStart!==void 0)W.onStart(U,K,H)}Z=!0},this.itemEnd=function(U){if(K++,W.onProgress!==void 0)W.onProgress(U,K,H);if(K===H){if(Z=!1,W.onLoad!==void 0)W.onLoad()}},this.itemError=function(U){if(W.onError!==void 0)W.onError(U)},this.resolveURL=function(U){if(U=U.normalize("NFC"),Y)return Y(U);return U},this.setURLModifier=function(U){return Y=U,this},this.addHandler=function(U,N){return X.push(U,N),this},this.removeHandler=function(U){let N=X.indexOf(U);if(N!==-1)X.splice(N,2);return this},this.getHandler=function(U){for(let N=0,E=X.length;N<E;N+=2){let G=X[N],q=X[N+1];if(G.global)G.lastIndex=0;if(G.test(U))return q}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){if(!this._abortController)this._abortController=new AbortController;return this._abortController}}var kK=new WW;class ZW{constructor(J){if(this.manager=J!==void 0?J:kK,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(J,Q){let $=this;return new Promise(function(W,Z){$.load(J,W,Q,Z)})}parse(){}setCrossOrigin(J){return this.crossOrigin=J,this}setWithCredentials(J){return this.withCredentials=J,this}setPath(J){return this.path=J,this}setResourcePath(J){return this.resourcePath=J,this}setRequestHeader(J){return this.requestHeader=J,this}setPriority(J){return this.priority=J,this}setCache(J){return this.cache=J,this}abort(){return this}}ZW.DEFAULT_MATERIAL_NAME="__DEFAULT";class T7 extends FJ{static registerNode(J){this.prototype._lightNode=J}constructor(J,Q=1){super();this.isLight=!0,this.type="Light",this.color=new v0(J),this.intensity=Q}copy(J,Q){return super.copy(J,Q),this.color.copy(J.color),this.intensity=J.intensity,this}toJSON(J){let Q=super.toJSON(J);return Q.object.color=this.color.getHex(),Q.object.intensity=this.intensity,Q}}class n6 extends T7{constructor(J,Q,$){super(J,$);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(FJ.DEFAULT_UP),this.updateMatrix(),this.groundColor=new v0(Q)}copy(J,Q){return super.copy(J,Q),this.groundColor.copy(J.groundColor),this}toJSON(J){let Q=super.toJSON(J);return Q.object.groundColor=this.groundColor.getHex(),Q}}var TQ=new t0,YZ=new f,XZ=new f;class s6{constructor(J){this.camera=J,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new F0(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new t0,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new t9,this._frameExtents=new F0(1,1),this._viewportCount=1,this._viewports=[new GJ(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(J){let Q=this.camera;YZ.setFromMatrixPosition(J.matrixWorld),Q.position.copy(YZ),XZ.setFromMatrixPosition(J.target.matrixWorld),Q.lookAt(XZ),Q.updateMatrixWorld(),this._updateMatrix(Q,this.matrix,this._frustum)}_updateMatrix(J,Q,$,W){TQ.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),$.setFromProjectionMatrix(TQ,J.coordinateSystem,J.reversedDepth);let Z=this._frameExtents,K=W?W.z/Z.x:1,H=W?W.w/Z.y:1,Y=W?W.x/Z.x:0,X=W?W.y/Z.y:0;if(J.coordinateSystem===2001||J.reversedDepth)Q.set(0.5*K,0,0,0.5*K+Y,0,0.5*H,0,0.5*H+X,0,0,1,0,0,0,0,1);else Q.set(0.5*K,0,0,0.5*K+Y,0,0.5*H,0,0.5*H+X,0,0,0.5,0.5,0,0,0,1);Q.multiply(TQ)}getViewport(J){return this._viewports[J]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(J){return this.camera=J.camera.clone(),this.intensity=J.intensity,this.bias=J.bias,this.radius=J.radius,this.autoUpdate=J.autoUpdate,this.needsUpdate=J.needsUpdate,this.normalBias=J.normalBias,this.blurSamples=J.blurSamples,this.mapSize.copy(J.mapSize),this.mapType=J.mapType,this.biasNode=J.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let J={};return J.intensity=this.intensity,J.bias=this.bias,J.normalBias=this.normalBias,J.radius=this.radius,J.blurSamples=this.blurSamples,J.mapSize=this.mapSize.toArray(),J.mapType=this.mapType,J.camera=this.camera.toJSON(!1).object,delete J.camera.matrix,J}}var G6=new f,E6=new W9,H9=new f;class i6 extends FJ{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new t0,this.projectionMatrix=new t0,this.projectionMatrixInverse=new t0,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(J,Q){return super.copy(J,Q),this.matrixWorldInverse.copy(J.matrixWorldInverse),this.projectionMatrix.copy(J.projectionMatrix),this.projectionMatrixInverse.copy(J.projectionMatrixInverse),this.coordinateSystem=J.coordinateSystem,this}getWorldDirection(J){return super.getWorldDirection(J).negate()}updateMatrixWorld(J){if(super.updateMatrixWorld(J),this.matrixWorld.decompose(G6,E6,H9),H9.x===1&&H9.y===1&&H9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(G6,E6,H9.set(1,1,1)).invert()}updateWorldMatrix(J,Q,$=!1){if(super.updateWorldMatrix(J,Q,$),this.matrixWorld.decompose(G6,E6,H9),H9.x===1&&H9.y===1&&H9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(G6,E6,H9.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}var j9=new f,UZ=new F0,NZ=new F0;class xJ extends i6{constructor(J=50,Q=1,$=0.1,W=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=J,this.zoom=1,this.near=$,this.far=W,this.focus=10,this.aspect=Q,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.fov=J.fov,this.zoom=J.zoom,this.near=J.near,this.far=J.far,this.focus=J.focus,this.aspect=J.aspect,this.view=J.view===null?null:Object.assign({},J.view),this.filmGauge=J.filmGauge,this.filmOffset=J.filmOffset,this}setFocalLength(J){let Q=0.5*this.getFilmHeight()/J;this.fov=q6*2*Math.atan(Q),this.updateProjectionMatrix()}getFocalLength(){let J=Math.tan(ZQ*0.5*this.fov);return 0.5*this.getFilmHeight()/J}getEffectiveFOV(){return q6*2*Math.atan(Math.tan(ZQ*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(J,Q,$){j9.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),Q.set(j9.x,j9.y).multiplyScalar(-J/j9.z),j9.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),$.set(j9.x,j9.y).multiplyScalar(-J/j9.z)}getViewSize(J,Q){return this.getViewBounds(J,UZ,NZ),Q.subVectors(NZ,UZ)}setViewOffset(J,Q,$,W,Z,K){if(this.aspect=J/Q,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=W,this.view.width=Z,this.view.height=K,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=this.near,Q=J*Math.tan(ZQ*0.5*this.fov)/this.zoom,$=2*Q,W=this.aspect*$,Z=-0.5*W,K=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:Y,fullHeight:X}=K;Z+=K.offsetX*W/Y,Q-=K.offsetY*$/X,W*=K.width/Y,$*=K.height/X}let H=this.filmOffset;if(H!==0)Z+=J*H/this.getFilmWidth();this.projectionMatrix.makePerspective(Z,Z+W,Q,Q-$,J,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.fov=this.fov,Q.object.zoom=this.zoom,Q.object.near=this.near,Q.object.far=this.far,Q.object.focus=this.focus,Q.object.aspect=this.aspect,this.view!==null)Q.object.view=Object.assign({},this.view);return Q.object.filmGauge=this.filmGauge,Q.object.filmOffset=this.filmOffset,Q}}class BK extends s6{constructor(){super(new xJ(90,1,0.5,500));this.isPointLightShadow=!0}}class o6 extends T7{constructor(J,Q,$=0,W=2){super(J,Q);this.isPointLight=!0,this.type="PointLight",this.distance=$,this.decay=W,this.shadow=new BK}get power(){return this.intensity*4*Math.PI}set power(J){this.intensity=J/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(J,Q){return super.copy(J,Q),this.distance=J.distance,this.decay=J.decay,this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.distance=this.distance,Q.object.decay=this.decay,Q.object.shadow=this.shadow.toJSON(),Q}}class a6 extends i6{constructor(J=-1,Q=1,$=1,W=-1,Z=0.1,K=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=J,this.right=Q,this.top=$,this.bottom=W,this.near=Z,this.far=K,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.left=J.left,this.right=J.right,this.top=J.top,this.bottom=J.bottom,this.near=J.near,this.far=J.far,this.zoom=J.zoom,this.view=J.view===null?null:Object.assign({},J.view),this}setViewOffset(J,Q,$,W,Z,K){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=W,this.view.width=Z,this.view.height=K,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=(this.right-this.left)/(2*this.zoom),Q=(this.top-this.bottom)/(2*this.zoom),$=(this.right+this.left)/2,W=(this.top+this.bottom)/2,Z=$-J,K=$+J,H=W+Q,Y=W-Q;if(this.view!==null&&this.view.enabled){let X=(this.right-this.left)/this.view.fullWidth/this.zoom,U=(this.top-this.bottom)/this.view.fullHeight/this.zoom;Z+=X*this.view.offsetX,K=Z+X*this.view.width,H-=U*this.view.offsetY,Y=H-U*this.view.height}this.projectionMatrix.makeOrthographic(Z,K,H,Y,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.zoom=this.zoom,Q.object.left=this.left,Q.object.right=this.right,Q.object.top=this.top,Q.object.bottom=this.bottom,Q.object.near=this.near,Q.object.far=this.far,this.view!==null)Q.object.view=Object.assign({},this.view);return Q}}class zK extends s6{constructor(){super(new a6(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class w7 extends T7{constructor(J,Q){super(J,Q);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(FJ.DEFAULT_UP),this.updateMatrix(),this.target=new FJ,this.shadow=new zK}dispose(){super.dispose(),this.shadow.dispose()}copy(J){return super.copy(J),this.target=J.target.clone(),this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.shadow=this.shadow.toJSON(),Q.object.target=this.target.uuid,Q}}var T8=-90,w8=1;class S7 extends FJ{constructor(J,Q,$){super();this.type="CubeCamera",this.renderTarget=$,this.coordinateSystem=null,this.activeMipmapLevel=0;let W=new xJ(T8,w8,J,Q);W.layers=this.layers,this.add(W);let Z=new xJ(T8,w8,J,Q);Z.layers=this.layers,this.add(Z);let K=new xJ(T8,w8,J,Q);K.layers=this.layers,this.add(K);let H=new xJ(T8,w8,J,Q);H.layers=this.layers,this.add(H);let Y=new xJ(T8,w8,J,Q);Y.layers=this.layers,this.add(Y);let X=new xJ(T8,w8,J,Q);X.layers=this.layers,this.add(X)}updateCoordinateSystem(){let J=this.coordinateSystem,Q=this.children.concat(),[$,W,Z,K,H,Y]=Q;for(let X of Q)this.remove(X);if(J===2000)$.up.set(0,1,0),$.lookAt(1,0,0),W.up.set(0,1,0),W.lookAt(-1,0,0),Z.up.set(0,0,-1),Z.lookAt(0,1,0),K.up.set(0,0,1),K.lookAt(0,-1,0),H.up.set(0,1,0),H.lookAt(0,0,1),Y.up.set(0,1,0),Y.lookAt(0,0,-1);else if(J===2001)$.up.set(0,-1,0),$.lookAt(-1,0,0),W.up.set(0,-1,0),W.lookAt(1,0,0),Z.up.set(0,0,1),Z.lookAt(0,1,0),K.up.set(0,0,-1),K.lookAt(0,-1,0),H.up.set(0,-1,0),H.lookAt(0,0,1),Y.up.set(0,-1,0),Y.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+J);for(let X of Q)this.add(X),X.updateMatrixWorld()}update(J,Q){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:$,activeMipmapLevel:W}=this;if(this.coordinateSystem!==J.coordinateSystem)this.coordinateSystem=J.coordinateSystem,this.updateCoordinateSystem();let[Z,K,H,Y,X,U]=this.children,N=J.getRenderTarget(),E=J.getActiveCubeFace(),G=J.getActiveMipmapLevel(),q=J.xr.enabled;J.xr.enabled=!1;let R=$.texture.mipmapsAutoUpdate;$.texture.mipmapsAutoUpdate=!1;let B=!1;if(J.isWebGLRenderer===!0)B=J.state.buffers.depth.getReversed();else B=J.reversedDepthBuffer;if(J.setRenderTarget($,0,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Z),J.setRenderTarget($,1,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,K),J.setRenderTarget($,2,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,H),J.setRenderTarget($,3,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Y),J.setRenderTarget($,4,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,X),$.texture.mipmapsAutoUpdate=R,J.setRenderTarget($,5,W),B&&J.autoClear===!1)J.clearDepth();J.render(Q,U),J.setRenderTarget(N,E,G),J.xr.enabled=q,$.texture.needsPMREMUpdate=!0}}class KW extends xJ{constructor(J=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=J,this.perCameraFrustumCulled=!1}}var HW="\\[\\]\\.:\\/",wY=new RegExp("["+HW+"]","g"),YW="[^"+HW+"]",SY="[^"+HW.replace("\\.","")+"]",jY=/((?:WC+[\/:])*)/.source.replace("WC",YW),vY=/(WCOD+)?/.source.replace("WCOD",SY),yY=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",YW),fY=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",YW),bY=new RegExp("^"+jY+vY+yY+fY+"$"),hY=["material","materials","bones","map"];class IK{constructor(J,Q,$){let W=$||e0.parseTrackName(Q);this._targetGroup=J,this._bindings=J.subscribe_(Q,W)}getValue(J,Q){this.bind();let $=this._targetGroup.nCachedObjects_,W=this._bindings[$];if(W!==void 0)W.getValue(J,Q)}setValue(J,Q){let $=this._bindings;for(let W=this._targetGroup.nCachedObjects_,Z=$.length;W!==Z;++W)$[W].setValue(J,Q)}bind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].bind()}unbind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].unbind()}}class e0{constructor(J,Q,$){this.path=Q,this.parsedPath=$||e0.parseTrackName(Q),this.node=e0.findNode(J,this.parsedPath.nodeName),this.rootNode=J,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(J,Q,$){if(!(J&&J.isAnimationObjectGroup))return new e0(J,Q,$);else return new e0.Composite(J,Q,$)}static sanitizeNodeName(J){return J.replace(/\s/g,"_").replace(wY,"")}static parseTrackName(J){let Q=bY.exec(J);if(Q===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+J);let $={nodeName:Q[2],objectName:Q[3],objectIndex:Q[4],propertyName:Q[5],propertyIndex:Q[6]},W=$.nodeName&&$.nodeName.lastIndexOf(".");if(W!==void 0&&W!==-1){let Z=$.nodeName.substring(W+1);if(hY.indexOf(Z)!==-1)$.nodeName=$.nodeName.substring(0,W),$.objectName=Z}if($.propertyName===null||$.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+J);return $}static findNode(J,Q){if(Q===void 0||Q===""||Q==="."||Q===-1||Q===J.name||Q===J.uuid)return J;if(J.skeleton){let $=J.skeleton.getBoneByName(Q);if($!==void 0)return $}if(J.children){let $=function(Z){for(let K=0;K<Z.length;K++){let H=Z[K];if(H.name===Q||H.uuid===Q)return H;let Y=$(H.children);if(Y)return Y}return null},W=$(J.children);if(W)return W}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(J,Q){J[Q]=this.targetObject[this.propertyName]}_getValue_array(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)J[Q++]=$[W]}_getValue_arrayElement(J,Q){J[Q]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(J,Q){this.resolvedProperty.toArray(J,Q)}_setValue_direct(J,Q){this.targetObject[this.propertyName]=J[Q]}_setValue_direct_setNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++]}_setValue_array_setNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q]}_setValue_arrayElement_setNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(J,Q){this.resolvedProperty.fromArray(J,Q)}_setValue_fromArray_setNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(J,Q){this.bind(),this.getValue(J,Q)}_setValue_unbound(J,Q){this.bind(),this.setValue(J,Q)}bind(){let J=this.node,Q=this.parsedPath,$=Q.objectName,W=Q.propertyName,Z=Q.propertyIndex;if(!J)J=e0.findNode(this.rootNode,Q.nodeName),this.node=J;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!J){j0("PropertyBinding: No target node found for track: "+this.path+".");return}if($){let X=Q.objectIndex;switch($){case"materials":if(!J.material){y0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.materials){y0("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}J=J.material.materials;break;case"bones":if(!J.skeleton){y0("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}J=J.skeleton.bones;for(let U=0;U<J.length;U++)if(J[U].name===X){X=U;break}break;case"map":if("map"in J){J=J.map;break}if(!J.material){y0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.map){y0("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}J=J.material.map;break;default:if(J[$]===void 0){y0("PropertyBinding: Can not bind to objectName of node undefined.",this);return}J=J[$]}if(X!==void 0){if(J[X]===void 0){y0("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,J);return}J=J[X]}}let K=J[W];if(K===void 0){let X=Q.nodeName;y0("PropertyBinding: Trying to update property for track: "+X+"."+W+" but it wasn't found.",J);return}let H=this.Versioning.None;if(this.targetObject=J,J.isMaterial===!0)H=this.Versioning.NeedsUpdate;else if(J.isObject3D===!0)H=this.Versioning.MatrixWorldNeedsUpdate;let Y=this.BindingType.Direct;if(Z!==void 0){if(W==="morphTargetInfluences"){if(!J.geometry){y0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!J.geometry.morphAttributes){y0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(J.morphTargetDictionary[Z]!==void 0)Z=J.morphTargetDictionary[Z]}Y=this.BindingType.ArrayElement,this.resolvedProperty=K,this.propertyIndex=Z}else if(K.fromArray!==void 0&&K.toArray!==void 0)Y=this.BindingType.HasFromToArray,this.resolvedProperty=K;else if(Array.isArray(K))Y=this.BindingType.EntireArray,this.resolvedProperty=K;else this.propertyName=W;this.getValue=this.GetterByBindingType[Y],this.setValue=this.SetterByBindingTypeAndVersioning[Y][H]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}e0.Composite=IK;e0.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};e0.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};e0.prototype.GetterByBindingType=[e0.prototype._getValue_direct,e0.prototype._getValue_array,e0.prototype._getValue_arrayElement,e0.prototype._getValue_toArray];e0.prototype.SetterByBindingTypeAndVersioning=[[e0.prototype._setValue_direct,e0.prototype._setValue_direct_setNeedsUpdate,e0.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[e0.prototype._setValue_array,e0.prototype._setValue_array_setNeedsUpdate,e0.prototype._setValue_array_setMatrixWorldNeedsUpdate],[e0.prototype._setValue_arrayElement,e0.prototype._setValue_arrayElement_setNeedsUpdate,e0.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[e0.prototype._setValue_fromArray,e0.prototype._setValue_fromArray_setNeedsUpdate,e0.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var S5=new Float32Array(1);class AK{static{this.prototype.isMatrix2=!0}constructor(J,Q,$,W){if(this.elements=[1,0,0,1],J!==void 0)this.set(J,Q,$,W)}identity(){return this.set(1,0,0,1),this}fromArray(J,Q=0){for(let $=0;$<4;$++)this.elements[$]=J[$+Q];return this}set(J,Q,$,W){let Z=this.elements;return Z[0]=J,Z[2]=Q,Z[1]=$,Z[3]=W,this}}function XW(J,Q,$,W){let Z=xY(W);switch($){case 1021:return J*Q;case 1028:return J*Q/Z.components*Z.byteLength;case 1029:return J*Q/Z.components*Z.byteLength;case 1030:return J*Q*2/Z.components*Z.byteLength;case 1031:return J*Q*2/Z.components*Z.byteLength;case 1022:return J*Q*3/Z.components*Z.byteLength;case 1023:return J*Q*4/Z.components*Z.byteLength;case 1033:return J*Q*4/Z.components*Z.byteLength;case 33776:case 33777:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 33778:case 33779:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 35841:case 35843:return Math.max(J,16)*Math.max(Q,8)/4;case 35840:case 35842:return Math.max(J,8)*Math.max(Q,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37808:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37809:return Math.floor((J+4)/5)*Math.floor((Q+3)/4)*16;case 37810:return Math.floor((J+4)/5)*Math.floor((Q+4)/5)*16;case 37811:return Math.floor((J+5)/6)*Math.floor((Q+4)/5)*16;case 37812:return Math.floor((J+5)/6)*Math.floor((Q+5)/6)*16;case 37813:return Math.floor((J+7)/8)*Math.floor((Q+4)/5)*16;case 37814:return Math.floor((J+7)/8)*Math.floor((Q+5)/6)*16;case 37815:return Math.floor((J+7)/8)*Math.floor((Q+7)/8)*16;case 37816:return Math.floor((J+9)/10)*Math.floor((Q+4)/5)*16;case 37817:return Math.floor((J+9)/10)*Math.floor((Q+5)/6)*16;case 37818:return Math.floor((J+9)/10)*Math.floor((Q+7)/8)*16;case 37819:return Math.floor((J+9)/10)*Math.floor((Q+9)/10)*16;case 37820:return Math.floor((J+11)/12)*Math.floor((Q+9)/10)*16;case 37821:return Math.floor((J+11)/12)*Math.floor((Q+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(J/4)*Math.ceil(Q/4)*16;case 36283:case 36284:return Math.ceil(J/4)*Math.ceil(Q/4)*8;case 36285:case 36286:return Math.ceil(J/4)*Math.ceil(Q/4)*16}throw new Error(`Unable to determine texture byte length for ${$} format.`)}function xY(J){switch(J){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${J}.`)}if(typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));if(typeof window!=="undefined")if(window.__THREE__)j0("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="187";function sK(){let J=null,Q=!1,$=null,W=null;function Z(K,H){W=J.requestAnimationFrame(Z),$(K,H)}return{start:function(){if(Q===!0)return;if($===null)return;if(J===null)return;W=J.requestAnimationFrame(Z),Q=!0},stop:function(){if(J!==null)J.cancelAnimationFrame(W);Q=!1},setAnimationLoop:function(K){$=K},setContext:function(K){J=K}}}function gY(J){let Q=new WeakMap;function $(Y,X){let{array:U,usage:N}=Y,E=U.byteLength,G=J.createBuffer();J.bindBuffer(X,G),J.bufferData(X,U,N),Y.onUploadCallback();let q;if(U instanceof Float32Array)q=J.FLOAT;else if(typeof Float16Array!=="undefined"&&U instanceof Float16Array)q=J.HALF_FLOAT;else if(U instanceof Uint16Array)if(Y.isFloat16BufferAttribute)q=J.HALF_FLOAT;else q=J.UNSIGNED_SHORT;else if(U instanceof Int16Array)q=J.SHORT;else if(U instanceof Uint32Array)q=J.UNSIGNED_INT;else if(U instanceof Int32Array)q=J.INT;else if(U instanceof Int8Array)q=J.BYTE;else if(U instanceof Uint8Array)q=J.UNSIGNED_BYTE;else if(U instanceof Uint8ClampedArray)q=J.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+U);return{buffer:G,type:q,bytesPerElement:U.BYTES_PER_ELEMENT,version:Y.version,size:E}}function W(Y,X,U){let{array:N,updateRanges:E}=X;if(J.bindBuffer(U,Y),E.length===0)J.bufferSubData(U,0,N);else{E.sort((q,R)=>q.start-R.start);let G=0;for(let q=1;q<E.length;q++){let R=E[G],B=E[q];if(B.start<=R.start+R.count+1)R.count=Math.max(R.count,B.start+B.count-R.start);else++G,E[G]=B}E.length=G+1;for(let q=0,R=E.length;q<R;q++){let B=E[q];J.bufferSubData(U,B.start*N.BYTES_PER_ELEMENT,N,B.start,B.count)}X.clearUpdateRanges()}X.onUploadCallback()}function Z(Y){if(Y.isInterleavedBufferAttribute)Y=Y.data;return Q.get(Y)}function K(Y){if(Y.isInterleavedBufferAttribute)Y=Y.data;let X=Q.get(Y);if(X)J.deleteBuffer(X.buffer),Q.delete(Y)}function H(Y,X){if(Y.isInterleavedBufferAttribute)Y=Y.data;if(Y.isGLBufferAttribute){let N=Q.get(Y);if(!N||N.version<Y.version)Q.set(Y,{buffer:Y.buffer,type:Y.type,bytesPerElement:Y.elementSize,version:Y.version});return}let U=Q.get(Y);if(U===void 0)Q.set(Y,$(Y,X));else if(U.version<Y.version){if(U.size!==Y.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");W(U.buffer,Y,X),U.version=Y.version}}return{get:Z,remove:K,update:H}}var pY=`#ifdef USE_ALPHAHASH
\tif ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mY=`#ifdef USE_ALPHAHASH
\tconst float ALPHA_HASH_SCALE = 0.05;
\tfloat hash2D( vec2 value ) {
\t\treturn fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
\t}
\tfloat hash3D( vec3 value ) {
\t\treturn hash2D( vec2( hash2D( value.xy ), value.z ) );
\t}
\tfloat getAlphaHashThreshold( vec3 position ) {
\t\tfloat maxDeriv = max(
\t\t\tlength( dFdx( position.xyz ) ),
\t\t\tlength( dFdy( position.xyz ) )
\t\t);
\t\tfloat pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
\t\tvec2 pixScales = vec2(
\t\t\texp2( floor( log2( pixScale ) ) ),
\t\t\texp2( ceil( log2( pixScale ) ) )
\t\t);
\t\tvec2 alpha = vec2(
\t\t\thash3D( floor( pixScales.x * position.xyz ) ),
\t\t\thash3D( floor( pixScales.y * position.xyz ) )
\t\t);
\t\tfloat lerpFactor = fract( log2( pixScale ) );
\t\tfloat x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
\t\tfloat a = min( lerpFactor, 1.0 - lerpFactor );
\t\tvec3 cases = vec3(
\t\t\tx * x / ( 2.0 * a * ( 1.0 - a ) ),
\t\t\t( x - 0.5 * a ) / ( 1.0 - a ),
\t\t\t1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
\t\t);
\t\tfloat threshold = ( x < ( 1.0 - a ) )
\t\t\t? ( ( x < a ) ? cases.x : cases.y )
\t\t\t: cases.z;
\t\treturn clamp( threshold , 1.0e-6, 1.0 );
\t}
#endif`,lY=`#ifdef USE_ALPHAMAP
\tdiffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dY=`#ifdef USE_ALPHAMAP
\tuniform sampler2D alphaMap;
#endif`,uY=`#ifdef USE_ALPHATEST
\t#ifdef ALPHA_TO_COVERAGE
\tdiffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
\tif ( diffuseColor.a == 0.0 ) discard;
\t#else
\tif ( diffuseColor.a < alphaTest ) discard;
\t#endif
#endif`,cY=`#ifdef USE_ALPHATEST
\tuniform float alphaTest;
#endif`,nY=`#ifdef USE_AOMAP
\tfloat ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
\treflectedLight.indirectDiffuse *= ambientOcclusion;
\t#if defined( USE_CLEARCOAT ) 
\t\tclearcoatSpecularIndirect *= ambientOcclusion;
\t#endif
\t#if defined( USE_SHEEN ) 
\t\tsheenSpecularIndirect *= ambientOcclusion;
\t#endif
\t#if defined( USE_ENVMAP ) && defined( STANDARD )
\t\tfloat dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
\t\treflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
\t#endif
#endif`,sY=`#ifdef USE_AOMAP
\tuniform sampler2D aoMap;
\tuniform float aoMapIntensity;
#endif`,iY=`#ifdef USE_BATCHING
\t#if ! defined( GL_ANGLE_multi_draw )
\t#define gl_DrawID _gl_DrawID
\tuniform int _gl_DrawID;
\t#endif
\tuniform highp sampler2D batchingTexture;
\tuniform highp usampler2D batchingIdTexture;
\tmat4 getBatchingMatrix( const in float i ) {
\t\tint size = textureSize( batchingTexture, 0 ).x;
\t\tint j = int( i ) * 4;
\t\tint x = j % size;
\t\tint y = j / size;
\t\tvec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
\t\tvec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
\t\tvec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
\t\tvec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
\t\treturn mat4( v1, v2, v3, v4 );
\t}
\tfloat getIndirectIndex( const in int i ) {
\t\tint size = textureSize( batchingIdTexture, 0 ).x;
\t\tint x = i % size;
\t\tint y = i / size;
\t\treturn float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
\t}
#endif
#ifdef USE_BATCHING_COLOR
\tuniform sampler2D batchingColorTexture;
\tvec4 getBatchingColor( const in float i ) {
\t\tint size = textureSize( batchingColorTexture, 0 ).x;
\t\tint j = int( i );
\t\tint x = j % size;
\t\tint y = j / size;
\t\treturn texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
\t}
#endif`,oY=`#ifdef USE_BATCHING
\tmat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,aY=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
\tvPosition = vec3( position );
#endif`,rY=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
\tvec3 objectTangent = vec3( tangent.xyz );
#endif`,tY=`float G_BlinnPhong_Implicit( ) {
\treturn 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
\treturn RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
\tvec3 halfDir = normalize( lightDir + viewDir );
\tfloat dotNH = saturate( dot( normal, halfDir ) );
\tfloat dotVH = saturate( dot( viewDir, halfDir ) );
\tvec3 F = F_Schlick( specularColor, 1.0, dotVH );
\tfloat G = G_BlinnPhong_Implicit( );
\tfloat D = D_BlinnPhong( shininess, dotNH );
\treturn F * ( G * D );
} // validated`,eY=`#ifdef USE_IRIDESCENCE
\tconst mat3 XYZ_TO_REC709 = mat3(
\t\t 3.2404542, -0.9692660,  0.0556434,
\t\t-1.5371385,  1.8760108, -0.2040259,
\t\t-0.4985314,  0.0415560,  1.0572252
\t);
\tvec3 Fresnel0ToIor( vec3 fresnel0 ) {
\t\tvec3 sqrtF0 = sqrt( fresnel0 );
\t\treturn ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
\t}
\tvec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
\t\treturn pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
\t}
\tfloat IorToFresnel0( float transmittedIor, float incidentIor ) {
\t\treturn pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
\t}
\tvec3 evalSensitivity( float OPD, vec3 shift ) {
\t\tfloat phase = 2.0 * PI * OPD * 1.0e-9;
\t\tvec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
\t\tvec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
\t\tvec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
\t\tvec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
\t\txyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
\t\txyz /= 1.0685e-7;
\t\tvec3 rgb = XYZ_TO_REC709 * xyz;
\t\treturn rgb;
\t}
\tvec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
\t\tvec3 I;
\t\tfloat iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
\t\tfloat sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
\t\tfloat cosTheta2Sq = 1.0 - sinTheta2Sq;
\t\tif ( cosTheta2Sq < 0.0 ) {
\t\t\treturn vec3( 1.0 );
\t\t}
\t\tfloat cosTheta2 = sqrt( cosTheta2Sq );
\t\tfloat R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
\t\tfloat R12 = F_Schlick( R0, 1.0, cosTheta1 );
\t\tfloat T121 = 1.0 - R12;
\t\tfloat phi12 = 0.0;
\t\tif ( iridescenceIOR < outsideIOR ) phi12 = PI;
\t\tfloat phi21 = PI - phi12;
\t\tvec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );\t\tvec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
\t\tvec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
\t\tvec3 phi23 = vec3( 0.0 );
\t\tif ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
\t\tif ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
\t\tif ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
\t\tfloat OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
\t\tvec3 phi = vec3( phi21 ) + phi23;
\t\tvec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
\t\tvec3 r123 = sqrt( R123 );
\t\tvec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
\t\tvec3 C0 = R12 + Rs;
\t\tI = C0;
\t\tvec3 Cm = Rs - T121;
\t\tfor ( int m = 1; m <= 2; ++ m ) {
\t\t\tCm *= r123;
\t\t\tvec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
\t\t\tI += Cm * Sm;
\t\t}
\t\treturn max( I, vec3( 0.0 ) );
\t}
#endif`,JX=`#ifdef USE_BUMPMAP
\tuniform sampler2D bumpMap;
\tuniform float bumpScale;
\tvec2 dHdxy_fwd() {
\t\tvec2 dSTdx = dFdx( vBumpMapUv );
\t\tvec2 dSTdy = dFdy( vBumpMapUv );
\t\tfloat Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
\t\tfloat dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
\t\tfloat dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
\t\treturn vec2( dBx, dBy );
\t}
\tvec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
\t\tvec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
\t\tvec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
\t\tvec3 vN = surf_norm;
\t\tvec3 R1 = cross( vSigmaY, vN );
\t\tvec3 R2 = cross( vN, vSigmaX );
\t\tfloat fDet = dot( vSigmaX, R1 ) * faceDirection;
\t\tvec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
\t\treturn normalize( abs( fDet ) * surf_norm - vGrad );
\t}
#endif`,QX=`#if NUM_CLIPPING_PLANES > 0
\tvec4 plane;
\t#ifdef ALPHA_TO_COVERAGE
\t\tfloat distanceToPlane, distanceGradient;
\t\tfloat clipOpacity = 1.0;
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
\t\t\tplane = clippingPlanes[ i ];
\t\t\tdistanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
\t\t\tdistanceGradient = fwidth( distanceToPlane ) / 2.0;
\t\t\tclipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
\t\t\tif ( clipOpacity == 0.0 ) discard;
\t\t}
\t\t#pragma unroll_loop_end
\t\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
\t\t\tfloat unionClipOpacity = 1.0;
\t\t\t#pragma unroll_loop_start
\t\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
\t\t\t\tplane = clippingPlanes[ i ];
\t\t\t\tdistanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
\t\t\t\tdistanceGradient = fwidth( distanceToPlane ) / 2.0;
\t\t\t\tunionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
\t\t\t}
\t\t\t#pragma unroll_loop_end
\t\t\tclipOpacity *= 1.0 - unionClipOpacity;
\t\t#endif
\t\tdiffuseColor.a *= clipOpacity;
\t\tif ( diffuseColor.a == 0.0 ) discard;
\t#else
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
\t\t\tplane = clippingPlanes[ i ];
\t\t\tif ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
\t\t}
\t\t#pragma unroll_loop_end
\t\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
\t\t\tbool clipped = true;
\t\t\t#pragma unroll_loop_start
\t\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
\t\t\t\tplane = clippingPlanes[ i ];
\t\t\t\tclipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
\t\t\t}
\t\t\t#pragma unroll_loop_end
\t\t\tif ( clipped ) discard;
\t\t#endif
\t#endif
#endif`,$X=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
\tuniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,WX=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
#endif`,ZX=`#if NUM_CLIPPING_PLANES > 0
\tvClipPosition = - mvPosition.xyz;
#endif`,KX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tdiffuseColor *= vColor;
#endif`,HX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tvarying vec4 vColor;
#endif`,YX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
\tvarying vec4 vColor;
#endif`,XX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
\tvColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
\tvColor *= color;
#elif defined( USE_COLOR )
\tvColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
\tvColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
\tvColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,UX=`#define PI 3.141592653589793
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
\tconst highp float a = 12.9898, b = 78.233, c = 43758.5453;
\thighp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
\treturn fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
\tfloat precisionSafeLength( vec3 v ) { return length( v ); }
#else
\tfloat precisionSafeLength( vec3 v ) {
\t\tfloat maxComponent = max3( abs( v ) );
\t\treturn length( v / maxComponent ) * maxComponent;
\t}
#endif
struct IncidentLight {
\tvec3 color;
\tvec3 direction;
\tbool visible;
};
struct ReflectedLight {
\tvec3 directDiffuse;
\tvec3 directSpecular;
\tvec3 indirectDiffuse;
\tvec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
\tvarying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
\treturn normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
\treturn normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
\treturn m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
\tfloat u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
\tfloat v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
\treturn vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
\treturn RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
\tfloat fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
\treturn f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
\tfloat fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
\treturn f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,NX=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
\tvec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
\tmat3 bm = mat3( batchingMatrix );
\ttransformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
\ttransformedNormal = bm * transformedNormal;
\t#ifdef USE_TANGENT
\t\ttransformedTangent = bm * transformedTangent;
\t#endif
#endif
#ifdef USE_INSTANCING
\tmat3 im = mat3( instanceMatrix );
\ttransformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
\ttransformedNormal = im * transformedNormal;
\t#ifdef USE_TANGENT
\t\ttransformedTangent = im * transformedTangent;
\t#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
\ttransformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
\ttransformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,GX=`#ifdef USE_DISPLACEMENTMAP
\tuniform sampler2D displacementMap;
\tuniform float displacementScale;
\tuniform float displacementBias;
#endif`,EX=`#ifdef USE_DISPLACEMENTMAP
\ttransformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,qX=`#ifdef USE_EMISSIVEMAP
\tvec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
\t\temissiveColor = sRGBTransferEOTF( emissiveColor );
\t#endif
\ttotalEmissiveRadiance *= emissiveColor.rgb;
#endif`,FX=`#ifdef USE_EMISSIVEMAP
\tuniform sampler2D emissiveMap;
#endif`,DX="gl_FragColor = linearToOutputTexel( gl_FragColor );",OX=`vec4 LinearTransferOETF( in vec4 value ) {
\treturn value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,RX=`#ifdef USE_ENVMAP
\t#ifdef ENV_WORLDPOS
\t\tvec3 cameraToFrag;
\t\tif ( isOrthographic ) {
\t\t\tcameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
\t\t} else {
\t\t\tcameraToFrag = normalize( vWorldPosition - cameraPosition );
\t\t}
\t\tvec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
\t\t#ifdef ENVMAP_MODE_REFLECTION
\t\t\tvec3 reflectVec = reflect( cameraToFrag, worldNormal );
\t\t#else
\t\t\tvec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
\t\t#endif
\t#else
\t\tvec3 reflectVec = vReflect;
\t#endif
\t#ifdef ENVMAP_TYPE_CUBE
\t\tvec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
\t\t#ifdef ENVMAP_BLENDING_MULTIPLY
\t\t\toutgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
\t\t#elif defined( ENVMAP_BLENDING_MIX )
\t\t\toutgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
\t\t#elif defined( ENVMAP_BLENDING_ADD )
\t\t\toutgoingLight += envColor.xyz * specularStrength * reflectivity;
\t\t#endif
\t#endif
#endif`,MX=`#ifdef USE_ENVMAP
\tuniform float envMapIntensity;
\tuniform mat3 envMapRotation;
\tuniform samplerCube envMap;
\t#ifdef ENVMAP_TYPE_PMREM
\t\tfloat roughnessToMip( const in float roughness ) {
\t\t\tfloat r = clamp( roughness, 0.0, 1.0 );
\t\t\treturn ENVMAP_MAX_LOD * r * ( 2.0 - r );
\t\t}
\t#endif
#endif`,LX=`#ifdef USE_ENVMAP
\tuniform float reflectivity;
\t#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
\t\t#define ENV_WORLDPOS
\t#endif
\t#ifdef ENV_WORLDPOS
\t\tvarying vec3 vWorldPosition;
\t\tuniform float refractionRatio;
\t#else
\t\tvarying vec3 vReflect;
\t#endif
#endif`,VX=`#ifdef USE_ENVMAP
\t#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
\t\t#define ENV_WORLDPOS
\t#endif
\t#ifdef ENV_WORLDPOS
\t\t
\t\tvarying vec3 vWorldPosition;
\t#else
\t\tvarying vec3 vReflect;
\t\tuniform float refractionRatio;
\t#endif
#endif`,kX=`#ifdef USE_ENVMAP
\t#ifdef ENV_WORLDPOS
\t\tvWorldPosition = worldPosition.xyz;
\t#else
\t\tvec3 cameraToVertex;
\t\tif ( isOrthographic ) {
\t\t\tcameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
\t\t} else {
\t\t\tcameraToVertex = normalize( worldPosition.xyz - cameraPosition );
\t\t}
\t\tvec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
\t\t#ifdef ENVMAP_MODE_REFLECTION
\t\t\tvReflect = reflect( cameraToVertex, worldNormal );
\t\t#else
\t\t\tvReflect = refract( cameraToVertex, worldNormal, refractionRatio );
\t\t#endif
\t#endif
#endif`,BX=`#ifdef USE_FOG
\tvFogDepth = - mvPosition.z;
#endif`,zX=`#ifdef USE_FOG
\tvarying float vFogDepth;
#endif`,IX=`#ifdef USE_FOG
\t#ifdef FOG_EXP2
\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
\t#else
\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
\t#endif
\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,AX=`#ifdef USE_FOG
\tuniform vec3 fogColor;
\tvarying float vFogDepth;
\t#ifdef FOG_EXP2
\t\tuniform float fogDensity;
\t#else
\t\tuniform float fogNear;
\t\tuniform float fogFar;
\t#endif
#endif`,_X=`#ifdef USE_GRADIENTMAP
\tuniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
\tfloat dotNL = dot( normal, lightDirection );
\tvec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
\t#ifdef USE_GRADIENTMAP
\t\treturn vec3( texture2D( gradientMap, coord ).r );
\t#else
\t\tvec2 fw = fwidth( coord ) * 0.5;
\t\treturn mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
\t#endif
}`,PX=`#ifdef USE_LIGHTMAP
\tuniform sampler2D lightMap;
\tuniform float lightMapIntensity;
#endif`,CX=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,TX=`varying vec3 vViewPosition;
struct LambertMaterial {
\tvec3 diffuseColor;
\tfloat specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );
\tvec3 irradiance = dotNL * directLight.color;
\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct\t\t\t\tRE_Direct_Lambert
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Lambert`,wX=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
\tuniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
\tfloat x = normal.x, y = normal.y, z = normal.z;
\tvec3 result = shCoefficients[ 0 ] * 0.886227;
\tresult += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
\tresult += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
\tresult += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
\tresult += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
\tresult += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
\tresult += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
\tresult += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
\tresult += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
\treturn result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
\tvec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
\tvec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
\treturn irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
\tvec3 irradiance = ambientLightColor;
\treturn irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
\tfloat distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
\tif ( cutoffDistance > 0.0 ) {
\t\tdistanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
\t}
\treturn distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
\treturn smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
\tstruct SunLight {
\t\tvec3 direction;
\t\tvec3 color;
\t};
\tuniform SunLight sunLights[ NUM_SUN_LIGHTS ];
\tvoid getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
\t\tlight.color = sunLight.color;
\t\tlight.direction = sunLight.direction;
\t\tlight.visible = true;
\t}
#endif
#if NUM_DIR_LIGHTS > 0
\tstruct DirectionalLight {
\t\tvec3 direction;
\t\tvec3 color;
\t};
\tuniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
\tvoid getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
\t\tlight.color = directionalLight.color;
\t\tlight.direction = directionalLight.direction;
\t\tlight.visible = true;
\t}
#endif
#if NUM_POINT_LIGHTS > 0
\tstruct PointLight {
\t\tvec3 position;
\t\tvec3 color;
\t\tfloat distance;
\t\tfloat decay;
\t};
\tuniform PointLight pointLights[ NUM_POINT_LIGHTS ];
\tvoid getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
\t\tvec3 lVector = pointLight.position - geometryPosition;
\t\tlight.direction = normalize( lVector );
\t\tfloat lightDistance = length( lVector );
\t\tlight.color = pointLight.color;
\t\tlight.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
\t\tlight.visible = ( light.color != vec3( 0.0 ) );
\t}
#endif
#if NUM_SPOT_LIGHTS > 0
\tstruct SpotLight {
\t\tvec3 position;
\t\tvec3 direction;
\t\tvec3 color;
\t\tfloat distance;
\t\tfloat decay;
\t\tfloat coneCos;
\t\tfloat penumbraCos;
\t};
\tuniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
\tvoid getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
\t\tvec3 lVector = spotLight.position - geometryPosition;
\t\tlight.direction = normalize( lVector );
\t\tfloat angleCos = dot( light.direction, spotLight.direction );
\t\tfloat spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
\t\tif ( spotAttenuation > 0.0 ) {
\t\t\tfloat lightDistance = length( lVector );
\t\t\tlight.color = spotLight.color * spotAttenuation;
\t\t\tlight.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
\t\t\tlight.visible = ( light.color != vec3( 0.0 ) );
\t\t} else {
\t\t\tlight.color = vec3( 0.0 );
\t\t\tlight.visible = false;
\t\t}
\t}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
\tstruct RectAreaLight {
\t\tvec3 color;
\t\tvec3 position;
\t\tvec3 halfWidth;
\t\tvec3 halfHeight;
\t};
\tuniform sampler2D ltc_1;\tuniform sampler2D ltc_2;
\tuniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
\tstruct HemisphereLight {
\t\tvec3 direction;
\t\tvec3 skyColor;
\t\tvec3 groundColor;
\t};
\tuniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
\tvec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
\t\tfloat dotNL = dot( normal, hemiLight.direction );
\t\tfloat hemiDiffuseWeight = 0.5 * dotNL + 0.5;
\t\tvec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
\t\treturn irradiance;
\t}
#endif
#include <lightprobes_pars_fragment>`,SX=`#ifdef USE_ENVMAP
\tvec3 getIBLIrradiance( const in vec3 normal ) {
\t\t#ifdef ENVMAP_TYPE_PMREM
\t\t\tvec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
\t\t\tvec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
\t\t\treturn PI * envMapColor.rgb * envMapIntensity;
\t\t#else
\t\t\treturn vec3( 0.0 );
\t\t#endif
\t}
\tvec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
\t\t#ifdef ENVMAP_TYPE_PMREM
\t\t\tvec3 reflectVec = reflect( - viewDir, normal );
\t\t\treflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
\t\t\treflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
\t\t\tvec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
\t\t\treturn envMapColor.rgb * envMapIntensity;
\t\t#else
\t\t\treturn vec3( 0.0 );
\t\t#endif
\t}
\t#ifdef USE_RETROREFLECTION
\t\tvec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
\t\t\t#ifdef ENVMAP_TYPE_PMREM
\t\t\t\tvec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
\t\t\t\tretroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
\t\t\t\tvec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
\t\t\t\treturn envMapColor.rgb * envMapIntensity;
\t\t\t#else
\t\t\t\treturn vec3( 0.0 );
\t\t\t#endif
\t\t}
\t#endif
\t#ifdef USE_ANISOTROPY
\t\tvec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
\t\t\t#ifdef ENVMAP_TYPE_PMREM
\t\t\t\tvec3 bentNormal = cross( bitangent, viewDir );
\t\t\t\tbentNormal = normalize( cross( bentNormal, bitangent ) );
\t\t\t\tbentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
\t\t\t\treturn getIBLRadiance( viewDir, bentNormal, roughness );
\t\t\t#else
\t\t\t\treturn vec3( 0.0 );
\t\t\t#endif
\t\t}
\t\t#ifdef USE_RETROREFLECTION
\t\t\tvec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
\t\t\t\t#ifdef ENVMAP_TYPE_PMREM
\t\t\t\t\tvec3 bentNormal = cross( bitangent, viewDir );
\t\t\t\t\tbentNormal = normalize( cross( bentNormal, bitangent ) );
\t\t\t\t\tbentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
\t\t\t\t\treturn getIBLRetroRadiance( viewDir, bentNormal, roughness );
\t\t\t\t#else
\t\t\t\t\treturn vec3( 0.0 );
\t\t\t\t#endif
\t\t\t}
\t\t#endif
\t#endif
#endif`,jX=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vX=`varying vec3 vViewPosition;
struct ToonMaterial {
\tvec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
\tvec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct\t\t\t\tRE_Direct_Toon
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Toon`,yX=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,fX=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
\tvec3 diffuseColor;
\tvec3 specularColor;
\tfloat specularShininess;
\tfloat specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );
\tvec3 irradiance = dotNL * directLight.color;
\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
\treflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct\t\t\t\tRE_Direct_BlinnPhong
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_BlinnPhong`,bX=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
\tfloat diffuseRoughnessFactor = diffuseRoughness;
\t#ifdef USE_DIFFUSE_ROUGHNESSMAP
\t\tdiffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
\t#endif
\tmaterial.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
\tmaterial.ior = ior;
\t#ifdef USE_SPECULAR
\t\tfloat specularIntensityFactor = specularIntensity;
\t\tvec3 specularColorFactor = specularColor;
\t\t#ifdef USE_SPECULAR_COLORMAP
\t\t\tspecularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
\t\t#endif
\t\t#ifdef USE_SPECULAR_INTENSITYMAP
\t\t\tspecularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
\t\t#endif
\t\tmaterial.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
\t#else
\t\tfloat specularIntensityFactor = 1.0;
\t\tvec3 specularColorFactor = vec3( 1.0 );
\t\tmaterial.specularF90 = 1.0;
\t#endif
\tmaterial.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
\tmaterial.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
\tmaterial.specularColor = vec3( 0.04 );
\tmaterial.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
\tmaterial.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
\tmaterial.clearcoat = clearcoat;
\tmaterial.clearcoatRoughness = clearcoatRoughness;
\tmaterial.clearcoatF0 = vec3( 0.04 );
\tmaterial.clearcoatF90 = 1.0;
\t#ifdef USE_CLEARCOATMAP
\t\tmaterial.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
\t#endif
\t#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\t\tmaterial.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
\t#endif
\tmaterial.clearcoat = saturate( material.clearcoat );\tmaterial.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
\tmaterial.clearcoatRoughness += geometryRoughness;
\tmaterial.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
\tmaterial.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
\tmaterial.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
\tmaterial.iridescence = iridescence;
\tmaterial.iridescenceIOR = iridescenceIOR;
\t#ifdef USE_IRIDESCENCEMAP
\t\tmaterial.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
\t#endif
\t#ifdef USE_IRIDESCENCE_THICKNESSMAP
\t\tmaterial.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
\t#else
\t\tmaterial.iridescenceThickness = iridescenceThicknessMaximum;
\t#endif
#endif
#ifdef USE_SHEEN
\tmaterial.sheenColor = sheenColor;
\t#ifdef USE_SHEEN_COLORMAP
\t\tmaterial.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
\t#endif
\tmaterial.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
\t#ifdef USE_SHEEN_ROUGHNESSMAP
\t\tmaterial.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
\t#endif
#endif
#ifdef USE_ANISOTROPY
\t#ifdef USE_ANISOTROPYMAP
\t\tmat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
\t\tvec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
\t\tvec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
\t#else
\t\tvec2 anisotropyV = anisotropyVector;
\t#endif
\tmaterial.anisotropy = length( anisotropyV );
\tif( material.anisotropy == 0.0 ) {
\t\tanisotropyV = vec2( 1.0, 0.0 );
\t} else {
\t\tanisotropyV /= material.anisotropy;
\t\tmaterial.anisotropy = saturate( material.anisotropy );
\t}
\tmaterial.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
\tmaterial.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
\tmaterial.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,hX=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
\tvec3 diffuseColor;
\tvec3 diffuseContribution;
\tvec3 specularColor;
\tvec3 specularColorBlended;
\tfloat roughness;
\tfloat metalness;
\tfloat specularF90;
\tfloat dispersion;
\tvec2 dfg;
\tvec3 multiScatteringCompensation;
\t#ifdef USE_DIFFUSE_ROUGHNESS
\t\tfloat diffuseRoughness;
\t#endif
\t#ifdef USE_RETROREFLECTION
\t\tfloat retroreflectivity;
\t#endif
\t#ifdef USE_CLEARCOAT
\t\tfloat clearcoat;
\t\tfloat clearcoatRoughness;
\t\tvec3 clearcoatF0;
\t\tfloat clearcoatF90;
\t#endif
\t#ifdef USE_IRIDESCENCE
\t\tfloat iridescence;
\t\tfloat iridescenceIOR;
\t\tfloat iridescenceThickness;
\t\tvec3 iridescenceFresnel;
\t\tvec3 iridescenceF0Dielectric;
\t\tvec3 iridescenceF0Metallic;
\t#endif
\t#ifdef USE_SHEEN
\t\tvec3 sheenColor;
\t\tfloat sheenRoughness;
\t#endif
\t#ifdef IOR
\t\tfloat ior;
\t#endif
\t#ifdef USE_TRANSMISSION
\t\tfloat transmission;
\t\tfloat transmissionAlpha;
\t\tfloat thickness;
\t\tfloat attenuationDistance;
\t\tvec3 attenuationColor;
\t#endif
\t#ifdef USE_ANISOTROPY
\t\tfloat anisotropy;
\t\tfloat alphaT;
\t\tvec3 anisotropyT;
\t\tvec3 anisotropyB;
\t#endif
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
#ifdef USE_DIFFUSE_ROUGHNESS
\tconst float EON_EPSILON = 1e-7;
\tfloat FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
\t\tfloat muComp = 1.0 - mu;
\t\tfloat gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
\t\treturn A * ( 1.0 + roughness * gOverPi );
\t}
\tvec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
\t\tvec3 rho = saturate( diffuseColor );
\t\tif ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
\t\tfloat dotNL = saturate( dot( normal, lightDir ) );
\t\tfloat dotNV = saturate( dot( normal, viewDir ) );
\t\tfloat s = dot( lightDir, viewDir ) - dotNL * dotNV;
\t\tfloat sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
\t\tfloat A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
\t\tvec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
\t\tfloat averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
\t\tfloat albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
\t\tfloat albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
\t\tvec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
\t\tvec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
\t\t\t* max( EON_EPSILON, 1.0 - albedoV )
\t\t\t* max( EON_EPSILON, 1.0 - albedoL )
\t\t\t/ max( EON_EPSILON, 1.0 - averageAlbedo );
\t\treturn singleScatter + multiScatter;
\t}
\tvec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
\t\tvec3 rho = saturate( diffuseColor );
\t\tif ( roughness <= EON_EPSILON ) return rho;
\t\tfloat A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
\t\tfloat directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
\t\tfloat averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
\t\tvec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
\t\treturn rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
\t}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
\tfloat a2 = pow2( alpha );
\tfloat gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
\tfloat gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
\treturn 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
\tfloat a2 = pow2( alpha );
\tfloat denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
\treturn RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
\tfloat V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
\t\tfloat gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
\t\tfloat gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
\t\treturn 0.5 / max( gv + gl, EPSILON );
\t}
\tfloat D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
\t\tfloat a2 = alphaT * alphaB;
\t\thighp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
\t\thighp float v2 = dot( v, v );
\t\tfloat w2 = a2 / v2;
\t\treturn RECIPROCAL_PI * a2 * pow2 ( w2 );
\t}
#endif
#ifdef USE_CLEARCOAT
\tvec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
\t\tvec3 f0 = material.clearcoatF0;
\t\tfloat f90 = material.clearcoatF90;
\t\tfloat roughness = max( material.clearcoatRoughness, 0.045 );
\t\tfloat alpha = pow2( roughness );
\t\tvec3 halfDir = normalize( lightDir + viewDir );
\t\tfloat dotNL = saturate( dot( normal, lightDir ) );
\t\tfloat dotNV = saturate( dot( normal, viewDir ) );
\t\tfloat dotNH = saturate( dot( normal, halfDir ) );
\t\tfloat dotVH = saturate( dot( viewDir, halfDir ) );
\t\tvec3 F = F_Schlick( f0, f90, dotVH );
\t\tfloat V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
\t\tfloat D = D_GGX( alpha, dotNH );
\t\treturn F * ( V * D );
\t}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
\tvec3 f0 = material.specularColorBlended;
\tfloat f90 = material.specularF90;
\tfloat roughness = max( material.roughness, 0.045 );
\tfloat alpha = pow2( roughness );
\tvec3 halfDir = normalize( lightDir + viewDir );
\tfloat dotNL = saturate( dot( normal, lightDir ) );
\tfloat dotNV = saturate( dot( normal, viewDir ) );
\tfloat dotNH = saturate( dot( normal, halfDir ) );
\tfloat dotVH = saturate( dot( viewDir, halfDir ) );
\tvec3 F = F_Schlick( f0, f90, dotVH );
\t#ifdef USE_IRIDESCENCE
\t\tF = mix( F, material.iridescenceFresnel, material.iridescence );
\t#endif
\t#ifdef USE_ANISOTROPY
\t\tfloat dotTL = dot( material.anisotropyT, lightDir );
\t\tfloat dotTV = dot( material.anisotropyT, viewDir );
\t\tfloat dotTH = dot( material.anisotropyT, halfDir );
\t\tfloat dotBL = dot( material.anisotropyB, lightDir );
\t\tfloat dotBV = dot( material.anisotropyB, viewDir );
\t\tfloat dotBH = dot( material.anisotropyB, halfDir );
\t\tfloat alphaT = max( material.alphaT, alpha );
\t\tfloat V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
\t\tfloat D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
\t#else
\t\tfloat V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
\t\tfloat D = D_GGX( alpha, dotNH );
\t#endif
\treturn F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
\tconst float LUT_SIZE = 64.0;
\tconst float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
\tconst float LUT_BIAS = 0.5 / LUT_SIZE;
\tfloat dotNV = saturate( dot( N, V ) );
\tvec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
\tuv = uv * LUT_SCALE + LUT_BIAS;
\treturn uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
\tfloat l = length( f );
\treturn max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
\tfloat x = dot( v1, v2 );
\tfloat y = abs( x );
\tfloat a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
\tfloat b = 3.4175940 + ( 4.1616724 + y ) * y;
\tfloat v = a / b;
\tfloat theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
\treturn cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
\tvec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
\tvec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
\tvec3 lightNormal = cross( v1, v2 );
\tif( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
\tvec3 T1, T2;
\tT1 = normalize( V - N * dot( V, N ) );
\tT2 = - cross( N, T1 );
\tmat3 mat = mInv * transpose( mat3( T1, T2, N ) );
\tvec3 coords[ 4 ];
\tcoords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
\tcoords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
\tcoords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
\tcoords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
\tcoords[ 0 ] = normalize( coords[ 0 ] );
\tcoords[ 1 ] = normalize( coords[ 1 ] );
\tcoords[ 2 ] = normalize( coords[ 2 ] );
\tcoords[ 3 ] = normalize( coords[ 3 ] );
\tvec3 vectorFormFactor = vec3( 0.0 );
\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
\tfloat result = LTC_ClippedSphereFormFactor( vectorFormFactor );
\treturn vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
\tfloat alpha = pow2( roughness );
\tfloat invAlpha = 1.0 / alpha;
\tfloat cos2h = dotNH * dotNH;
\tfloat sin2h = max( 1.0 - cos2h, 0.0078125 );
\treturn ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
\treturn saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
\tvec3 halfDir = normalize( lightDir + viewDir );
\tfloat dotNL = saturate( dot( normal, lightDir ) );
\tfloat dotNV = saturate( dot( normal, viewDir ) );
\tfloat dotNH = saturate( dot( normal, halfDir ) );
\tfloat D = D_Charlie( sheenRoughness, dotNH );
\tfloat V = V_Neubelt( dotNV, dotNL );
\treturn sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
\tfloat dotNV = saturate( dot( normal, viewDir ) );
\tfloat r2 = roughness * roughness;
\tfloat rInv = 1.0 / ( roughness + 0.1 );
\tfloat a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
\tfloat b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
\tfloat DG = exp( a * dotNV + b );
\treturn saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
\tfloat dotNV = saturate( dot( normal, viewDir ) );
\tvec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
\treturn specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
\t#ifdef USE_IRIDESCENCE
\t\tvec3 Fr = mix( specularColor, iridescenceF0, iridescence );
\t#else
\t\tvec3 Fr = specularColor;
\t#endif
\tvec3 FssEss = Fr * fab.x + specularF90 * fab.y;
\tfloat Ess = fab.x + fab.y;
\tfloat Ems = 1.0 - Ess;
\tvec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;\tvec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
\tsingleScatter += FssEss;
\tmultiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
\tvoid RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
\t\tvec3 normal = geometryNormal;
\t\tvec3 viewDir = geometryViewDir;
\t\tvec3 position = geometryPosition;
\t\tvec3 lightPos = rectAreaLight.position;
\t\tvec3 halfWidth = rectAreaLight.halfWidth;
\t\tvec3 halfHeight = rectAreaLight.halfHeight;
\t\tvec3 lightColor = rectAreaLight.color;
\t\tfloat roughness = material.roughness;
\t\tvec3 rectCoords[ 4 ];
\t\trectCoords[ 0 ] = lightPos + halfWidth - halfHeight;\t\trectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
\t\trectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
\t\trectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
\t\tvec2 uv = LTC_Uv( normal, viewDir, roughness );
\t\tvec4 t1 = texture2D( ltc_1, uv );
\t\tvec4 t2 = texture2D( ltc_2, uv );
\t\tmat3 mInv = mat3(
\t\t\tvec3( t1.x, 0, t1.y ),
\t\t\tvec3(    0, 1,    0 ),
\t\t\tvec3( t1.z, 0, t1.w )
\t\t);
\t\tvec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
\t\treflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
\t\treflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
\t\t#ifdef USE_CLEARCOAT
\t\t\tvec3 Ncc = geometryClearcoatNormal;
\t\t\tvec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
\t\t\tvec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
\t\t\tvec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
\t\t\tmat3 mInvClearcoat = mat3(
\t\t\t\tvec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
\t\t\t\tvec3(             0, 1,             0 ),
\t\t\t\tvec3( t1Clearcoat.z, 0, t1Clearcoat.w )
\t\t\t);
\t\t\tvec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
\t\t\tclearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
\t\t#endif
\t}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );
\tvec3 irradiance = dotNL * directLight.color;
\t#ifdef USE_CLEARCOAT
\t\tfloat dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
\t\tvec3 ccIrradiance = dotNLcc * directLight.color;
\t\tclearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
\t#endif
\t#ifdef USE_SHEEN
 
 \t\tsheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 \t\tfloat sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 \t\tfloat sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 \t\tfloat sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 \t\tirradiance *= sheenEnergyComp;
 
 \t#endif
\tvec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
\t#ifdef USE_RETROREFLECTION
\t\tvec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
\t\tvec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
\t\tspecularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
\t#endif
\treflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
\tvec3 halfDir = normalize( directLight.direction + geometryViewDir );
\tfloat dotVH = saturate( dot( geometryViewDir, halfDir ) );
\tvec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
\t#ifdef USE_RETROREFLECTION
\t\tvec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
\t\tfloat dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
\t\tvec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
\t\tF = mix( F, retroF, saturate( material.retroreflectivity ) );
\t#endif
\t#ifdef USE_DIFFUSE_ROUGHNESS
\t\tvec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
\t#else
\t\tvec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
\t#endif
\treflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
\tvec3 singleScattering = vec3( 0.0 );
\tvec3 multiScattering = vec3( 0.0 );
\t#ifdef USE_IRIDESCENCE
\t\tcomputeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
\t#else
\t\tcomputeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
\t#endif
\t#ifdef USE_DIFFUSE_ROUGHNESS
\t\tfloat dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
\t\tvec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
\t\tvec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
\t#else
\t\tvec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
\t#endif
\t#ifdef USE_SHEEN
\t\tfloat sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
\t\tsheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
\t\tfloat sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
\t\tdiffuse *= sheenEnergyComp;
\t#endif
\treflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
\t#ifdef USE_CLEARCOAT
\t\tclearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
\t#endif
\t#ifdef USE_SHEEN
\t\tsheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 \t#endif
\tvec3 singleScatteringDielectric = vec3( 0.0 );
\tvec3 multiScatteringDielectric = vec3( 0.0 );
\tvec3 singleScatteringMetallic = vec3( 0.0 );
\tvec3 multiScatteringMetallic = vec3( 0.0 );
\t#ifdef USE_IRIDESCENCE
\t\tcomputeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
\t\tcomputeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
\t#else
\t\tcomputeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
\t\tcomputeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
\t#endif
\tvec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
\tvec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
\tvec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
\t#ifdef USE_DIFFUSE_ROUGHNESS
\t\tfloat dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
\t\tvec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
\t#else
\t\tvec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
\t#endif
\tvec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
\tvec3 indirectSpecular = radiance * singleScattering;
\tindirectSpecular += multiScattering * cosineWeightedIrradiance;
\tvec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
\t#ifdef USE_SHEEN
\t\tfloat sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
\t\tfloat sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
\t\tindirectSpecular *= sheenEnergyComp;
\t\tindirectDiffuse *= sheenEnergyComp;
\t#endif
\treflectedLight.indirectSpecular += indirectSpecular;
\treflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct\t\t\t\tRE_Direct_Physical
#define RE_Direct_RectArea\t\tRE_Direct_RectArea_Physical
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Physical
#define RE_IndirectSpecular\t\tRE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
\treturn saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,xX=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
\tgeometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
\tfloat dotNVi = saturate( dot( normal, geometryViewDir ) );
\tif ( material.iridescenceThickness == 0.0 ) {
\t\tmaterial.iridescence = 0.0;
\t} else {
\t\tmaterial.iridescence = saturate( material.iridescence );
\t}
\tif ( material.iridescence > 0.0 ) {
\t\tvec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
\t\tvec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
\t\tmaterial.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
\t\tmaterial.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
\t\tmaterial.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
\t}
#endif
#ifdef STANDARD
\tfloat dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
\tmaterial.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
\t#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
\t\tfloat EssMs = material.dfg.x + material.dfg.y;
\t\tmaterial.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
\t#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
\tPointLight pointLight;
\t#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
\tPointLightShadow pointLightShadow;
\t#endif
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
\t\tpointLight = pointLights[ i ];
\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\t\tpointLightShadow = pointLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t}
\t#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
\tSpotLight spotLight;
\tvec4 spotColor;
\tvec3 spotLightCoord;
\tbool inSpotLightMap;
\t#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
\tSpotLightShadow spotLightShadow;
\t#endif
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
\t\tspotLight = spotLights[ i ];
\t\tgetSpotLightInfo( spotLight, geometryPosition, directLight );
\t\t#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
\t\t#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
\t\t#else
\t\t#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
\t\t#endif
\t\t#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
\t\t\tspotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
\t\t\tinSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
\t\t\tspotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
\t\t\tdirectLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
\t\t#endif
\t\t#undef SPOT_LIGHT_MAP_INDEX
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\tspotLightShadow = spotLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t}
\t#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
\tSunLight sunLight;
\t#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
\tSunLightShadow sunLightShadow;
\t#endif
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
\t\tsunLight = sunLights[ i ];
\t\tgetSunLightInfo( sunLight, directLight );
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
\t\tsunLightShadow = sunLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t}
\t#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
\tDirectionalLight directionalLight;
\t#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
\tDirectionalLightShadow directionalLightShadow;
\t#endif
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
\t\tdirectionalLight = directionalLights[ i ];
\t\tgetDirectionalLightInfo( directionalLight, directLight );
\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
\t\tdirectionalLightShadow = directionalLightShadows[ i ];
\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
\t\t#endif
\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t}
\t#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
\tRectAreaLight rectAreaLight;
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
\t\trectAreaLight = rectAreaLights[ i ];
\t\tRE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
\t}
\t#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
\tvec3 iblIrradiance = vec3( 0.0 );
\tvec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
\t#if defined( USE_LIGHT_PROBES )
\t\tirradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
\t#endif
\t#if ( NUM_HEMI_LIGHTS > 0 )
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
\t\t\tirradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
\t\t}
\t\t#pragma unroll_loop_end
\t#endif
\t#if NUM_LIGHT_PROBE_GRIDS > 0
\t\tvec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
\t\tvec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
\t\tint probeGrid = - 1;
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
\t\t\tif ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
\t\t}
\t\t#pragma unroll_loop_end
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
\t\t\tif ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
\t\t}
\t\t#pragma unroll_loop_end
\t#endif
#endif
#if defined( RE_IndirectSpecular )
\tvec3 radiance = vec3( 0.0 );
\tvec3 clearcoatRadiance = vec3( 0.0 );
#endif`,gX=`#if defined( RE_IndirectDiffuse )
\t#ifdef USE_LIGHTMAP
\t\tvec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
\t\tvec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
\t\tirradiance += lightMapIrradiance;
\t#endif
\t#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
\t\t#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
\t\t\tiblIrradiance += getIBLIrradiance( geometryNormal );
\t\t#endif
\t#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
\t#ifdef USE_ANISOTROPY
\t\tvec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
\t#else
\t\tvec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
\t#endif
\t#ifdef USE_RETROREFLECTION
\t\t#ifdef USE_ANISOTROPY
\t\t\tvec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
\t\t#else
\t\t\tvec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
\t\t#endif
\t\tiblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
\t#endif
\tradiance += iblRadiance;
\t#ifdef USE_CLEARCOAT
\t\tclearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
\t#endif
#endif`,pX=`#if defined( RE_IndirectDiffuse )
\t#if defined( LAMBERT ) || defined( PHONG )
\t\tirradiance += iblIrradiance;
\t#endif
\tRE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mX=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
\tvec3 spacing = ( probesMax - probesMin ) / probesResolution;
\tvec3 samplePos = worldPos + worldNormal * spacing * 0.5;
\tvec3 margin = spacing * 0.01;
\treturn all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
\tvec3 res = probesResolution;
\tvec3 gridRange = probesMax - probesMin;
\tvec3 probeSpacing = gridRange / res;
\tvec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
\tvec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
\tfloat nz          = res.z;
\tfloat paddedSlices = nz + 2.0;
\tfloat atlasDepth  = 7.0 * paddedSlices;
\tfloat uvZBase     = uvw.z * nz + 1.0;
\tvec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
\tvec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
\tvec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
\tvec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
\tvec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
\tvec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
\tvec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
\tvec3 c0 = s0.xyz;
\tvec3 c1 = vec3( s0.w, s1.xy );
\tvec3 c2 = vec3( s1.zw, s2.x );
\tvec3 c3 = s2.yzw;
\tvec3 c4 = s3.xyz;
\tvec3 c5 = vec3( s3.w, s4.xy );
\tvec3 c6 = vec3( s4.zw, s5.x );
\tvec3 c7 = s5.yzw;
\tvec3 c8 = s6.xyz;
\tfloat x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
\tvec3 result = c0 * 0.886227;
\tresult += c1 * 2.0 * 0.511664 * y;
\tresult += c2 * 2.0 * 0.511664 * z;
\tresult += c3 * 2.0 * 0.511664 * x;
\tresult += c4 * 2.0 * 0.429043 * x * y;
\tresult += c5 * 2.0 * 0.429043 * y * z;
\tresult += c6 * ( 0.743125 * z * z - 0.247708 );
\tresult += c7 * 2.0 * 0.429043 * x * z;
\tresult += c8 * 0.429043 * ( x * x - y * y );
\treturn max( result, vec3( 0.0 ) );
}
#endif`,lX=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tgl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,dX=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tuniform float logDepthBufFC;
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,uX=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,cX=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvFragDepth = 1.0 + gl_Position.w;
\tvIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,nX=`#ifdef USE_MAP
\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE
\t\tsampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
\t#endif
\tdiffuseColor *= sampledDiffuseColor;
#endif`,sX=`#ifdef USE_MAP
\tuniform sampler2D map;
#endif`,iX=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
\t#if defined( USE_POINTS_UV )
\t\tvec2 uv = vUv;
\t#else
\t\tvec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
\t#endif
#endif
#ifdef USE_MAP
\tdiffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
\tdiffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,oX=`#if defined( USE_POINTS_UV )
\tvarying vec2 vUv;
#else
\t#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
\t\tuniform mat3 uvTransform;
\t#endif
#endif
#ifdef USE_MAP
\tuniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
\tuniform sampler2D alphaMap;
#endif`,aX=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
\tvec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
\tmetalnessFactor *= texelMetalness.b;
#endif`,rX=`#ifdef USE_METALNESSMAP
\tuniform sampler2D metalnessMap;
#endif`,tX=`#ifdef USE_INSTANCING_MORPH
\tfloat morphTargetInfluences[ MORPHTARGETS_COUNT ];
\tfloat morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tmorphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
\t}
#endif`,eX=`#if defined( USE_MORPHCOLORS )
\t#if defined( USE_COLOR_ALPHA )
\t\tvColor *= morphTargetBaseInfluence;
\t#elif defined( USE_COLOR )
\t\tvColor.rgb *= morphTargetBaseInfluence;
\t#endif
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\t#if defined( USE_COLOR_ALPHA )
\t\t\tif ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
\t\t#elif defined( USE_COLOR )
\t\t\tif ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
\t\t#endif
\t}
#endif`,JU=`#ifdef USE_MORPHNORMALS
\tobjectNormal *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,QU=`#ifdef USE_MORPHTARGETS
\t#ifndef USE_INSTANCING_MORPH
\t\tuniform float morphTargetBaseInfluence;
\t\tuniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
\t#endif
\tuniform sampler2DArray morphTargetsTexture;
\tuniform ivec2 morphTargetsTextureSize;
\tvec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
\t\tint texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
\t\tint y = texelIndex / morphTargetsTextureSize.x;
\t\tint x = texelIndex - y * morphTargetsTextureSize.x;
\t\tivec3 morphUV = ivec3( x, y, morphTargetIndex );
\t\treturn texelFetch( morphTargetsTexture, morphUV, 0 );
\t}
#endif`,$U=`#ifdef USE_MORPHTARGETS
\ttransformed *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,WU=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
\tvec3 fdx = dFdx( vViewPosition );
\tvec3 fdy = dFdy( vViewPosition );
\tvec3 normal = normalize( cross( fdx, fdy ) );
#else
\tvec3 normal = normalize( vNormal );
\t#ifdef DOUBLE_SIDED
\t\tnormal *= faceDirection;
\t#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
\t#ifdef USE_TANGENT
\t\tmat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
\t#else
\t\tmat3 tbn = getTangentFrame( - vViewPosition, normal,
\t\t#if defined( USE_NORMALMAP )
\t\t\tvNormalMapUv
\t\t#elif defined( USE_CLEARCOAT_NORMALMAP )
\t\t\tvClearcoatNormalMapUv
\t\t#else
\t\t\tvUv
\t\t#endif
\t\t);
\t#endif
\t#ifdef DOUBLE_SIDED
\t\ttbn[0] *= faceDirection;
\t\ttbn[1] *= faceDirection;
\t#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\t#ifdef USE_TANGENT
\t\tmat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
\t#else
\t\tmat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
\t#endif
\t#ifdef DOUBLE_SIDED
\t\ttbn2[0] *= faceDirection;
\t\ttbn2[1] *= faceDirection;
\t#endif
#endif
vec3 nonPerturbedNormal = normal;`,ZU=`#ifdef USE_NORMALMAP_OBJECTSPACE
\tnormal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
\t#ifdef FLIP_SIDED
\t\tnormal = - normal;
\t#endif
\t#ifdef DOUBLE_SIDED
\t\tnormal = normal * faceDirection;
\t#endif
\tnormal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
\tvec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
\t#if defined( USE_PACKED_NORMALMAP )
\t\tmapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
\t#endif
\tmapN.xy *= normalScale;
\tnormal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
\tnormal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,KU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,HU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,YU=`#ifndef FLAT_SHADED
\tvNormal = normalize( transformedNormal );
\t#ifdef USE_TANGENT
\t\tvTangent = normalize( transformedTangent );
\t\tvBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
\t\t#ifdef FLIP_SIDED
\t\t\tvBitangent = - vBitangent;
\t\t#endif
\t#endif
#endif`,XU=`#ifdef USE_NORMALMAP
\tuniform sampler2D normalMap;
\tuniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
\tuniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
\tmat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
\t\tvec3 q0 = dFdx( eye_pos.xyz );
\t\tvec3 q1 = dFdy( eye_pos.xyz );
\t\tvec2 st0 = dFdx( uv.st );
\t\tvec2 st1 = dFdy( uv.st );
\t\tvec3 N = surf_norm;
\t\tvec3 q1perp = cross( q1, N );
\t\tvec3 q0perp = cross( N, q0 );
\t\tvec3 T = q1perp * st0.x + q0perp * st1.x;
\t\tvec3 B = q1perp * st0.y + q0perp * st1.y;
\t\tfloat det = max( dot( T, T ), dot( B, B ) );
\t\tfloat scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
\t\treturn mat3( T * scale, B * scale, N );
\t}
#endif`,UU=`#ifdef USE_CLEARCOAT
\tvec3 clearcoatNormal = nonPerturbedNormal;
#endif`,NU=`#ifdef USE_CLEARCOAT_NORMALMAP
\tvec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
\tclearcoatMapN.xy *= clearcoatNormalScale;
\tclearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,GU=`#ifdef USE_CLEARCOATMAP
\tuniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tuniform sampler2D clearcoatNormalMap;
\tuniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tuniform sampler2D clearcoatRoughnessMap;
#endif`,EU=`#ifdef USE_IRIDESCENCEMAP
\tuniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tuniform sampler2D iridescenceThicknessMap;
#endif`,qU=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,FU=`vec3 packNormalToRGB( const in vec3 normal ) {
\treturn normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
\treturn 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
\tif( v <= 0.0 )
\t\treturn vec4( 0., 0., 0., 0. );
\tif( v >= 1.0 )
\t\treturn vec4( 1., 1., 1., 1. );
\tfloat vuf;
\tfloat af = modf( v * PackFactors.a, vuf );
\tfloat bf = modf( vuf * ShiftRight8, vuf );
\tfloat gf = modf( vuf * ShiftRight8, vuf );
\treturn vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
\tif( v <= 0.0 )
\t\treturn vec3( 0., 0., 0. );
\tif( v >= 1.0 )
\t\treturn vec3( 1., 1., 1. );
\tfloat vuf;
\tfloat bf = modf( v * PackFactors.b, vuf );
\tfloat gf = modf( vuf * ShiftRight8, vuf );
\treturn vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
\tif( v <= 0.0 )
\t\treturn vec2( 0., 0. );
\tif( v >= 1.0 )
\t\treturn vec2( 1., 1. );
\tfloat vuf;
\tfloat gf = modf( v * 256., vuf );
\treturn vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
\treturn dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
\treturn dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
\treturn v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
\tvec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
\treturn vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
\treturn vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
\treturn ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t
\t\treturn depth * ( far - near ) - far;
\t#else
\t\treturn depth * ( near - far ) - near;
\t#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
\treturn ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
\t
\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\treturn ( near * far ) / ( ( near - far ) * depth - near );
\t#else
\t\treturn ( near * far ) / ( ( far - near ) * depth - far );
\t#endif
}`,DU=`#ifdef PREMULTIPLIED_ALPHA
\tgl_FragColor.rgb *= gl_FragColor.a;
#endif`,OU=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
\tmvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
\tmvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,RU=`#ifdef DITHERING
\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,MU=`#ifdef DITHERING
\tvec3 dithering( vec3 color ) {
\t\tfloat grid_position = rand( gl_FragCoord.xy );
\t\tvec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
\t\tdither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
\t\treturn color + dither_shift_RGB;
\t}
#endif`,LU=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
\tvec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
\troughnessFactor *= texelRoughness.g;
#endif`,VU=`#ifdef USE_ROUGHNESSMAP
\tuniform sampler2D roughnessMap;
#endif`,kU=`#if NUM_SPOT_LIGHT_COORDS > 0
\tvarying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
\tuniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
\t#if NUM_SUN_LIGHT_SHADOWS > 0
\t\t#define SUN_LIGHT_CASCADES 2
\t\t#if defined( SHADOWMAP_TYPE_PCF )
\t\t\tuniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
\t\t#else
\t\t\tuniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
\t\t#endif
\t\tuniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
\t\tuniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
\t\tvarying vec4 vSunShadowWorldPosition;
\t\tvarying vec3 vSunShadowWorldNormal;
\t\tstruct SunLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t};
\t\tuniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
\t#endif
\t#if NUM_DIR_LIGHT_SHADOWS > 0
\t\t#if defined( SHADOWMAP_TYPE_PCF )
\t\t\tuniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
\t\t#else
\t\t\tuniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
\t\t#endif
\t\tvarying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
\t\tstruct DirectionalLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t};
\t\tuniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
\t#endif
\t#if NUM_SPOT_LIGHT_SHADOWS > 0
\t\t#if defined( SHADOWMAP_TYPE_PCF )
\t\t\tuniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
\t\t#else
\t\t\tuniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
\t\t#endif
\t\tstruct SpotLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t};
\t\tuniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
\t#endif
\t#if NUM_POINT_LIGHT_SHADOWS > 0
\t\t#if defined( SHADOWMAP_TYPE_PCF )
\t\t\tuniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
\t\t#elif defined( SHADOWMAP_TYPE_BASIC )
\t\t\tuniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
\t\t#endif
\t\tvarying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
\t\tstruct PointLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t\tfloat shadowCameraNear;
\t\t\tfloat shadowCameraFar;
\t\t};
\t\tuniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
\t#endif
\t#if defined( SHADOWMAP_TYPE_PCF )
\t\tfloat interleavedGradientNoise( vec2 position ) {
\t\t\treturn fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
\t\t}
\t\tvec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
\t\t\tconst float goldenAngle = 2.399963229728653;
\t\t\tfloat r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
\t\t\tfloat theta = float( sampleIndex ) * goldenAngle + phi;
\t\t\treturn vec2( cos( theta ), sin( theta ) ) * r;
\t\t}
\t#endif
\t#if defined( SHADOWMAP_TYPE_PCF )
\t\tfloat getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
\t\t\tfloat shadow = 1.0;
\t\t\tshadowCoord.xyz /= shadowCoord.w;
\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\tshadowCoord.z -= shadowBias;
\t\t\t#else
\t\t\t\tshadowCoord.z += shadowBias;
\t\t\t#endif
\t\t\tbool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
\t\t\tbool frustumTest = inFrustum && shadowCoord.z <= 1.0;
\t\t\tif ( frustumTest ) {
\t\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;
\t\t\t\tvec2 radius = shadowRadius * texelSize;
\t\t\t\tfloat phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
\t\t\t\tshadow = (
\t\t\t\t\ttexture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
\t\t\t\t\ttexture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
\t\t\t\t\ttexture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
\t\t\t\t\ttexture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
\t\t\t\t\ttexture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
\t\t\t\t) * 0.2;
\t\t\t}
\t\t\treturn mix( 1.0, shadow, shadowIntensity );
\t\t}
\t#elif defined( SHADOWMAP_TYPE_VSM )
\t\tfloat getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
\t\t\tfloat shadow = 1.0;
\t\t\tshadowCoord.xyz /= shadowCoord.w;
\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\tshadowCoord.z -= shadowBias;
\t\t\t#else
\t\t\t\tshadowCoord.z += shadowBias;
\t\t\t#endif
\t\t\tbool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
\t\t\tbool frustumTest = inFrustum && shadowCoord.z <= 1.0;
\t\t\tif ( frustumTest ) {
\t\t\t\tvec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
\t\t\t\tfloat mean = distribution.x;
\t\t\t\tfloat variance = distribution.y * distribution.y;
\t\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\t\tfloat hard_shadow = step( mean, shadowCoord.z );
\t\t\t\t#else
\t\t\t\t\tfloat hard_shadow = step( shadowCoord.z, mean );
\t\t\t\t#endif
\t\t\t\t
\t\t\t\tif ( hard_shadow == 1.0 ) {
\t\t\t\t\tshadow = 1.0;
\t\t\t\t} else {
\t\t\t\t\tvariance = max( variance, 0.0000001 );
\t\t\t\t\tfloat d = shadowCoord.z - mean;
\t\t\t\t\tfloat p_max = variance / ( variance + d * d );
\t\t\t\t\tp_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
\t\t\t\t\tshadow = max( hard_shadow, p_max );
\t\t\t\t}
\t\t\t}
\t\t\treturn mix( 1.0, shadow, shadowIntensity );
\t\t}
\t#else
\t\tfloat getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
\t\t\tfloat shadow = 1.0;
\t\t\tshadowCoord.xyz /= shadowCoord.w;
\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\tshadowCoord.z -= shadowBias;
\t\t\t#else
\t\t\t\tshadowCoord.z += shadowBias;
\t\t\t#endif
\t\t\tbool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
\t\t\tbool frustumTest = inFrustum && shadowCoord.z <= 1.0;
\t\t\tif ( frustumTest ) {
\t\t\t\tfloat depth = texture2D( shadowMap, shadowCoord.xy ).r;
\t\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\t\tshadow = step( depth, shadowCoord.z );
\t\t\t\t#else
\t\t\t\t\tshadow = step( shadowCoord.z, depth );
\t\t\t\t#endif
\t\t\t}
\t\t\treturn mix( 1.0, shadow, shadowIntensity );
\t\t}
\t#endif
\t#if NUM_SUN_LIGHT_SHADOWS > 0
\t\tfloat getSunShadow(
\t\t\t#if defined( SHADOWMAP_TYPE_PCF )
\t\t\t\tsampler2DShadow shadowMap,
\t\t\t#else
\t\t\t\tsampler2D shadowMap,
\t\t\t#endif
\t\t\tSunLightShadow sunLightShadow,
\t\t\tint shadowIndex
\t\t) {
\t\t\tvec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
\t\t\tfloat viewDepth = vSunShadowWorldPosition.w;
\t\t\tint cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
\t\t\tfloat shadow = 1.0;
\t\t\tfor ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
\t\t\t\tvec4 cascade = sunShadowCascade[ cascadeOffset + i ];
\t\t\t\tif ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
\t\t\t\t\tfloat cascadeShadow = getShadow(
\t\t\t\t\t\tshadowMap,
\t\t\t\t\t\tsunLightShadow.shadowMapSize,
\t\t\t\t\t\tsunLightShadow.shadowIntensity,
\t\t\t\t\t\tsunLightShadow.shadowBias,
\t\t\t\t\t\tsunLightShadow.shadowRadius,
\t\t\t\t\t\tsunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
\t\t\t\t\t);
\t\t\t\t\tshadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
\t\t\t\t}
\t\t\t}
\t\t\treturn shadow;
\t\t}
\t#endif
\t#if NUM_POINT_LIGHT_SHADOWS > 0
\t#if defined( SHADOWMAP_TYPE_PCF )
\tfloat getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
\t\tfloat shadow = 1.0;
\t\tvec3 lightToPosition = shadowCoord.xyz;
\t\tvec3 bd3D = normalize( lightToPosition );
\t\tvec3 absVec = abs( lightToPosition );
\t\tfloat viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
\t\tif ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
\t\t\tfloat lightDistance = length( lightToPosition );
\t\t\tfloat depthRange = shadowCameraFar - shadowCameraNear;
\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\tfloat depthA = - shadowCameraNear / depthRange - shadowBias;
\t\t\t\tfloat depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
\t\t\t#else
\t\t\t\tfloat depthA = shadowCameraFar / depthRange + shadowBias;
\t\t\t\tfloat depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
\t\t\t#endif
\t\t\tfloat texelSize = shadowRadius / shadowMapSize.x;
\t\t\tvec3 absDir = abs( bd3D );
\t\t\tvec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
\t\t\ttangent = normalize( cross( bd3D, tangent ) );
\t\t\tvec3 bitangent = cross( bd3D, tangent );
\t\t\tfloat phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
\t\t\tshadow = 0.0;
\t\t\tfor ( int i = 0; i < 5; i ++ ) {
\t\t\t\tvec2 offset = vogelDiskSample( i, 5, phi );
\t\t\t\tvec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
\t\t\t\tvec3 absDirection = abs( direction );
\t\t\t\tfloat dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
\t\t\t\tshadow += texture( shadowMap, vec4( direction, dp ) );
\t\t\t}
\t\t\tshadow *= 0.2;
\t\t}
\t\treturn mix( 1.0, shadow, shadowIntensity );
\t}
\t#elif defined( SHADOWMAP_TYPE_BASIC )
\tfloat getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
\t\tfloat shadow = 1.0;
\t\tvec3 lightToPosition = shadowCoord.xyz;
\t\tvec3 absVec = abs( lightToPosition );
\t\tfloat viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
\t\tif ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
\t\t\tfloat dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
\t\t\tdp += shadowBias;
\t\t\tvec3 bd3D = normalize( lightToPosition );
\t\t\tfloat depth = textureCube( shadowMap, bd3D ).r;
\t\t\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\t\t\tdepth = 1.0 - depth;
\t\t\t#endif
\t\t\tshadow = step( dp, depth );
\t\t}
\t\treturn mix( 1.0, shadow, shadowIntensity );
\t}
\t#endif
\t#endif
#endif`,BU=`#if NUM_SPOT_LIGHT_COORDS > 0
\tuniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
\tvarying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
\t#if NUM_SUN_LIGHT_SHADOWS > 0
\t\tvarying vec4 vSunShadowWorldPosition;
\t\tvarying vec3 vSunShadowWorldNormal;
\t#endif
\t#if NUM_DIR_LIGHT_SHADOWS > 0
\t\tuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
\t\tvarying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
\t\tstruct DirectionalLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t};
\t\tuniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
\t#endif
\t#if NUM_SPOT_LIGHT_SHADOWS > 0
\t\tstruct SpotLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t};
\t\tuniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
\t#endif
\t#if NUM_POINT_LIGHT_SHADOWS > 0
\t\tuniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
\t\tvarying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
\t\tstruct PointLightShadow {
\t\t\tfloat shadowIntensity;
\t\t\tfloat shadowBias;
\t\t\tfloat shadowNormalBias;
\t\t\tfloat shadowRadius;
\t\t\tvec2 shadowMapSize;
\t\t\tfloat shadowCameraNear;
\t\t\tfloat shadowCameraFar;
\t\t};
\t\tuniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
\t#endif
#endif`,zU=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
\t#ifdef HAS_NORMAL
\t\tvec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
\t#else
\t\tvec3 shadowWorldNormal = vec3( 0.0 );
\t#endif
\tvec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
\t#if NUM_SUN_LIGHT_SHADOWS > 0
\t\tvSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
\t\tvSunShadowWorldNormal = shadowWorldNormal;
\t#endif
\t#if NUM_DIR_LIGHT_SHADOWS > 0
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
\t\t\tshadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
\t\t\tvDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
\t\t}
\t\t#pragma unroll_loop_end
\t#endif
\t#if NUM_POINT_LIGHT_SHADOWS > 0
\t\t#pragma unroll_loop_start
\t\tfor ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
\t\t\tshadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
\t\t\tvPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
\t\t}
\t\t#pragma unroll_loop_end
\t#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
\t\tshadowWorldPosition = worldPosition;
\t\t#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
\t\t\tshadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
\t\t#endif
\t\tvSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
\t}
\t#pragma unroll_loop_end
#endif`,IU=`float getShadowMask() {
\tfloat shadow = 1.0;
\t#ifdef USE_SHADOWMAP
\t#if NUM_SUN_LIGHT_SHADOWS > 0
\tSunLightShadow sunLight;
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
\t\tsunLight = sunLightShadows[ i ];
\t\tshadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
\t}
\t#pragma unroll_loop_end
\t#endif
\t#if NUM_DIR_LIGHT_SHADOWS > 0
\tDirectionalLightShadow directionalLight;
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
\t\tdirectionalLight = directionalLightShadows[ i ];
\t\tshadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
\t}
\t#pragma unroll_loop_end
\t#endif
\t#if NUM_SPOT_LIGHT_SHADOWS > 0
\tSpotLightShadow spotLight;
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
\t\tspotLight = spotLightShadows[ i ];
\t\tshadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
\t}
\t#pragma unroll_loop_end
\t#endif
\t#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
\tPointLightShadow pointLight;
\t#pragma unroll_loop_start
\tfor ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
\t\tpointLight = pointLightShadows[ i ];
\t\tshadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
\t}
\t#pragma unroll_loop_end
\t#endif
\t#endif
\treturn shadow;
}`,AU=`#ifdef USE_SKINNING
\tmat4 boneMatX = getBoneMatrix( skinIndex.x );
\tmat4 boneMatY = getBoneMatrix( skinIndex.y );
\tmat4 boneMatZ = getBoneMatrix( skinIndex.z );
\tmat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_U=`#ifdef USE_SKINNING
\tuniform mat4 bindMatrix;
\tuniform mat4 bindMatrixInverse;
\tuniform highp sampler2D boneTexture;
\tmat4 getBoneMatrix( const in float i ) {
\t\tint size = textureSize( boneTexture, 0 ).x;
\t\tint j = int( i ) * 4;
\t\tint x = j % size;
\t\tint y = j / size;
\t\tvec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
\t\tvec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
\t\tvec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
\t\tvec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
\t\treturn mat4( v1, v2, v3, v4 );
\t}
#endif`,PU=`#ifdef USE_SKINNING
\tvec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
\tvec4 skinned = vec4( 0.0 );
\tskinned += boneMatX * skinVertex * skinWeight.x;
\tskinned += boneMatY * skinVertex * skinWeight.y;
\tskinned += boneMatZ * skinVertex * skinWeight.z;
\tskinned += boneMatW * skinVertex * skinWeight.w;
\ttransformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,CU=`#ifdef USE_SKINNING
\tmat4 skinMatrix = mat4( 0.0 );
\tskinMatrix += skinWeight.x * boneMatX;
\tskinMatrix += skinWeight.y * boneMatY;
\tskinMatrix += skinWeight.z * boneMatZ;
\tskinMatrix += skinWeight.w * boneMatW;
\tskinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
\tobjectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
\t#ifdef USE_TANGENT
\t\tobjectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
\t#endif
#endif`,TU=`float specularStrength;
#ifdef USE_SPECULARMAP
\tvec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
\tspecularStrength = texelSpecular.r;
#else
\tspecularStrength = 1.0;
#endif`,wU=`#ifdef USE_SPECULARMAP
\tuniform sampler2D specularMap;
#endif`,SU=`#if defined( TONE_MAPPING )
\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jU=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
\treturn saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
\tcolor *= toneMappingExposure;
\treturn saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
\tcolor *= toneMappingExposure;
\tcolor = max( vec3( 0.0 ), color - 0.004 );
\treturn pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
\tvec3 a = v * ( v + 0.0245786 ) - 0.000090537;
\tvec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
\treturn a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
\tconst mat3 ACESInputMat = mat3(
\t\tvec3( 0.59719, 0.07600, 0.02840 ),\t\tvec3( 0.35458, 0.90834, 0.13383 ),
\t\tvec3( 0.04823, 0.01566, 0.83777 )
\t);
\tconst mat3 ACESOutputMat = mat3(
\t\tvec3(  1.60475, -0.10208, -0.00327 ),\t\tvec3( -0.53108,  1.10813, -0.07276 ),
\t\tvec3( -0.07367, -0.00605,  1.07602 )
\t);
\tcolor *= toneMappingExposure / 0.6;
\tcolor = ACESInputMat * color;
\tcolor = RRTAndODTFit( color );
\tcolor = ACESOutputMat * color;
\treturn saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
\tvec3( 1.6605, - 0.1246, - 0.0182 ),
\tvec3( - 0.5876, 1.1329, - 0.1006 ),
\tvec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
\tvec3( 0.6274, 0.0691, 0.0164 ),
\tvec3( 0.3293, 0.9195, 0.0880 ),
\tvec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
\tvec3 x2 = x * x;
\tvec3 x4 = x2 * x2;
\treturn + 15.5 * x4 * x2
\t\t- 40.14 * x4 * x
\t\t+ 31.96 * x4
\t\t- 6.868 * x2 * x
\t\t+ 0.4298 * x2
\t\t+ 0.1191 * x
\t\t- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
\tconst mat3 AgXInsetMatrix = mat3(
\t\tvec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
\t\tvec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
\t\tvec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
\t);
\tconst mat3 AgXOutsetMatrix = mat3(
\t\tvec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
\t\tvec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
\t\tvec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
\t);
\tconst float AgxMinEv = - 12.47393;\tconst float AgxMaxEv = 4.026069;
\tcolor *= toneMappingExposure;
\tcolor = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
\tcolor = AgXInsetMatrix * color;
\tcolor = max( color, 1e-10 );\tcolor = log2( color );
\tcolor = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
\tcolor = clamp( color, 0.0, 1.0 );
\tcolor = agxDefaultContrastApprox( color );
\tcolor = AgXOutsetMatrix * color;
\tcolor = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
\tcolor = LINEAR_REC2020_TO_LINEAR_SRGB * color;
\tcolor = clamp( color, 0.0, 1.0 );
\treturn color;
}
vec3 NeutralToneMapping( vec3 color ) {
\tconst float StartCompression = 0.8 - 0.04;
\tconst float Desaturation = 0.15;
\tcolor *= toneMappingExposure;
\tfloat x = min( color.r, min( color.g, color.b ) );
\tfloat offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
\tcolor -= offset;
\tfloat peak = max( color.r, max( color.g, color.b ) );
\tif ( peak < StartCompression ) return color;
\tfloat d = 1. - StartCompression;
\tfloat newPeak = 1. - d * d / ( peak + d - StartCompression );
\tcolor *= newPeak / peak;
\tfloat g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
\treturn mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vU=`#ifdef USE_TRANSMISSION
\tmaterial.transmission = transmission;
\tmaterial.transmissionAlpha = 1.0;
\tmaterial.thickness = thickness;
\tmaterial.attenuationDistance = attenuationDistance;
\tmaterial.attenuationColor = attenuationColor;
\t#ifdef USE_TRANSMISSIONMAP
\t\tmaterial.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
\t#endif
\t#ifdef USE_THICKNESSMAP
\t\tmaterial.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
\t#endif
\tvec3 pos = vWorldPosition;
\tvec3 v = normalize( cameraPosition - pos );
\tvec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
\tvec4 transmitted = getIBLVolumeRefraction(
\t\tn, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
\t\tpos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
\t\tmaterial.attenuationColor, material.attenuationDistance );
\tmaterial.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
\ttotalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,yU=`#ifdef USE_TRANSMISSION
\tuniform float transmission;
\tuniform float thickness;
\tuniform float attenuationDistance;
\tuniform vec3 attenuationColor;
\t#ifdef USE_TRANSMISSIONMAP
\t\tuniform sampler2D transmissionMap;
\t#endif
\t#ifdef USE_THICKNESSMAP
\t\tuniform sampler2D thicknessMap;
\t#endif
\tuniform vec2 transmissionSamplerSize;
\tuniform sampler2D transmissionSamplerMap;
\tuniform mat4 modelMatrix;
\tuniform mat4 projectionMatrix;
\tvarying vec3 vWorldPosition;
\tfloat w0( float a ) {
\t\treturn ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
\t}
\tfloat w1( float a ) {
\t\treturn ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
\t}
\tfloat w2( float a ){
\t\treturn ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
\t}
\tfloat w3( float a ) {
\t\treturn ( 1.0 / 6.0 ) * ( a * a * a );
\t}
\tfloat g0( float a ) {
\t\treturn w0( a ) + w1( a );
\t}
\tfloat g1( float a ) {
\t\treturn w2( a ) + w3( a );
\t}
\tfloat h0( float a ) {
\t\treturn - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
\t}
\tfloat h1( float a ) {
\t\treturn 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
\t}
\tvec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
\t\tuv = uv * texelSize.zw + 0.5;
\t\tvec2 iuv = floor( uv );
\t\tvec2 fuv = fract( uv );
\t\tfloat g0x = g0( fuv.x );
\t\tfloat g1x = g1( fuv.x );
\t\tfloat h0x = h0( fuv.x );
\t\tfloat h1x = h1( fuv.x );
\t\tfloat h0y = h0( fuv.y );
\t\tfloat h1y = h1( fuv.y );
\t\tvec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
\t\tvec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
\t\tvec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
\t\tvec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
\t\treturn g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
\t\t\tg1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
\t}
\tvec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
\t\tvec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
\t\tvec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
\t\tvec2 fLodSizeInv = 1.0 / fLodSize;
\t\tvec2 cLodSizeInv = 1.0 / cLodSize;
\t\tvec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
\t\tvec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
\t\treturn mix( fSample, cSample, fract( lod ) );
\t}
\tvec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
\t\tvec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
\t\tvec3 modelScale;
\t\tmodelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
\t\tmodelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
\t\tmodelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
\t\treturn normalize( refractionVector ) * thickness * modelScale;
\t}
\tfloat applyIorToRoughness( const in float roughness, const in float ior ) {
\t\treturn roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
\t}
\tvec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
\t\tfloat lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
\t\treturn textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
\t}
\tvec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
\t\tif ( isinf( attenuationDistance ) ) {
\t\t\treturn vec3( 1.0 );
\t\t} else {
\t\t\tvec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
\t\t\tvec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );\t\t\treturn transmittance;
\t\t}
\t}
\tvec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
\t\tconst in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
\t\tconst in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
\t\tconst in vec3 attenuationColor, const in float attenuationDistance ) {
\t\tvec4 transmittedLight;
\t\tvec3 transmittance;
\t\t#ifdef USE_DISPERSION
\t\t\tfloat halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
\t\t\tvec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
\t\t\tfor ( int i = 0; i < 3; i ++ ) {
\t\t\t\tvec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
\t\t\t\tvec3 refractedRayExit = position + transmissionRay;
\t\t\t\tvec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
\t\t\t\tvec2 refractionCoords = ndcPos.xy / ndcPos.w;
\t\t\t\trefractionCoords += 1.0;
\t\t\t\trefractionCoords /= 2.0;
\t\t\t\tvec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
\t\t\t\ttransmittedLight[ i ] = transmissionSample[ i ];
\t\t\t\ttransmittedLight.a += transmissionSample.a;
\t\t\t\ttransmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
\t\t\t}
\t\t\ttransmittedLight.a /= 3.0;
\t\t#else
\t\t\tvec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
\t\t\tvec3 refractedRayExit = position + transmissionRay;
\t\t\tvec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
\t\t\tvec2 refractionCoords = ndcPos.xy / ndcPos.w;
\t\t\trefractionCoords += 1.0;
\t\t\trefractionCoords /= 2.0;
\t\t\ttransmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
\t\t\ttransmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
\t\t#endif
\t\tvec3 attenuatedColor = transmittance * transmittedLight.rgb;
\t\tvec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
\t\tfloat transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
\t\treturn vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
\t}
#endif`,fU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
\tvarying vec2 vUv;
#endif
#ifdef USE_MAP
\tvarying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
\tvarying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
\tvarying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
\tvarying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
\tvarying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
\tvarying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
\tvarying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
\tvarying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
\tvarying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
\tvarying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
\tvarying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
\tvarying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tvarying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tvarying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
\tvarying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tvarying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
\tvarying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
\tvarying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
\tvarying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
\tvarying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
\tvarying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
\tuniform mat3 transmissionMapTransform;
\tvarying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
\tuniform mat3 thicknessMapTransform;
\tvarying vec2 vThicknessMapUv;
#endif`,bU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
\tvarying vec2 vUv;
#endif
#ifdef USE_MAP
\tuniform mat3 mapTransform;
\tvarying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
\tuniform mat3 alphaMapTransform;
\tvarying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
\tuniform mat3 lightMapTransform;
\tvarying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
\tuniform mat3 aoMapTransform;
\tvarying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
\tuniform mat3 bumpMapTransform;
\tvarying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
\tuniform mat3 normalMapTransform;
\tvarying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
\tuniform mat3 displacementMapTransform;
\tvarying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
\tuniform mat3 emissiveMapTransform;
\tvarying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
\tuniform mat3 metalnessMapTransform;
\tvarying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
\tuniform mat3 roughnessMapTransform;
\tvarying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
\tuniform mat3 diffuseRoughnessMapTransform;
\tvarying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
\tuniform mat3 anisotropyMapTransform;
\tvarying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
\tuniform mat3 clearcoatMapTransform;
\tvarying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tuniform mat3 clearcoatNormalMapTransform;
\tvarying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tuniform mat3 clearcoatRoughnessMapTransform;
\tvarying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
\tuniform mat3 sheenColorMapTransform;
\tvarying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
\tuniform mat3 sheenRoughnessMapTransform;
\tvarying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
\tuniform mat3 iridescenceMapTransform;
\tvarying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tuniform mat3 iridescenceThicknessMapTransform;
\tvarying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
\tuniform mat3 specularMapTransform;
\tvarying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
\tuniform mat3 specularColorMapTransform;
\tvarying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
\tuniform mat3 specularIntensityMapTransform;
\tvarying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
\tuniform mat3 transmissionMapTransform;
\tvarying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
\tuniform mat3 thicknessMapTransform;
\tvarying vec2 vThicknessMapUv;
#endif`,hU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
\tvUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
\tvMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
\tvAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
\tvLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
\tvAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
\tvBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
\tvNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
\tvDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
\tvEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
\tvMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
\tvRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
\tvDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
\tvAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
\tvClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tvClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tvClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
\tvIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tvIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
\tvSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
\tvSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
\tvSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
\tvSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
\tvSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
\tvTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
\tvThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,xU=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
\tvec4 worldPosition = vec4( transformed, 1.0 );
\t#ifdef USE_BATCHING
\t\tworldPosition = batchingMatrix * worldPosition;
\t#endif
\t#ifdef USE_INSTANCING
\t\tworldPosition = instanceMatrix * worldPosition;
\t#endif
\tworldPosition = modelMatrix * worldPosition;
#endif`,gU=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;
\tgl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pU=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
\tvec4 texColor = texture2D( t2D, vUv );
\t#ifdef DECODE_VIDEO_TEXTURE
\t\ttexColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
\t#endif
\ttexColor.rgb *= backgroundIntensity;
\tgl_FragColor = texColor;
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,mU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,lU=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
\t#ifdef ENVMAP_TYPE_PMREM
\t\tvec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
\t#else
\t\tvec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
\t#endif
\ttexColor.rgb *= backgroundIntensity;
\tgl_FragColor = texColor;
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,dU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,uU=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
\tvec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
\tgl_FragColor = texColor;
\tgl_FragColor.a *= opacity;
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,cU=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
\t#include <uv_vertex>
\t#include <batching_vertex>
\t#include <skinbase_vertex>
\t#include <morphinstance_vertex>
\t#ifdef USE_DISPLACEMENTMAP
\t\t#include <beginnormal_vertex>
\t\t#include <morphnormal_vertex>
\t\t#include <skinnormal_vertex>
\t#endif
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\tvHighPrecisionZW = gl_Position.zw;
}`,nU=`#if DEPTH_PACKING == 3200
\tuniform float opacity;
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
\tvec4 diffuseColor = vec4( 1.0 );
\t#include <clipping_planes_fragment>
\t#if DEPTH_PACKING == 3200
\t\tdiffuseColor.a = opacity;
\t#endif
\t#include <map_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <logdepthbuf_fragment>
\t#ifdef USE_REVERSED_DEPTH_BUFFER
\t\tfloat fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
\t#else
\t\tfloat fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
\t#endif
\t#if DEPTH_PACKING == 3200
\t\tgl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
\t#elif DEPTH_PACKING == 3201
\t\tgl_FragColor = packDepthToRGBA( fragCoordZ );
\t#elif DEPTH_PACKING == 3202
\t\tgl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
\t#elif DEPTH_PACKING == 3203
\t\tgl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
\t#endif
}`,sU=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
\t#include <uv_vertex>
\t#include <batching_vertex>
\t#include <skinbase_vertex>
\t#include <morphinstance_vertex>
\t#ifdef USE_DISPLACEMENTMAP
\t\t#include <beginnormal_vertex>
\t\t#include <morphnormal_vertex>
\t\t#include <skinnormal_vertex>
\t#endif
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <worldpos_vertex>
\t#include <clipping_planes_vertex>
\tvWorldPosition = worldPosition.xyz;
}`,iU=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
\tvec4 diffuseColor = vec4( 1.0 );
\t#include <clipping_planes_fragment>
\t#include <map_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\tfloat dist = length( vWorldPosition - referencePosition );
\tdist = ( dist - nearDistance ) / ( farDistance - nearDistance );
\tdist = saturate( dist );
\tgl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,oU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
}`,aU=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
\tvec3 direction = normalize( vWorldDirection );
\tvec2 sampleUV = equirectUv( direction );
\tgl_FragColor = texture2D( tEquirect, sampleUV );
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,rU=`uniform float scale;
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
\tvLineDistance = scale * lineDistance;
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\t#include <fog_vertex>
}`,tU=`uniform vec3 diffuse;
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tif ( mod( vLineDistance, totalSize ) > dashSize ) {
\t\tdiscard;
\t}
\tvec3 outgoingLight = vec3( 0.0 );
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\toutgoingLight = diffuseColor.rgb;
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
}`,eU=`#include <common>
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
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <batching_vertex>
\t#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
\t\t#include <beginnormal_vertex>
\t\t#include <morphnormal_vertex>
\t\t#include <skinbase_vertex>
\t\t#include <skinnormal_vertex>
\t\t#include <defaultnormal_vertex>
\t#endif
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\t#include <worldpos_vertex>
\t#include <envmap_vertex>
\t#include <fog_vertex>
}`,JN=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <specularmap_fragment>
\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
\t#ifdef USE_LIGHTMAP
\t\tvec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
\t\treflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
\t#else
\t\treflectedLight.indirectDiffuse += vec3( 1.0 );
\t#endif
\t#include <aomap_fragment>
\treflectedLight.indirectDiffuse *= diffuseColor.rgb;
\tvec3 outgoingLight = reflectedLight.indirectDiffuse;
\t#include <envmap_fragment>
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
\t#include <dithering_fragment>
}`,QN=`#define LAMBERT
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
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <normal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\tvViewPosition = - mvPosition.xyz;
\t#include <worldpos_vertex>
\t#include <envmap_vertex>
\t#include <shadowmap_vertex>
\t#include <fog_vertex>
}`,$N=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
\tvec3 totalEmissiveRadiance = emissive;
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <specularmap_fragment>
\t#include <normal_fragment_begin>
\t#include <normal_fragment_maps>
\t#include <emissivemap_fragment>
\t#include <lights_lambert_fragment>
\t#include <lights_fragment_begin>
\t#include <lights_fragment_maps>
\t#include <lights_fragment_end>
\t#include <aomap_fragment>
\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
\t#include <envmap_fragment>
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
\t#include <dithering_fragment>
}`,WN=`#define MATCAP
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
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <normal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\t#include <fog_vertex>
\tvViewPosition = - mvPosition.xyz;
}`,ZN=`#define MATCAP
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <normal_fragment_begin>
\t#include <normal_fragment_maps>
\tvec3 viewDir = normalize( vViewPosition );
\tvec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
\tvec3 y = cross( viewDir, x );
\tvec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
\t#ifdef USE_MATCAP
\t\tvec4 matcapColor = texture2D( matcap, uv );
\t#else
\t\tvec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
\t#endif
\tvec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
\t#include <dithering_fragment>
}`,KN=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
\tvarying vec3 vViewPosition;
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
\t#include <uv_vertex>
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphinstance_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <normal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
\tvViewPosition = - mvPosition.xyz;
#endif
}`,HN=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
\tvarying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
\tvec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
\t#include <clipping_planes_fragment>
\t#include <logdepthbuf_fragment>
\t#include <normal_fragment_begin>
\t#include <normal_fragment_maps>
\tgl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
\t#ifdef OPAQUE
\t\tgl_FragColor.a = 1.0;
\t#endif
}`,YN=`#define PHONG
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
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphcolor_vertex>
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphinstance_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <normal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\tvViewPosition = - mvPosition.xyz;
\t#include <worldpos_vertex>
\t#include <envmap_vertex>
\t#include <shadowmap_vertex>
\t#include <fog_vertex>
}`,XN=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
\tvec3 totalEmissiveRadiance = emissive;
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <specularmap_fragment>
\t#include <normal_fragment_begin>
\t#include <normal_fragment_maps>
\t#include <emissivemap_fragment>
\t#include <lights_phong_fragment>
\t#include <lights_fragment_begin>
\t#include <lights_fragment_maps>
\t#include <lights_fragment_end>
\t#include <aomap_fragment>
\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
\t#include <envmap_fragment>
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
\t#include <dithering_fragment>
}`,UN=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
\tvarying vec3 vWorldPosition;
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
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <normal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\tvViewPosition = - mvPosition.xyz;
\t#include <worldpos_vertex>
\t#include <shadowmap_vertex>
\t#include <fog_vertex>
#ifdef USE_TRANSMISSION
\tvWorldPosition = worldPosition.xyz;
#endif
}`,NN=`#define STANDARD
#ifdef PHYSICAL
\t#define IOR
\t#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
\tuniform float ior;
#endif
#ifdef USE_SPECULAR
\tuniform float specularIntensity;
\tuniform vec3 specularColor;
\t#ifdef USE_SPECULAR_COLORMAP
\t\tuniform sampler2D specularColorMap;
\t#endif
\t#ifdef USE_SPECULAR_INTENSITYMAP
\t\tuniform sampler2D specularIntensityMap;
\t#endif
#endif
#ifdef USE_CLEARCOAT
\tuniform float clearcoat;
\tuniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
\tuniform float diffuseRoughness;
\t#ifdef USE_DIFFUSE_ROUGHNESSMAP
\t\tuniform sampler2D diffuseRoughnessMap;
\t#endif
#endif
#ifdef USE_DISPERSION
\tuniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
\tuniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
\tuniform float iridescence;
\tuniform float iridescenceIOR;
\tuniform float iridescenceThicknessMinimum;
\tuniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
\tuniform vec3 sheenColor;
\tuniform float sheenRoughness;
\t#ifdef USE_SHEEN_COLORMAP
\t\tuniform sampler2D sheenColorMap;
\t#endif
\t#ifdef USE_SHEEN_ROUGHNESSMAP
\t\tuniform sampler2D sheenRoughnessMap;
\t#endif
#endif
#ifdef USE_ANISOTROPY
\tuniform vec2 anisotropyVector;
\t#ifdef USE_ANISOTROPYMAP
\t\tuniform sampler2D anisotropyMap;
\t#endif
#endif
varying vec3 vViewPosition;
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
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
\tvec3 totalEmissiveRadiance = emissive;
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <roughnessmap_fragment>
\t#include <metalnessmap_fragment>
\t#include <normal_fragment_begin>
\t#include <normal_fragment_maps>
\t#include <clearcoat_normal_fragment_begin>
\t#include <clearcoat_normal_fragment_maps>
\t#include <emissivemap_fragment>
\t#include <lights_physical_fragment>
\t#include <lights_fragment_begin>
\t#include <lights_fragment_maps>
\t#include <lights_fragment_end>
\t#include <aomap_fragment>
\tvec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
\tvec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
\t#include <transmission_fragment>
\tvec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
\t#ifdef USE_SHEEN
 
\t\toutgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 \t#endif
\t#ifdef USE_CLEARCOAT
\t\tfloat dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
\t\tvec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
\t\toutgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
\t#endif
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
\t#include <dithering_fragment>
}`,GN=`#define TOON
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
\t#include <uv_vertex>
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <normal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <displacementmap_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\tvViewPosition = - mvPosition.xyz;
\t#include <worldpos_vertex>
\t#include <shadowmap_vertex>
\t#include <fog_vertex>
}`,EN=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
\tvec3 totalEmissiveRadiance = emissive;
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <color_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\t#include <normal_fragment_begin>
\t#include <normal_fragment_maps>
\t#include <emissivemap_fragment>
\t#include <lights_toon_fragment>
\t#include <lights_fragment_begin>
\t#include <lights_fragment_maps>
\t#include <lights_fragment_end>
\t#include <aomap_fragment>
\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
\t#include <dithering_fragment>
}`,qN=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
\tvarying vec2 vUv;
\tuniform mat3 uvTransform;
#endif
void main() {
\t#ifdef USE_POINTS_UV
\t\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;
\t#endif
\t#include <color_vertex>
\t#include <morphinstance_vertex>
\t#include <morphcolor_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <project_vertex>
\tgl_PointSize = size;
\t#ifdef USE_SIZEATTENUATION
\t\tbool isPerspective = isPerspectiveMatrix( projectionMatrix );
\t\tif ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
\t#endif
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\t#include <worldpos_vertex>
\t#include <fog_vertex>
}`,FN=`uniform vec3 diffuse;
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tvec3 outgoingLight = vec3( 0.0 );
\t#include <logdepthbuf_fragment>
\t#include <map_particle_fragment>
\t#include <color_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\toutgoingLight = diffuseColor.rgb;
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
}`,DN=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
\t#include <batching_vertex>
\t#include <beginnormal_vertex>
\t#include <morphinstance_vertex>
\t#include <morphnormal_vertex>
\t#include <skinbase_vertex>
\t#include <skinnormal_vertex>
\t#include <defaultnormal_vertex>
\t#include <begin_vertex>
\t#include <morphtarget_vertex>
\t#include <skinning_vertex>
\t#include <project_vertex>
\t#include <logdepthbuf_vertex>
\t#include <worldpos_vertex>
\t#include <shadowmap_vertex>
\t#include <fog_vertex>
}`,ON=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
\t#include <logdepthbuf_fragment>
\tgl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
\t#include <premultiplied_alpha_fragment>
}`,RN=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
\t#include <uv_vertex>
\tvec4 mvPosition = modelViewMatrix[ 3 ];
\tvec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
\t#ifndef USE_SIZEATTENUATION
\t\tbool isPerspective = isPerspectiveMatrix( projectionMatrix );
\t\tif ( isPerspective ) scale *= - mvPosition.z;
\t#endif
\tvec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
\tvec2 rotatedPosition;
\trotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
\trotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
\tmvPosition.xy += rotatedPosition;
\tgl_Position = projectionMatrix * mvPosition;
\t#include <logdepthbuf_vertex>
\t#include <clipping_planes_vertex>
\t#include <fog_vertex>
}`,MN=`uniform vec3 diffuse;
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
\tvec4 diffuseColor = vec4( diffuse, opacity );
\t#include <clipping_planes_fragment>
\tvec3 outgoingLight = vec3( 0.0 );
\t#include <logdepthbuf_fragment>
\t#include <map_fragment>
\t#include <alphamap_fragment>
\t#include <alphatest_fragment>
\t#include <alphahash_fragment>
\toutgoingLight = diffuseColor.rgb;
\t#include <opaque_fragment>
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
\t#include <fog_fragment>
}`,l0={alphahash_fragment:pY,alphahash_pars_fragment:mY,alphamap_fragment:lY,alphamap_pars_fragment:dY,alphatest_fragment:uY,alphatest_pars_fragment:cY,aomap_fragment:nY,aomap_pars_fragment:sY,batching_pars_vertex:iY,batching_vertex:oY,begin_vertex:aY,beginnormal_vertex:rY,bsdfs:tY,iridescence_fragment:eY,bumpmap_pars_fragment:JX,clipping_planes_fragment:QX,clipping_planes_pars_fragment:$X,clipping_planes_pars_vertex:WX,clipping_planes_vertex:ZX,color_fragment:KX,color_pars_fragment:HX,color_pars_vertex:YX,color_vertex:XX,common:UX,defaultnormal_vertex:NX,displacementmap_pars_vertex:GX,displacementmap_vertex:EX,emissivemap_fragment:qX,emissivemap_pars_fragment:FX,colorspace_fragment:DX,colorspace_pars_fragment:OX,envmap_fragment:RX,envmap_common_pars_fragment:MX,envmap_pars_fragment:LX,envmap_pars_vertex:VX,envmap_physical_pars_fragment:SX,envmap_vertex:kX,fog_vertex:BX,fog_pars_vertex:zX,fog_fragment:IX,fog_pars_fragment:AX,gradientmap_pars_fragment:_X,lightmap_pars_fragment:PX,lights_lambert_fragment:CX,lights_lambert_pars_fragment:TX,lights_pars_begin:wX,lights_toon_fragment:jX,lights_toon_pars_fragment:vX,lights_phong_fragment:yX,lights_phong_pars_fragment:fX,lights_physical_fragment:bX,lights_physical_pars_fragment:hX,lights_fragment_begin:xX,lights_fragment_maps:gX,lights_fragment_end:pX,lightprobes_pars_fragment:mX,logdepthbuf_fragment:lX,logdepthbuf_pars_fragment:dX,logdepthbuf_pars_vertex:uX,logdepthbuf_vertex:cX,map_fragment:nX,map_pars_fragment:sX,map_particle_fragment:iX,map_particle_pars_fragment:oX,metalnessmap_fragment:aX,metalnessmap_pars_fragment:rX,morphinstance_vertex:tX,morphcolor_vertex:eX,morphnormal_vertex:JU,morphtarget_pars_vertex:QU,morphtarget_vertex:$U,normal_fragment_begin:WU,normal_fragment_maps:ZU,normal_pars_fragment:KU,normal_pars_vertex:HU,normal_vertex:YU,normalmap_pars_fragment:XU,clearcoat_normal_fragment_begin:UU,clearcoat_normal_fragment_maps:NU,clearcoat_pars_fragment:GU,iridescence_pars_fragment:EU,opaque_fragment:qU,packing:FU,premultiplied_alpha_fragment:DU,project_vertex:OU,dithering_fragment:RU,dithering_pars_fragment:MU,roughnessmap_fragment:LU,roughnessmap_pars_fragment:VU,shadowmap_pars_fragment:kU,shadowmap_pars_vertex:BU,shadowmap_vertex:zU,shadowmask_pars_fragment:IU,skinbase_vertex:AU,skinning_pars_vertex:_U,skinning_vertex:PU,skinnormal_vertex:CU,specularmap_fragment:TU,specularmap_pars_fragment:wU,tonemapping_fragment:SU,tonemapping_pars_fragment:jU,transmission_fragment:vU,transmission_pars_fragment:yU,uv_pars_fragment:fU,uv_pars_vertex:bU,uv_vertex:hU,worldpos_vertex:xU,background_vert:gU,background_frag:pU,backgroundCube_vert:mU,backgroundCube_frag:lU,cube_vert:dU,cube_frag:uU,depth_vert:cU,depth_frag:nU,distance_vert:sU,distance_frag:iU,equirect_vert:oU,equirect_frag:aU,linedashed_vert:rU,linedashed_frag:tU,meshbasic_vert:eU,meshbasic_frag:JN,meshlambert_vert:QN,meshlambert_frag:$N,meshmatcap_vert:WN,meshmatcap_frag:ZN,meshnormal_vert:KN,meshnormal_frag:HN,meshphong_vert:YN,meshphong_frag:XN,meshphysical_vert:UN,meshphysical_frag:NN,meshtoon_vert:GN,meshtoon_frag:EN,points_vert:qN,points_frag:FN,shadow_vert:DN,shadow_frag:ON,sprite_vert:RN,sprite_frag:MN},O0={common:{diffuse:{value:new v0(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new x0},alphaMap:{value:null},alphaMapTransform:{value:new x0},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new x0}},envmap:{envMap:{value:null},envMapRotation:{value:new x0},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new x0}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new x0}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new x0},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new x0},normalScale:{value:new F0(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new x0},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new x0}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new x0}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new x0}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new v0(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new v0(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new x0},alphaTest:{value:0},uvTransform:{value:new x0}},sprite:{diffuse:{value:new v0(16777215)},opacity:{value:1},center:{value:new F0(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new x0},alphaMap:{value:null},alphaMapTransform:{value:new x0},alphaTest:{value:0}}},G9={basic:{uniforms:fJ([O0.common,O0.specularmap,O0.envmap,O0.aomap,O0.lightmap,O0.fog]),vertexShader:l0.meshbasic_vert,fragmentShader:l0.meshbasic_frag},lambert:{uniforms:fJ([O0.common,O0.specularmap,O0.envmap,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.fog,O0.lights,{emissive:{value:new v0(0)},envMapIntensity:{value:1}}]),vertexShader:l0.meshlambert_vert,fragmentShader:l0.meshlambert_frag},phong:{uniforms:fJ([O0.common,O0.specularmap,O0.envmap,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.fog,O0.lights,{emissive:{value:new v0(0)},specular:{value:new v0(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:l0.meshphong_vert,fragmentShader:l0.meshphong_frag},standard:{uniforms:fJ([O0.common,O0.envmap,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.roughnessmap,O0.metalnessmap,O0.fog,O0.lights,{emissive:{value:new v0(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:l0.meshphysical_vert,fragmentShader:l0.meshphysical_frag},toon:{uniforms:fJ([O0.common,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.gradientmap,O0.fog,O0.lights,{emissive:{value:new v0(0)}}]),vertexShader:l0.meshtoon_vert,fragmentShader:l0.meshtoon_frag},matcap:{uniforms:fJ([O0.common,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.fog,{matcap:{value:null}}]),vertexShader:l0.meshmatcap_vert,fragmentShader:l0.meshmatcap_frag},points:{uniforms:fJ([O0.points,O0.fog]),vertexShader:l0.points_vert,fragmentShader:l0.points_frag},dashed:{uniforms:fJ([O0.common,O0.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:l0.linedashed_vert,fragmentShader:l0.linedashed_frag},depth:{uniforms:fJ([O0.common,O0.displacementmap]),vertexShader:l0.depth_vert,fragmentShader:l0.depth_frag},normal:{uniforms:fJ([O0.common,O0.bumpmap,O0.normalmap,O0.displacementmap,{opacity:{value:1}}]),vertexShader:l0.meshnormal_vert,fragmentShader:l0.meshnormal_frag},sprite:{uniforms:fJ([O0.sprite,O0.fog]),vertexShader:l0.sprite_vert,fragmentShader:l0.sprite_frag},background:{uniforms:{uvTransform:{value:new x0},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:l0.background_vert,fragmentShader:l0.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new x0}},vertexShader:l0.backgroundCube_vert,fragmentShader:l0.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:l0.cube_vert,fragmentShader:l0.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:l0.equirect_vert,fragmentShader:l0.equirect_frag},distance:{uniforms:fJ([O0.common,O0.displacementmap,{referencePosition:{value:new f},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:l0.distance_vert,fragmentShader:l0.distance_frag},shadow:{uniforms:fJ([O0.lights,O0.fog,{color:{value:new v0(0)},opacity:{value:1}}]),vertexShader:l0.shadow_vert,fragmentShader:l0.shadow_frag}};G9.physical={uniforms:fJ([G9.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new x0},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new x0},clearcoatNormalScale:{value:new F0(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new x0},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new x0},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new x0},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new x0},sheen:{value:0},sheenColor:{value:new v0(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new x0},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new x0},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new x0},transmissionSamplerSize:{value:new F0},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new x0},attenuationDistance:{value:0},attenuationColor:{value:new v0(0)},specularColor:{value:new v0(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new x0},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new x0},anisotropyVector:{value:new F0},anisotropyMap:{value:null},anisotropyMapTransform:{value:new x0}}]),vertexShader:l0.meshphysical_vert,fragmentShader:l0.meshphysical_frag};var r6={r:0,b:0,g:0},LN=new t0,iK=new x0;iK.set(-1,0,0,0,1,0,0,0,1);function VN(J,Q,$,W,Z,K){let H=new v0(0),Y=Z===!0?0:1,X,U,N=null,E=0,G=null;function q(I){let z=I.isScene===!0?I.background:null;if(z&&z.isTexture){let V=I.backgroundBlurriness>0;z=Q.get(z,V)}return z}function R(I){let z=!1,V=q(I);if(V===null)F(H,Y);else if(V&&V.isColor)F(V,1),z=!0;let _=J.xr.getEnvironmentBlendMode();if(_==="additive")$.buffers.color.setClear(0,0,0,1,K);else if(_==="alpha-blend")$.buffers.color.setClear(0,0,0,0,K);if(J.autoClear||z)$.buffers.depth.setTest(!0),$.buffers.depth.setMask(!0),$.buffers.color.setMask(!0),J.clear(J.autoClearColor,J.autoClearDepth,J.autoClearStencil)}function B(I,z){let V=q(z);if(V&&V.isCubeTexture){if(U===void 0)U=new qJ(new g9(1,1,1),new A9({name:"BackgroundCubeMaterial",uniforms:X8(G9.backgroundCube.uniforms),vertexShader:G9.backgroundCube.vertexShader,fragmentShader:G9.backgroundCube.fragmentShader,side:yJ,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),U.geometry.deleteAttribute("normal"),U.geometry.deleteAttribute("uv"),U.onBeforeRender=function(_,C,O){this.matrixWorld.copyPosition(O.matrixWorld)},Object.defineProperty(U.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),W.update(U);if(U.material.uniforms.envMap.value=V,U.material.uniforms.backgroundBlurriness.value=z.backgroundBlurriness,U.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,U.material.uniforms.backgroundRotation.value.setFromMatrix4(LN.makeRotationFromEuler(z.backgroundRotation)).transpose(),V.isRenderTargetTexture===!1)U.material.uniforms.backgroundRotation.value.premultiply(iK);if(U.material.toneMapped=i0.getTransfer(V.colorSpace)!==WJ,N!==V||E!==V.version||G!==J.toneMapping)U.material.needsUpdate=!0,N=V,E=V.version,G=J.toneMapping;U.layers.enableAll(),I.unshift(U,U.geometry,U.material,0,0,null)}else if(V&&V.isTexture){if(X===void 0)X=new qJ(new Y8(2,2),new A9({name:"BackgroundMaterial",uniforms:X8(G9.background.uniforms),vertexShader:G9.background.vertexShader,fragmentShader:G9.background.fragmentShader,side:b8,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),X.geometry.deleteAttribute("normal"),Object.defineProperty(X.material,"map",{get:function(){return this.uniforms.t2D.value}}),W.update(X);if(X.material.uniforms.t2D.value=V,X.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,X.material.toneMapped=i0.getTransfer(V.colorSpace)!==WJ,V.matrixAutoUpdate===!0)V.updateMatrix();if(X.material.uniforms.uvTransform.value.copy(V.matrix),N!==V||E!==V.version||G!==J.toneMapping)X.material.needsUpdate=!0,N=V,E=V.version,G=J.toneMapping;X.layers.enableAll(),I.unshift(X,X.geometry,X.material,0,0,null)}}function F(I,z){I.getRGB(r6,c$(J)),$.buffers.color.setClear(r6.r,r6.g,r6.b,z,K)}function D(){if(U!==void 0)U.geometry.dispose(),U.material.dispose(),U=void 0;if(X!==void 0)X.geometry.dispose(),X.material.dispose(),X=void 0}return{getClearColor:function(){return H},setClearColor:function(I,z=1){H.set(I),Y=z,F(H,Y)},getClearAlpha:function(){return Y},setClearAlpha:function(I){Y=I,F(H,Y)},render:R,addToRenderList:B,dispose:D}}function kN(J,Q){let $=J.getParameter(J.MAX_VERTEX_ATTRIBS),W={},Z=G(null),K=Z,H=!1;function Y(S,g,b,P,x){let c=!1,v=E(S,P,b,g);if(K!==v)K=v,U(K.object);if(c=q(S,P,b,x),c)R(S,P,b,x);if(x!==null)Q.update(x,J.ELEMENT_ARRAY_BUFFER);if(c||H){if(H=!1,V(S,g,b,P),x!==null)J.bindBuffer(J.ELEMENT_ARRAY_BUFFER,Q.get(x).buffer)}}function X(){return J.createVertexArray()}function U(S){return J.bindVertexArray(S)}function N(S){return J.deleteVertexArray(S)}function E(S,g,b,P){let x=P.wireframe===!0,c=W[g.id];if(c===void 0)c={},W[g.id]=c;let v=S.isInstancedMesh===!0?S.id:0,J0=c[v];if(J0===void 0)J0={},c[v]=J0;let u=J0[b.id];if(u===void 0)u={},J0[b.id]=u;let a=u[x];if(a===void 0)a=G(X()),u[x]=a;return a}function G(S){let g=[],b=[],P=[];for(let x=0;x<$;x++)g[x]=0,b[x]=0,P[x]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:g,enabledAttributes:b,attributeDivisors:P,object:S,attributes:{},index:null}}function q(S,g,b,P){let x=K.attributes,c=g.attributes,v=0,J0=b.getAttributes();for(let u in J0)if(J0[u].location>=0){let Q0=x[u],$0=c[u];if($0===void 0){if(u==="instanceMatrix"&&S.instanceMatrix)$0=S.instanceMatrix;if(u==="instanceColor"&&S.instanceColor)$0=S.instanceColor}if(Q0===void 0)return!0;if(Q0.attribute!==$0)return!0;if($0&&Q0.data!==$0.data)return!0;v++}if(K.attributesNum!==v)return!0;if(K.index!==P)return!0;return!1}function R(S,g,b,P){let x={},c=g.attributes,v=0,J0=b.getAttributes();for(let u in J0)if(J0[u].location>=0){let Q0=c[u];if(Q0===void 0){if(u==="instanceMatrix"&&S.instanceMatrix)Q0=S.instanceMatrix;if(u==="instanceColor"&&S.instanceColor)Q0=S.instanceColor}let $0={};if($0.attribute=Q0,Q0&&Q0.data)$0.data=Q0.data;x[u]=$0,v++}K.attributes=x,K.attributesNum=v,K.index=P}function B(){let S=K.newAttributes;for(let g=0,b=S.length;g<b;g++)S[g]=0}function F(S){D(S,0)}function D(S,g){let{newAttributes:b,enabledAttributes:P,attributeDivisors:x}=K;if(b[S]=1,P[S]===0)J.enableVertexAttribArray(S),P[S]=1;if(x[S]!==g)J.vertexAttribDivisor(S,g),x[S]=g}function I(){let{newAttributes:S,enabledAttributes:g}=K;for(let b=0,P=g.length;b<P;b++)if(g[b]!==S[b])J.disableVertexAttribArray(b),g[b]=0}function z(S,g,b,P,x,c,v){if(v===!0)J.vertexAttribIPointer(S,g,b,x,c);else J.vertexAttribPointer(S,g,b,P,x,c)}function V(S,g,b,P){B();let x=P.attributes,c=b.getAttributes(),v=g.defaultAttributeValues;for(let J0 in c){let u=c[J0];if(u.location>=0){let a=x[J0];if(a===void 0){if(J0==="instanceMatrix"&&S.instanceMatrix)a=S.instanceMatrix;if(J0==="instanceColor"&&S.instanceColor)a=S.instanceColor}if(a!==void 0){let{normalized:Q0,itemSize:$0}=a,y=Q.get(a);if(y===void 0)continue;let{buffer:s,type:H0,bytesPerElement:V0}=y,k0=H0===J.INT||H0===J.UNSIGNED_INT||a.gpuType===dQ;if(a.isInterleavedBufferAttribute){let N0=a.data,f0=N0.isInterleavedBuffer===!0?N0.stride:N0.itemSize,A0=a.offset;if(N0.isInstancedInterleavedBuffer||N0.isInstancedBufferAttribute){for(let w0=0;w0<u.locationSize;w0++)D(u.location+w0,N0.meshPerAttribute);if(S.isInstancedMesh!==!0&&P._maxInstanceCount===void 0)P._maxInstanceCount=N0.meshPerAttribute*N0.count}else for(let w0=0;w0<u.locationSize;w0++)F(u.location+w0);J.bindBuffer(J.ARRAY_BUFFER,s);for(let w0=0;w0<u.locationSize;w0++)z(u.location+w0,$0/u.locationSize,H0,Q0,f0*V0,(A0+$0/u.locationSize*w0)*V0,k0)}else{if(a.isInstancedBufferAttribute){for(let N0=0;N0<u.locationSize;N0++)D(u.location+N0,a.meshPerAttribute);if(S.isInstancedMesh!==!0&&P._maxInstanceCount===void 0)P._maxInstanceCount=a.meshPerAttribute*a.count}else for(let N0=0;N0<u.locationSize;N0++)F(u.location+N0);J.bindBuffer(J.ARRAY_BUFFER,s);for(let N0=0;N0<u.locationSize;N0++)z(u.location+N0,$0/u.locationSize,H0,Q0,$0*V0,$0/u.locationSize*N0*V0,k0)}}else if(v!==void 0){let Q0=v[J0];if(Q0!==void 0)switch(Q0.length){case 2:J.vertexAttrib2fv(u.location,Q0);break;case 3:J.vertexAttrib3fv(u.location,Q0);break;case 4:J.vertexAttrib4fv(u.location,Q0);break;default:J.vertexAttrib1fv(u.location,Q0)}}}}I()}function _(){T();for(let S in W){let g=W[S];for(let b in g){let P=g[b];for(let x in P){let c=P[x];for(let v in c)N(c[v].object),delete c[v];delete P[x]}}delete W[S]}}function C(S){if(W[S.id]===void 0)return;let g=W[S.id];for(let b in g){let P=g[b];for(let x in P){let c=P[x];for(let v in c)N(c[v].object),delete c[v];delete P[x]}}delete W[S.id]}function O(S){for(let g in W){let b=W[g];for(let P in b){let x=b[P];if(x[S.id]===void 0)continue;let c=x[S.id];for(let v in c)N(c[v].object),delete c[v];delete x[S.id]}}}function k(S){for(let g in W){let b=W[g],P=S.isInstancedMesh===!0?S.id:0,x=b[P];if(x===void 0)continue;for(let c in x){let v=x[c];for(let J0 in v)N(v[J0].object),delete v[J0];delete x[c]}if(delete b[P],Object.keys(b).length===0)delete W[g]}}function T(){if(d(),H=!0,K===Z)return;K=Z,U(K.object)}function d(){Z.geometry=null,Z.program=null,Z.wireframe=!1}return{setup:Y,reset:T,resetDefaultState:d,dispose:_,releaseStatesOfGeometry:C,releaseStatesOfObject:k,releaseStatesOfProgram:O,initAttributes:B,enableAttribute:F,disableUnusedAttributes:I}}function BN(J,Q,$){let W;function Z(X){W=X}function K(X,U){J.drawArrays(W,X,U),$.update(U,W,1)}function H(X,U,N){if(N===0)return;J.drawArraysInstanced(W,X,U,N),$.update(U,W,N)}function Y(X,U,N){if(N===0)return;Q.get("WEBGL_multi_draw").multiDrawArraysWEBGL(W,X,0,U,0,N);let G=0;for(let q=0;q<N;q++)G+=U[q];$.update(G,W,1)}this.setMode=Z,this.render=K,this.renderInstances=H,this.renderMultiDraw=Y}function zN(J,Q,$,W){let Z;function K(){if(Z!==void 0)return Z;if(Q.has("EXT_texture_filter_anisotropic")===!0){let O=Q.get("EXT_texture_filter_anisotropic");Z=J.getParameter(O.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else Z=0;return Z}function H(O){if(O!==k9&&W.convert(O)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function Y(O){let k=O===U9&&(Q.has("EXT_color_buffer_half_float")||Q.has("EXT_color_buffer_float"));if(O!==$9&&O!==V9&&!k&&W.convert(O)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function X(O){if(O==="highp"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.HIGH_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.HIGH_FLOAT).precision>0)return"highp";O="mediump"}if(O==="mediump"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.MEDIUM_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let U=$.precision!==void 0?$.precision:"highp",N=X(U);if(N!==U)j0("WebGLRenderer:",U,"not supported, using",N,"instead."),U=N;let E=$.reversedDepthBuffer===!0&&Q.has("EXT_clip_control"),G=$.logarithmicDepthBuffer===!0&&E===!1;if($.reversedDepthBuffer===!0&&E===!1)j0("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if($.logarithmicDepthBuffer===!0&&E===!0)j0("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let q=J.getParameter(J.MAX_TEXTURE_IMAGE_UNITS),R=J.getParameter(J.MAX_VERTEX_TEXTURE_IMAGE_UNITS),B=J.getParameter(J.MAX_TEXTURE_SIZE),F=J.getParameter(J.MAX_CUBE_MAP_TEXTURE_SIZE),D=J.getParameter(J.MAX_VERTEX_ATTRIBS),I=J.getParameter(J.MAX_VERTEX_UNIFORM_VECTORS),z=J.getParameter(J.MAX_VARYING_VECTORS),V=J.getParameter(J.MAX_FRAGMENT_UNIFORM_VECTORS),_=J.getParameter(J.MAX_SAMPLES),C=J.getParameter(J.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:K,getMaxPrecision:X,textureFormatReadable:H,textureTypeReadable:Y,precision:U,logarithmicDepthBuffer:G,reversedDepthBuffer:E,maxTextures:q,maxVertexTextures:R,maxTextureSize:B,maxCubemapSize:F,maxAttributes:D,maxVertexUniforms:I,maxVaryings:z,maxFragmentUniforms:V,maxSamples:_,samples:C}}function IN(J){let Q=this,$=null,W=0,Z=!1,K=!1,H=new Y9,Y=new x0,X={value:null,needsUpdate:!1};this.uniform=X,this.numPlanes=0,this.numIntersection=0,this.init=function(E,G){let q=E.length!==0||G||W!==0||Z;return Z=G,W=E.length,q},this.beginShadows=function(){K=!0,N(null)},this.endShadows=function(){K=!1},this.setGlobalState=function(E,G){$=N(E,G,0)},this.setState=function(E,G,q){let{clippingPlanes:R,clipIntersection:B,clipShadows:F}=E,D=J.get(E);if(!Z||R===null||R.length===0||K&&!F)if(K)N(null);else U();else{let I=K?0:W,z=I*4,V=D.clippingState||null;X.value=V,V=N(R,G,z,q);for(let _=0;_!==z;++_)V[_]=$[_];D.clippingState=V,this.numIntersection=B?this.numPlanes:0,this.numPlanes+=I}};function U(){if(X.value!==$)X.value=$,X.needsUpdate=W>0;Q.numPlanes=W,Q.numIntersection=0}function N(E,G,q,R){let B=E!==null?E.length:0,F=null;if(B!==0){if(F=X.value,R!==!0||F===null){let D=q+B*4,I=G.matrixWorldInverse;if(Y.getNormalMatrix(I),F===null||F.length<D)F=new Float32Array(D);for(let z=0,V=q;z!==B;++z,V+=4)H.copy(E[z]).applyMatrix4(I,Y),H.normal.toArray(F,V),F[V+3]=H.constant}X.value=F,X.needsUpdate=!0}return Q.numPlanes=B,Q.numIntersection=0,F}}class e6 extends nJ{constructor(J=1,Q={}){super(J,J,Q);this.isWebGLCubeRenderTarget=!0;let $={width:J,height:J,depth:1},W=[$,$,$,$,$,$];this.texture=new b6(W),this._setTextureOptions(Q),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(J,Q){this.texture.type=Q.type,this.texture.colorSpace=Q.colorSpace,this.texture.generateMipmaps=Q.generateMipmaps,this.texture.minFilter=Q.minFilter,this.texture.magFilter=Q.magFilter;let $={uniforms:{tEquirect:{value:null}},vertexShader:`

\t\t\t\tvarying vec3 vWorldDirection;

\t\t\t\tvec3 transformDirection( in vec3 dir, in mat4 matrix ) {

\t\t\t\t\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

\t\t\t\t}

\t\t\t\tvoid main() {

\t\t\t\t\tvWorldDirection = transformDirection( position, modelMatrix );

\t\t\t\t\t#include <begin_vertex>
\t\t\t\t\t#include <project_vertex>

\t\t\t\t}
\t\t\t`,fragmentShader:`

\t\t\t\tuniform sampler2D tEquirect;

\t\t\t\tvarying vec3 vWorldDirection;

\t\t\t\t#include <common>

\t\t\t\tvoid main() {

\t\t\t\t\tvec3 direction = normalize( vWorldDirection );

\t\t\t\t\tvec2 sampleUV = equirectUv( direction );

\t\t\t\t\tgl_FragColor = texture2D( tEquirect, sampleUV );

\t\t\t\t}
\t\t\t`},W=new g9(5,5,5),Z=new A9({name:"CubemapFromEquirect",uniforms:X8($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,side:yJ,blending:J8});Z.uniforms.tEquirect.value=Q;let K=new qJ(W,Z),H=Q.minFilter;if(Q.minFilter===y9)Q.minFilter=cJ;return new S7(1,10,this).update(J,K),Q.minFilter=H,K.geometry.dispose(),K.material.dispose(),this}clear(J,Q=!0,$=!0,W=!0){let Z=J.getRenderTarget();for(let K=0;K<6;K++)J.setRenderTarget(this,K),J.clear(Q,$,W);J.setRenderTarget(Z)}}var _K=256,AN=3,_N=20,oK=256,aK=16,PN=3,CN=new f,TN=new v0;class u8{constructor(J){this._renderer=J,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new S7(1,10,null),this._boxMesh=new qJ(new g9(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(J,Q=0,$=0.1,W=100,Z={}){let{size:K=256,position:H=CN}=Z,Y=this._renderer;this._setSize(K);let X=this._allocateTarget(),U=this._getSourceTarget(!0);if(Q>0)U.texture.mipmapsAutoUpdate=!1;let{autoClear:N,autoClearColor:E,autoClearDepth:G,autoClearStencil:q}=Y,R=J.background;if(Y.autoClear=!0,Y.autoClearColor=!0,Y.autoClearDepth=!0,Y.autoClearStencil=!0,R===null)J.background=Y.getClearColor(TN);let B=new S7($,W,U);if(B.position.copy(H),B.update(Y,J),Y.autoClear=N,Y.autoClearColor=E,Y.autoClearDepth=G,Y.autoClearStencil=q,J.background=R,Q>0)U.texture.mipmapsAutoUpdate=!0,this._blur(X,Q);return this._applyPMREM(X),X}fromEquirectangular(J,Q=null){return this._fromTexture(J,Q)}fromCubemap(J,Q=null){return this._fromTexture(J,Q)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=TK(),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=CK(),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._boxMesh.geometry.dispose()}static lodToRoughness(J,Q){return Q>0?1-Math.sqrt(1-J/Q):0}_setSize(J){this._cubeSize=Math.max(_K,UK(J))}_fromTexture(J,Q){if(J.mapping===O7||J.mapping===x8)this._setSize(J.image.length===0?_K:J.image[0].width||J.image[0].image.width);else this._setSize(J.image.width/4);let $=Q||this._allocateTarget();return this._textureToCubemap(J),this._applyPMREM($),$}_allocateTarget(){let J=this._cubeSize,Q=PK(J,!1,!1),$=Math.log2(J)-AN;for(let W=0;W<=$;W++)Q.texture.mipmaps.push({width:J>>W,height:J>>W});return Q.texture.name="PMREM",Q.texture.isPMREMTexture=!0,Q}_getSourceTarget(J=!1){let Q=this._cubeSize,$=this._sourceTarget;if($===null||$.width!==Q||J&&$.depthBuffer===!1){if($!==null)$.dispose();this._sourceTarget=PK(Q,!0,J)}return this._sourceTarget}_compileMaterial(J){this._boxMesh.material=J,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(J,Q,$){let W=this._boxMesh,Z=this._cubeCamera;W.material=$,Z.renderTarget=J,Z.activeMipmapLevel=Q;let K=J.width>>Q;J.viewport.set(0,0,K,K),Z.update(this._renderer,W),J.viewport.set(0,0,J.width,J.height)}_textureToCubemap(J){let Q;if(J.mapping===O7||J.mapping===x8){if(this._cubemapMaterial===null)this._cubemapMaterial=TK();Q=this._cubemapMaterial,Q.uniforms.flipEnvMap.value=J.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=CK();Q=this._equirectMaterial}Q.uniforms.envMap.value=J,this._renderCube(this._getSourceTarget(),0,Q)}_applyPMREM(J){if(this._ggxMaterial===null)this._ggxMaterial=wN(),this._integrationMaterial=SN();let Q=this._cubeSize,$=J.texture.mipmaps.length-1,W=this._ggxMaterial.uniforms;W.envMap.value=this._sourceTarget.texture;let Z=this._integrationMaterial.uniforms;Z.envMap.value=this._sourceTarget.texture,Z.sourceLod.value=Math.log2(Q/aK);for(let K=0;K<=$;K++){let H=u8.lodToRoughness(K,$);if(K>$-PN)Z.roughness.value=H,this._renderCube(J,K,this._integrationMaterial);else{let Y=H>0?Math.log2(Q)+0.5*Math.log2(6/(oK*Math.pow(H,4)))+0.5:0;W.roughness.value=H,W.lodBias.value=Y,this._renderCube(J,K,this._ggxMaterial)}}}_blur(J,Q){if(this._blurMaterial===null)this._blurMaterial=jN();let $=this._blurMaterial,W=$.uniforms,Z=this._sourceTarget;W.sigma.value=Math.min(Q,Math.PI)/Math.SQRT2,W.envMap.value=Z.texture,this._renderCube(J,0,$),W.envMap.value=J.texture,this._renderCube(Z,0,$)}}function PK(J,Q,$){return new e6(J,{minFilter:y9,generateMipmaps:Q,type:U9,colorSpace:_$,depthBuffer:$})}function f7(J,Q,$){return new A9({name:J,uniforms:Q,vertexShader:l0.cube_vert,fragmentShader:$,side:yJ,blending:J8,depthTest:!1,depthWrite:!1})}function wN(){return f7("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

\t\t#define GGX_SAMPLES ${oK}u

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float roughness;
\t\tuniform float lodBias;

\t\t#include <common>

\t\t// Van der Corput radical inverse
\t\tfloat radicalInverse_VdC( uint bits ) {

\t\t\tbits = ( bits << 16u ) | ( bits >> 16u );
\t\t\tbits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
\t\t\tbits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
\t\t\tbits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
\t\t\tbits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
\t\t\treturn float( bits ) * 2.3283064365386963e-10; // / 0x100000000

\t\t}

\t\t// Hammersley sequence
\t\tvec2 hammersley( uint i, uint N ) {

\t\t\treturn vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

\t\t}

\t\tvoid main() {

\t\t\tvec3 N = normalize( vWorldDirection );

\t\t\t// For very low roughness, just sample the environment directly
\t\t\tif ( roughness < 0.001 ) {

\t\t\t\tgl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
\t\t\t\treturn;

\t\t\t}

\t\t\tfloat alpha = roughness * roughness;
\t\t\tfloat alpha2 = alpha * alpha;

\t\t\t// Tangent space basis for VNDF sampling
\t\t\tvec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
\t\t\tvec3 tangent = normalize( cross( up, N ) );
\t\t\tvec3 bitangent = cross( N, tangent );

\t\t\tvec3 prefilteredColor = vec3( 0.0 );
\t\t\tfloat totalWeight = 0.0;

\t\t\tfor ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

\t\t\t\tvec2 Xi = hammersley( i, GGX_SAMPLES );

\t\t\t\t// With V = N, sample the reflected direction directly.
\t\t\t\tfloat invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
\t\t\t\tfloat NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

\t\t\t\tif ( NdotL > 0.0 ) {

\t\t\t\t\tfloat phi = 2.0 * PI * Xi.y;
\t\t\t\t\tfloat sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
\t\t\t\t\tvec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

\t\t\t\t\t// Match the source mip to the sample's solid angle. The terms
\t\t\t\t\t// independent of the sample are precomputed in lodBias.
\t\t\t\t\tfloat d = alpha2 * invQ;
\t\t\t\t\tfloat lod = max( log2( d ) + lodBias, 0.0 );

\t\t\t\t\t// Weight by NdotL for the split-sum approximation
\t\t\t\t\tprefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
\t\t\t\t\ttotalWeight += NdotL;

\t\t\t\t}

\t\t\t}

\t\t\tgl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

\t\t}
\t`)}function SN(){return f7("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:aK}},`

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float roughness;
\t\tuniform float sourceLod;
\t\tuniform int sourceSize;

\t\tvoid main() {

\t\t\tvec3 N = normalize( vWorldDirection );

\t\t\tfloat alpha = roughness * roughness;
\t\t\tfloat alpha2 = alpha * alpha;

\t\t\tfloat texelSize = 2.0 / float( sourceSize );

\t\t\tvec3 prefilteredColor = vec3( 0.0 );
\t\t\tfloat totalWeight = 0.0;

\t\t\t// Pair opposite texels: only the one in N's hemisphere contributes.
\t\t\tfor ( int face = 0; face < 3; face ++ ) {

\t\t\t\tfor ( int y = 0; y < sourceSize; y ++ ) {

\t\t\t\t\tfor ( int x = 0; x < sourceSize; x ++ ) {

\t\t\t\t\t\tvec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
\t\t\t\t\t\tvec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

\t\t\t\t\t\tfloat invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
\t\t\t\t\t\tfloat NdotL = dot( N, texelDirection );
\t\t\t\t\t\ttexelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
\t\t\t\t\t\tNdotL = abs( NdotL ) * invDistance;

\t\t\t\t\t\t// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
\t\t\t\t\t\t// in the GGX distribution and texel solid angle cancel when normalized.
\t\t\t\t\t\tfloat d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
\t\t\t\t\t\tfloat weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

\t\t\t\t\t\tprefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
\t\t\t\t\t\ttotalWeight += weight;

\t\t\t\t\t}

\t\t\t\t}

\t\t\t}

\t\t\tgl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

\t\t}
\t`)}function jN(){return f7("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

\t\t#define SAMPLES ${_N}
\t\t#define GOLDEN_ANGLE 2.39996322973

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float sigma;

\t\t#include <common>

\t\tvoid main() {

\t\t\tvec3 outputDirection = normalize( vWorldDirection );

\t\t\tvec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
\t\t\tvec3 tangent = normalize( cross( up, outputDirection ) );
\t\t\tvec3 bitangent = cross( outputDirection, tangent );

\t\t\t// Truncate the kernel at three standard deviations or at the antipode.
\t\t\tfloat thetaMax = min( 3.0 * sigma, PI );
\t\t\tfloat truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

\t\t\tvec3 accumColor = vec3( 0.0 );
\t\t\tfloat accumWeight = 0.0;

\t\t\tfor ( int i = 0; i < SAMPLES; i ++ ) {

\t\t\t\t// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
\t\t\t\tfloat stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
\t\t\t\tfloat theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
\t\t\t\tfloat phi = float( i ) * GOLDEN_ANGLE;

\t\t\t\tvec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
\t\t\t\tvec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

\t\t\t\t// Correct the planar sample density to solid angle.
\t\t\t\tfloat weight = sin( theta ) / theta;

\t\t\t\taccumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
\t\t\t\taccumWeight += weight;

\t\t\t}

\t\t\tgl_FragColor = vec4( accumColor / accumWeight, 1.0 );

\t\t}
\t`)}function CK(){return f7("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

\t\tvarying vec3 vWorldDirection;

\t\tuniform sampler2D envMap;

\t\t#include <common>

\t\tvoid main() {

\t\t\t// Average four subpixel samples to preserve small, bright features.
\t\t\tvec3 direction = normalize( vWorldDirection );
\t\t\tvec3 dx = dFdx( direction ) * 0.25;
\t\t\tvec3 dy = dFdy( direction ) * 0.25;

\t\t\tvec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
\t\t\tcolor += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
\t\t\tcolor += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
\t\t\tcolor += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
\t\t\tgl_FragColor = vec4( color * 0.25, 1.0 );

\t\t}
\t`)}function TK(){return f7("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float flipEnvMap;

\t\tvoid main() {

\t\t\tgl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

\t\t}
\t`)}function vN(J){let Q=new WeakMap,$=new WeakMap,W=null;function Z(G,q=!1){if(G===null||G===void 0)return null;if(q)return H(G);return K(G)}function K(G){if(G&&G.isTexture){let q=G.mapping;if(q===R6||q===M6)if(Q.has(G)){let R=Q.get(G).texture;return Y(R,G.mapping)}else{let R=G.image;if(R&&R.height>0){let B=new e6(R.height);return B.fromEquirectangularTexture(J,G),Q.set(G,B),G.addEventListener("dispose",U),Y(B.texture,G.mapping)}else return null}}return G}function H(G){if(G&&G.isTexture&&G.isPMREMTexture!==!0){let q=G.mapping,R=q===R6||q===M6,B=q===O7||q===x8;if(R||B){let F=$.get(G),D=F!==void 0?F.texture.pmremVersion:0;if(G.isRenderTargetTexture&&G.pmremVersion!==D){if(W===null)W=new u8(J);return F=R?W.fromEquirectangular(G,F):W.fromCubemap(G,F),F.texture.pmremVersion=G.pmremVersion,$.set(G,F),F.texture}else if(F!==void 0)return F.texture;else{let I=G.image;if(R&&I&&I.height>0||B&&I&&X(I)){if(W===null)W=new u8(J);return F=R?W.fromEquirectangular(G):W.fromCubemap(G),F.texture.pmremVersion=G.pmremVersion,$.set(G,F),G.addEventListener("dispose",N),F.texture}else return null}}}return G}function Y(G,q){if(q===R6)G.mapping=O7;else if(q===M6)G.mapping=x8;return G}function X(G){let q=0,R=6;for(let B=0;B<R;B++)if(G[B]!==void 0)q++;return q===R}function U(G){let q=G.target;q.removeEventListener("dispose",U);let R=Q.get(q);if(R!==void 0)Q.delete(q),R.dispose()}function N(G){let q=G.target;q.removeEventListener("dispose",N);let R=$.get(q);if(R!==void 0)$.delete(q),R.dispose()}function E(){if(Q=new WeakMap,$=new WeakMap,W!==null)W.dispose(),W=null}return{get:Z,dispose:E}}function yN(J){let Q={};function $(W){if(Q[W]!==void 0)return Q[W];let Z=J.getExtension(W);return Q[W]=Z,Z}return{has:function(W){return $(W)!==null},init:function(){$("EXT_color_buffer_float"),$("WEBGL_clip_cull_distance"),$("OES_texture_float_linear"),$("EXT_color_buffer_half_float"),$("WEBGL_multisampled_render_to_texture"),$("WEBGL_render_shared_exponent")},get:function(W){let Z=$(W);if(Z===null)r9("WebGLRenderer: "+W+" extension not supported.");return Z}}}function fN(J,Q,$,W){let Z={},K=new WeakMap,H=new FinalizationRegistry((R)=>delete Z[R]);function Y(R){X(R.target)}function X(R){if(R.index!==null)Q.remove(R.index);for(let F in R.attributes)Q.remove(R.attributes[F]);R.removeEventListener("dispose",Y),delete Z[R.id],H.unregister(R);let B=K.get(R);if(B)Q.remove(B),K.delete(R);if(W.releaseStatesOfGeometry(R),R.isInstancedBufferGeometry===!0)delete R._maxInstanceCount;$.memory.geometries--}function U(R,B){if(Z[B.id]!==void 0)return B;return B.addEventListener("dispose",Y),Z[B.id]=new WeakRef(B),H.register(B,B.id,B),$.memory.geometries++,B}function N(R){let B=R.attributes;for(let F in B)Q.update(B[F],J.ARRAY_BUFFER)}function E(R){let B=R.index,F=R.attributes.position,D=0;if(F===void 0)return;let I=B!==null?B.array.length:F.array.length/3-1,V=new(F.count>=65535?j6:S6)(Math.ceil(I/3)*6,1),_=V.array;if(B!==null){let O=B.array;D=B.version;for(let k=0,T=0;k<I;k+=3){let d=O[k+0],S=O[k+1],g=O[k+2];_[T++]=d,_[T++]=S,_[T++]=S,_[T++]=g,_[T++]=g,_[T++]=d}}else{D=F.version;for(let O=0,k=0;O<I;O+=3){let T=O+0,d=O+1,S=O+2;_[k++]=T,_[k++]=d,_[k++]=d,_[k++]=S,_[k++]=S,_[k++]=T}}V.version=D;let C=K.get(R);if(C)Q.remove(C);K.set(R,V)}function G(R){let B=K.get(R);if(B){let F=R.index;if(F!==null){if(B.version<F.version)E(R)}}else E(R);return K.get(R)}function q(){for(let R in Z){let B=Z[R].deref();if(B!==void 0)X(B)}}return{get:U,update:N,getWireframeAttribute:G,dispose:q}}function bN(J,Q,$){let W;function Z(E){W=E}let K,H;function Y(E){K=E.type,H=E.bytesPerElement}function X(E,G){J.drawElements(W,G,K,E*H),$.update(G,W,1)}function U(E,G,q){if(q===0)return;J.drawElementsInstanced(W,G,K,E*H,q),$.update(G,W,q)}function N(E,G,q){if(q===0)return;Q.get("WEBGL_multi_draw").multiDrawElementsWEBGL(W,G,0,K,E,0,q);let B=0;for(let F=0;F<q;F++)B+=G[F];$.update(B,W,1)}this.setMode=Z,this.setIndex=Y,this.render=X,this.renderInstances=U,this.renderMultiDraw=N}function hN(J){let Q={geometries:0,textures:0},$={frame:0,calls:0,triangles:0,points:0,lines:0};function W(K,H,Y){switch($.calls++,H){case J.TRIANGLES:$.triangles+=Y*(K/3);break;case J.LINES:$.lines+=Y*(K/2);break;case J.LINE_STRIP:$.lines+=Y*(K-1);break;case J.LINE_LOOP:$.lines+=Y*K;break;case J.POINTS:$.points+=Y*K;break;default:y0("WebGLInfo: Unknown draw mode:",H);break}}function Z(){$.calls=0,$.triangles=0,$.points=0,$.lines=0}return{memory:Q,render:$,programs:null,autoReset:!0,reset:Z,update:W}}function xN(J,Q,$){let W=new WeakMap,Z=new GJ;function K(H,Y,X){let U=H.morphTargetInfluences,N=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,E=N!==void 0?N.length:0,G=W.get(Y);if(G===void 0||G.count!==E){let T=function(){O.dispose(),W.delete(Y),Y.removeEventListener("dispose",T)};if(G!==void 0)G.texture.dispose();let q=Y.morphAttributes.position!==void 0,R=Y.morphAttributes.normal!==void 0,B=Y.morphAttributes.color!==void 0,F=Y.morphAttributes.position||[],D=Y.morphAttributes.normal||[],I=Y.morphAttributes.color||[],z=0;if(q===!0)z=1;if(R===!0)z=2;if(B===!0)z=3;let V=Y.attributes.position.count*z,_=1;if(V>Q.maxTextureSize)_=Math.ceil(V/Q.maxTextureSize),V=Q.maxTextureSize;let C=new Float32Array(V*_*4*E),O=new T6(C,V,_,E);O.type=V9,O.needsUpdate=!0;let k=z*4;for(let d=0;d<E;d++){let S=F[d],g=D[d],b=I[d],P=V*_*4*d;for(let x=0;x<S.count;x++){let c=x*k;if(q===!0)Z.fromBufferAttribute(S,x),C[P+c+0]=Z.x,C[P+c+1]=Z.y,C[P+c+2]=Z.z,C[P+c+3]=0;if(R===!0)Z.fromBufferAttribute(g,x),C[P+c+4]=Z.x,C[P+c+5]=Z.y,C[P+c+6]=Z.z,C[P+c+7]=0;if(B===!0)Z.fromBufferAttribute(b,x),C[P+c+8]=Z.x,C[P+c+9]=Z.y,C[P+c+10]=Z.z,C[P+c+11]=b.itemSize===4?Z.w:1}}G={count:E,texture:O,size:new F0(V,_)},W.set(Y,G),Y.addEventListener("dispose",T)}if(H.isInstancedMesh===!0&&H.morphTexture!==null)X.getUniforms().setValue(J,"morphTexture",H.morphTexture,$);else{let q=0;for(let B=0;B<U.length;B++)q+=U[B];let R=Y.morphTargetsRelative?1:1-q;X.getUniforms().setValue(J,"morphTargetBaseInfluence",R),X.getUniforms().setValue(J,"morphTargetInfluences",U)}X.getUniforms().setValue(J,"morphTargetsTexture",G.texture,$),X.getUniforms().setValue(J,"morphTargetsTextureSize",G.size)}return{update:K}}function gN(J,Q,$,W,Z){let K=new WeakMap;function H(U){let N=Z.render.frame,E=U.geometry,G=Q.get(U,E);if(K.get(G)!==N)Q.update(G),K.set(G,N);if(U.isInstancedMesh){if(U.hasEventListener("dispose",X)===!1)U.addEventListener("dispose",X);if(K.get(U)!==N){if($.update(U.instanceMatrix,J.ARRAY_BUFFER),U.instanceColor!==null)$.update(U.instanceColor,J.ARRAY_BUFFER);K.set(U,N)}}if(U.isSkinnedMesh){let q=U.skeleton;if(K.get(q)!==N)q.update(),K.set(q,N)}return G}function Y(){K=new WeakMap}function X(U){let N=U.target;if(N.removeEventListener("dispose",X),W.releaseStatesOfObject(N),$.remove(N.instanceMatrix),N.instanceColor!==null)$.remove(N.instanceColor)}return{update:H,dispose:Y}}var pN={[hQ]:"LINEAR_TONE_MAPPING",[xQ]:"REINHARD_TONE_MAPPING",[gQ]:"CINEON_TONE_MAPPING",[pQ]:"ACES_FILMIC_TONE_MAPPING",[lQ]:"AGX_TONE_MAPPING",[D7]:"NEUTRAL_TONE_MAPPING",[mQ]:"CUSTOM_TONE_MAPPING"};function mN(J,Q,$,W,Z,K){let H=new nJ(Q,$,{type:J,depthBuffer:Z,stencilBuffer:K,samples:W?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),Y=null,X=null,U=null,N=new MJ;N.setAttribute("position",new u0([-1,3,0,-1,-1,0,3,-1,0],3)),N.setAttribute("uv",new u0([0,2,0,0,2,0],2));let E=new n$({uniforms:{tDiffuse:{value:null}},vertexShader:`
\t\t\tprecision highp float;

\t\t\tuniform mat4 modelViewMatrix;
\t\t\tuniform mat4 projectionMatrix;

\t\t\tattribute vec3 position;
\t\t\tattribute vec2 uv;

\t\t\tvarying vec2 vUv;

\t\t\tvoid main() {
\t\t\t\tvUv = uv;
\t\t\t\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
\t\t\t}`,fragmentShader:`
\t\t\tprecision highp float;

\t\t\tuniform sampler2D tDiffuse;

\t\t\tvarying vec2 vUv;

\t\t\t#include <tonemapping_pars_fragment>
\t\t\t#include <colorspace_pars_fragment>

\t\t\tvoid main() {
\t\t\t\tgl_FragColor = texture2D( tDiffuse, vUv );

\t\t\t\t#ifdef LINEAR_TONE_MAPPING
\t\t\t\t\tgl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
\t\t\t\t#elif defined( REINHARD_TONE_MAPPING )
\t\t\t\t\tgl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
\t\t\t\t#elif defined( CINEON_TONE_MAPPING )
\t\t\t\t\tgl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
\t\t\t\t#elif defined( ACES_FILMIC_TONE_MAPPING )
\t\t\t\t\tgl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
\t\t\t\t#elif defined( AGX_TONE_MAPPING )
\t\t\t\t\tgl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
\t\t\t\t#elif defined( NEUTRAL_TONE_MAPPING )
\t\t\t\t\tgl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
\t\t\t\t#elif defined( CUSTOM_TONE_MAPPING )
\t\t\t\t\tgl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
\t\t\t\t#endif

\t\t\t\t#ifdef SRGB_TRANSFER
\t\t\t\t\tgl_FragColor = sRGBTransferOETF( gl_FragColor );
\t\t\t\t#endif
\t\t\t}`,depthTest:!1,depthWrite:!1}),G=new qJ(N,E),q=new a6(-1,1,1,-1,0,1),R=null,B=null,F=!1,D,I=null,z=[],V=!1;this.setSize=function(_,C){if(H.setSize(_,C),Y!==null)Y.setSize(_,C);if(X!==null)X.setSize(_,C);for(let O=0;O<z.length;O++){let k=z[O];if(k.setSize)k.setSize(_,C)}},this.setEffects=function(_){z=_,V=z.length>0&&z[0].isRenderPass===!0;let{width:C,height:O}=H;if(z.length>0&&Y===null)Y=new nJ(C,O,{type:U9,depthBuffer:!1,stencilBuffer:!1}),X=new nJ(C,O,{type:U9,depthBuffer:!1,stencilBuffer:!1});let k=Z===!0&&z.some((T)=>T.needsDepthTexture===!0);if(k!==(H.depthTexture!==null)){if(k===!0&&U===null){if(U=new x9(C,O),K===!0)U.format=b9,U.type=Q8}H.dispose(),H.depthTexture=k?U:null,H.resolveDepthBuffer=k,H.storeMultisampledDepthBuffer=k}for(let T=0;T<z.length;T++){let d=z[T];if(d.setSize)d.setSize(C,O);if(k&&d.needsDepthTexture===!0&&d.setDepthTexture)d.setDepthTexture(U)}},this.begin=function(_,C){if(F)return!1;if(_.toneMapping===X9&&z.length===0)return!1;if(I=C,C!==null){let{width:O,height:k}=C;if(H.width!==O||H.height!==k)this.setSize(O,k)}if(V===!1)_.setRenderTarget(H);return D=_.toneMapping,_.toneMapping=X9,!0},this.hasRenderPass=function(){return V},this.end=function(_,C){_.toneMapping=D,F=!0;let O=H,k=Y;for(let T=0;T<z.length;T++){let d=z[T];if(d.enabled===!1)continue;if(d.render(_,k,O,C),d.needsSwap!==!1)O=k,k=k===Y?X:Y}if(R!==_.outputColorSpace||B!==_.toneMapping){if(R=_.outputColorSpace,B=_.toneMapping,E.defines={},i0.getTransfer(R)===WJ)E.defines.SRGB_TRANSFER="";let T=pN[B];if(T)E.defines[T]="";E.needsUpdate=!0}E.uniforms.tDiffuse.value=O.texture,_.setRenderTarget(I),_.render(G,q),I=null,F=!1},this.isCompositing=function(){return F},this.dispose=function(){if(H.dispose(),Y!==null)Y.dispose();if(X!==null)X.dispose();N.dispose(),E.dispose()}}var rK=new PJ,tK=new x9(1,1),eK=new x6(1),JH=new T6,QH=new f$,$H=new b6,wK=[],SK=[],jK=new Float32Array(16),vK=new Float32Array(9),yK=new Float32Array(4);function c8(J,Q,$){let W=J[0];if(W<=0||W>0)return J;let Z=Q*$,K=wK[Z];if(K===void 0)K=new Float32Array(Z),wK[Z]=K;if(Q!==0){W.toArray(K,0);for(let H=1,Y=0;H!==Q;++H)Y+=$,J[H].toArray(K,Y)}return K}function LJ(J,Q){if(J.length!==Q.length)return!1;for(let $=0,W=J.length;$<W;$++)if(J[$]!==Q[$])return!1;return!0}function VJ(J,Q){for(let $=0,W=Q.length;$<W;$++)J[$]=Q[$]}function JQ(J,Q){let $=SK[Q];if($===void 0)$=new Int32Array(Q),SK[Q]=$;for(let W=0;W!==Q;++W)$[W]=J.allocateTextureUnit();return $}function lN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1f(this.addr,Q),$[0]=Q}function dN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2f(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(LJ($,Q))return;J.uniform2fv(this.addr,Q),VJ($,Q)}}function uN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3f(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else if(Q.r!==void 0){if($[0]!==Q.r||$[1]!==Q.g||$[2]!==Q.b)J.uniform3f(this.addr,Q.r,Q.g,Q.b),$[0]=Q.r,$[1]=Q.g,$[2]=Q.b}else{if(LJ($,Q))return;J.uniform3fv(this.addr,Q),VJ($,Q)}}function cN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4f(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(LJ($,Q))return;J.uniform4fv(this.addr,Q),VJ($,Q)}}function nN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(LJ($,Q))return;J.uniformMatrix2fv(this.addr,!1,Q),VJ($,Q)}else{if(LJ($,W))return;yK.set(W),J.uniformMatrix2fv(this.addr,!1,yK),VJ($,W)}}function sN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(LJ($,Q))return;J.uniformMatrix3fv(this.addr,!1,Q),VJ($,Q)}else{if(LJ($,W))return;vK.set(W),J.uniformMatrix3fv(this.addr,!1,vK),VJ($,W)}}function iN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(LJ($,Q))return;J.uniformMatrix4fv(this.addr,!1,Q),VJ($,Q)}else{if(LJ($,W))return;jK.set(W),J.uniformMatrix4fv(this.addr,!1,jK),VJ($,W)}}function oN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1i(this.addr,Q),$[0]=Q}function aN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2i(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(LJ($,Q))return;J.uniform2iv(this.addr,Q),VJ($,Q)}}function rN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3i(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(LJ($,Q))return;J.uniform3iv(this.addr,Q),VJ($,Q)}}function tN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4i(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(LJ($,Q))return;J.uniform4iv(this.addr,Q),VJ($,Q)}}function eN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1ui(this.addr,Q),$[0]=Q}function JG(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2ui(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(LJ($,Q))return;J.uniform2uiv(this.addr,Q),VJ($,Q)}}function QG(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3ui(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(LJ($,Q))return;J.uniform3uiv(this.addr,Q),VJ($,Q)}}function $G(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4ui(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(LJ($,Q))return;J.uniform4uiv(this.addr,Q),VJ($,Q)}}function QQ(J){if(J.version===0)J.compareFunction=w$,J.needsUpdate=!0;return J}function WG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;let K;if(this.type===J.SAMPLER_2D_SHADOW)K=QQ(tK);else K=rK;$.setTexture2D(Q||K,Z)}function ZG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;$.setTexture3D(Q||QH,Z)}function KG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;let K;if(this.type===J.SAMPLER_CUBE_SHADOW)K=QQ(eK);else K=$H;$.setTextureCube(Q||K,Z)}function HG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;$.setTexture2DArray(Q||JH,Z)}function YG(J){switch(J){case 5126:return lN;case 35664:return dN;case 35665:return uN;case 35666:return cN;case 35674:return nN;case 35675:return sN;case 35676:return iN;case 5124:case 35670:return oN;case 35667:case 35671:return aN;case 35668:case 35672:return rN;case 35669:case 35673:return tN;case 5125:return eN;case 36294:return JG;case 36295:return QG;case 36296:return $G;case 35678:case 36198:case 36298:case 36306:case 35682:return WG;case 35679:case 36299:case 36307:return ZG;case 35680:case 36300:case 36308:case 36293:return KG;case 36289:case 36303:case 36311:case 36292:return HG}}function XG(J,Q){J.uniform1fv(this.addr,Q)}function UG(J,Q){let $=c8(Q,this.size,2);J.uniform2fv(this.addr,$)}function NG(J,Q){let $=c8(Q,this.size,3);J.uniform3fv(this.addr,$)}function GG(J,Q){let $=c8(Q,this.size,4);J.uniform4fv(this.addr,$)}function EG(J,Q){let $=c8(Q,this.size,4);J.uniformMatrix2fv(this.addr,!1,$)}function qG(J,Q){let $=c8(Q,this.size,9);J.uniformMatrix3fv(this.addr,!1,$)}function FG(J,Q){let $=c8(Q,this.size,16);J.uniformMatrix4fv(this.addr,!1,$)}function DG(J,Q){J.uniform1iv(this.addr,Q)}function OG(J,Q){J.uniform2iv(this.addr,Q)}function RG(J,Q){J.uniform3iv(this.addr,Q)}function MG(J,Q){J.uniform4iv(this.addr,Q)}function LG(J,Q){J.uniform1uiv(this.addr,Q)}function VG(J,Q){J.uniform2uiv(this.addr,Q)}function kG(J,Q){J.uniform3uiv(this.addr,Q)}function BG(J,Q){J.uniform4uiv(this.addr,Q)}function zG(J,Q,$){let W=this.cache,Z=Q.length,K=JQ($,Z);if(!LJ(W,K))J.uniform1iv(this.addr,K),VJ(W,K);let H;if(this.type===J.SAMPLER_2D_SHADOW)H=QQ(tK);else H=rK;for(let Y=0;Y!==Z;++Y)$.setTexture2D(Q[Y]||H,K[Y])}function IG(J,Q,$){let W=this.cache,Z=Q.length,K=JQ($,Z);if(!LJ(W,K))J.uniform1iv(this.addr,K),VJ(W,K);for(let H=0;H!==Z;++H)$.setTexture3D(Q[H]||QH,K[H])}function AG(J,Q,$){let W=this.cache,Z=Q.length,K=JQ($,Z);if(!LJ(W,K))J.uniform1iv(this.addr,K),VJ(W,K);let H;if(this.type===J.SAMPLER_CUBE_SHADOW)H=QQ(eK);else H=$H;for(let Y=0;Y!==Z;++Y)$.setTextureCube(Q[Y]||H,K[Y])}function _G(J,Q,$){let W=this.cache,Z=Q.length,K=JQ($,Z);if(!LJ(W,K))J.uniform1iv(this.addr,K),VJ(W,K);for(let H=0;H!==Z;++H)$.setTexture2DArray(Q[H]||JH,K[H])}function PG(J){switch(J){case 5126:return XG;case 35664:return UG;case 35665:return NG;case 35666:return GG;case 35674:return EG;case 35675:return qG;case 35676:return FG;case 5124:case 35670:return DG;case 35667:case 35671:return OG;case 35668:case 35672:return RG;case 35669:case 35673:return MG;case 5125:return LG;case 36294:return VG;case 36295:return kG;case 36296:return BG;case 35678:case 36198:case 36298:case 36306:case 35682:return zG;case 35679:case 36299:case 36307:return IG;case 35680:case 36300:case 36308:case 36293:return AG;case 36289:case 36303:case 36311:case 36292:return _G}}class WH{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.setValue=YG(Q.type)}}class ZH{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.size=Q.size,this.setValue=PG(Q.type)}}class KH{constructor(J){this.id=J,this.seq=[],this.map={}}setValue(J,Q,$){let W=this.seq;for(let Z=0,K=W.length;Z!==K;++Z){let H=W[Z];H.setValue(J,Q[H.id],$)}}}var UW=/(\w+)(\])?(\[|\.)?/g;function fK(J,Q){J.seq.push(Q),J.map[Q.id]=Q}function CG(J,Q,$){let W=J.name,Z=W.length;UW.lastIndex=0;while(!0){let K=UW.exec(W),H=UW.lastIndex,Y=K[1],X=K[2]==="]",U=K[3];if(X)Y=Y|0;if(U===void 0||U==="["&&H+2===Z){fK($,U===void 0?new WH(Y,J,Q):new ZH(Y,J,Q));break}else{let E=$.map[Y];if(E===void 0)E=new KH(Y),fK($,E);$=E}}}class y7{constructor(J,Q){this.seq=[],this.map={};let $=J.getProgramParameter(Q,J.ACTIVE_UNIFORMS);for(let K=0;K<$;++K){let H=J.getActiveUniform(Q,K),Y=J.getUniformLocation(Q,H.name);CG(H,Y,this)}let W=[],Z=[];for(let K of this.seq)if(K.type===J.SAMPLER_2D_SHADOW||K.type===J.SAMPLER_CUBE_SHADOW||K.type===J.SAMPLER_2D_ARRAY_SHADOW)W.push(K);else Z.push(K);if(W.length>0)this.seq=W.concat(Z)}setValue(J,Q,$,W){let Z=this.map[Q];if(Z!==void 0)Z.setValue(J,$,W)}setOptional(J,Q,$){let W=Q[$];if(W!==void 0)this.setValue(J,$,W)}static upload(J,Q,$,W){for(let Z=0,K=Q.length;Z!==K;++Z){let H=Q[Z],Y=$[H.id];if(Y.needsUpdate!==!1)H.setValue(J,Y.value,W)}}static seqWithValue(J,Q){let $=[];for(let W=0,Z=J.length;W!==Z;++W){let K=J[W];if(K.id in Q)$.push(K)}return $}}function bK(J,Q,$){let W=J.createShader(Q);return J.shaderSource(W,$),J.compileShader(W),W}var TG=37297,wG=0;function SG(J,Q){let $=J.split(`
`),W=[],Z=Math.max(Q-6,0),K=Math.min(Q+6,$.length);for(let H=Z;H<K;H++){let Y=H+1;W.push(`${Y===Q?">":" "} ${Y}: ${$[H]}`)}return W.join(`
`)}var hK=new x0;function jG(J){i0._getMatrix(hK,i0.workingColorSpace,J);let Q=`mat3( ${hK.elements.map(($)=>$.toFixed(4))} )`;switch(i0.getTransfer(J)){case P$:return[Q,"LinearTransferOETF"];case WJ:return[Q,"sRGBTransferOETF"];default:return j0("WebGLProgram: Unsupported color space: ",J),[Q,"LinearTransferOETF"]}}function xK(J,Q,$){let W=J.getShaderParameter(Q,J.COMPILE_STATUS),K=(J.getShaderInfoLog(Q)||"").trim();if(W&&K==="")return"";let H=/ERROR: 0:(\d+)/.exec(K);if(H){let Y=parseInt(H[1]);return $.toUpperCase()+`

`+K+`

`+SG(J.getShaderSource(Q),Y)}else return K}function vG(J,Q){let $=jG(Q);return[`vec4 ${J}( vec4 value ) {`,`\treturn ${$[1]}( vec4( ${$[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var yG={[hQ]:"Linear",[xQ]:"Reinhard",[gQ]:"Cineon",[pQ]:"ACESFilmic",[lQ]:"AgX",[D7]:"Neutral",[mQ]:"Custom"};function fG(J,Q){let $=yG[Q];if($===void 0)return j0("WebGLProgram: Unsupported toneMapping:",Q),"vec3 "+J+"( vec3 color ) { return LinearToneMapping( color ); }";return"vec3 "+J+"( vec3 color ) { return "+$+"ToneMapping( color ); }"}var t6=new f;function bG(){i0.getLuminanceCoefficients(t6);let J=t6.x.toFixed(4),Q=t6.y.toFixed(4),$=t6.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`\tconst vec3 weights = vec3( ${J}, ${Q}, ${$} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function hG(J){return[J.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",J.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(v7).join(`
`)}function xG(J){let Q=[];for(let $ in J){let W=J[$];if(W===!1)continue;Q.push("#define "+$+" "+W)}return Q.join(`
`)}function gG(J,Q){let $={},W=J.getProgramParameter(Q,J.ACTIVE_ATTRIBUTES);for(let Z=0;Z<W;Z++){let K=J.getActiveAttrib(Q,Z),H=K.name,Y=1;if(K.type===J.FLOAT_MAT2)Y=2;if(K.type===J.FLOAT_MAT3)Y=3;if(K.type===J.FLOAT_MAT4)Y=4;$[H]={type:K.type,location:J.getAttribLocation(Q,H),locationSize:Y}}return $}function v7(J){return J!==""}function gK(J,Q){let $=Q.numSpotLightShadows+Q.numSpotLightMaps-Q.numSpotLightShadowsWithMaps;return J.replace(/NUM_SUN_LIGHTS/g,Q.numSunLights).replace(/NUM_DIR_LIGHTS/g,Q.numDirLights).replace(/NUM_SPOT_LIGHTS/g,Q.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,Q.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,$).replace(/NUM_RECT_AREA_LIGHTS/g,Q.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,Q.numPointLights).replace(/NUM_HEMI_LIGHTS/g,Q.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,Q.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,Q.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,Q.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,Q.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,Q.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,Q.numLightProbeGrids)}function pK(J,Q){return J.replace(/NUM_CLIPPING_PLANES/g,Q.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,Q.numClippingPlanes-Q.numClipIntersection)}var pG=/^[ \t]*#include +<([\w\d./]+)>/gm;function GW(J){return J.replace(pG,mG)}function mG(J,Q){let $=l0[Q];if($===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+Q+">");return GW($)}var lG=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mK(J){return J.replace(lG,dG)}function dG(J,Q,$,W){let Z="";for(let K=parseInt(Q);K<parseInt($);K++)Z+=W.replace(/\[\s*i\s*\]/g,"[ "+K+" ]").replace(/UNROLLED_LOOP_INDEX/g,K);return Z}function lK(J){let Q=`precision ${J.precision} float;
\tprecision ${J.precision} int;
\tprecision ${J.precision} sampler2D;
\tprecision ${J.precision} samplerCube;
\tprecision ${J.precision} sampler3D;
\tprecision ${J.precision} sampler2DArray;
\tprecision ${J.precision} sampler2DShadow;
\tprecision ${J.precision} samplerCubeShadow;
\tprecision ${J.precision} sampler2DArrayShadow;
\tprecision ${J.precision} isampler2D;
\tprecision ${J.precision} isampler3D;
\tprecision ${J.precision} isamplerCube;
\tprecision ${J.precision} isampler2DArray;
\tprecision ${J.precision} usampler2D;
\tprecision ${J.precision} usampler3D;
\tprecision ${J.precision} usamplerCube;
\tprecision ${J.precision} usampler2DArray;
\t`;if(J.precision==="highp")Q+=`
#define HIGH_PRECISION`;else if(J.precision==="mediump")Q+=`
#define MEDIUM_PRECISION`;else if(J.precision==="lowp")Q+=`
#define LOW_PRECISION`;return Q}var uG={[q7]:"SHADOWMAP_TYPE_PCF",[f8]:"SHADOWMAP_TYPE_VSM"};function cG(J){return uG[J.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var nG={[x8]:"ENVMAP_MODE_REFRACTION"};function sG(J){if(J.envMap===!1)return"ENVMAP_MODE_REFLECTION";return nG[J.envMapMode]||"ENVMAP_MODE_REFLECTION"}var iG={[mZ]:"ENVMAP_BLENDING_MULTIPLY",[lZ]:"ENVMAP_BLENDING_MIX",[dZ]:"ENVMAP_BLENDING_ADD"};function oG(J){if(J.envMap===!1)return"ENVMAP_BLENDING_NONE";return iG[J.combine]||"ENVMAP_BLENDING_NONE"}function aG(J,Q,$,W){let Z=J.getContext(),K=$.defines,H=$.vertexShader,Y=$.fragmentShader,X=cG($),U=$.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",N=sG($),E=oG($),G=hG($),q=xG(K),R=Z.createProgram(),B,F,D=$.glslVersion?"#version "+$.glslVersion+`
`:"";if($.isRawShaderMaterial){if(B=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q].filter(v7).join(`
`),B.length>0)B+=`
`;if(F=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q].filter(v7).join(`
`),F.length>0)F+=`
`}else B=[lK($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q,$.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",$.batching?"#define USE_BATCHING":"",$.batchingColor?"#define USE_BATCHING_COLOR":"",$.instancing?"#define USE_INSTANCING":"",$.instancingColor?"#define USE_INSTANCING_COLOR":"",$.instancingMorph?"#define USE_INSTANCING_MORPH":"",$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.map?"#define USE_MAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+N:"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.displacementMap?"#define USE_DISPLACEMENTMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.mapUv?"#define MAP_UV "+$.mapUv:"",$.alphaMapUv?"#define ALPHAMAP_UV "+$.alphaMapUv:"",$.lightMapUv?"#define LIGHTMAP_UV "+$.lightMapUv:"",$.aoMapUv?"#define AOMAP_UV "+$.aoMapUv:"",$.emissiveMapUv?"#define EMISSIVEMAP_UV "+$.emissiveMapUv:"",$.bumpMapUv?"#define BUMPMAP_UV "+$.bumpMapUv:"",$.normalMapUv?"#define NORMALMAP_UV "+$.normalMapUv:"",$.displacementMapUv?"#define DISPLACEMENTMAP_UV "+$.displacementMapUv:"",$.metalnessMapUv?"#define METALNESSMAP_UV "+$.metalnessMapUv:"",$.roughnessMapUv?"#define ROUGHNESSMAP_UV "+$.roughnessMapUv:"",$.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+$.anisotropyMapUv:"",$.clearcoatMapUv?"#define CLEARCOATMAP_UV "+$.clearcoatMapUv:"",$.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+$.clearcoatNormalMapUv:"",$.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+$.clearcoatRoughnessMapUv:"",$.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+$.diffuseRoughnessMapUv:"",$.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+$.iridescenceMapUv:"",$.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+$.iridescenceThicknessMapUv:"",$.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+$.sheenColorMapUv:"",$.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+$.sheenRoughnessMapUv:"",$.specularMapUv?"#define SPECULARMAP_UV "+$.specularMapUv:"",$.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+$.specularColorMapUv:"",$.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+$.specularIntensityMapUv:"",$.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+$.transmissionMapUv:"",$.thicknessMapUv?"#define THICKNESSMAP_UV "+$.thicknessMapUv:"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexNormals?"#define HAS_NORMAL":"",$.vertexColors?"#define USE_COLOR":"",$.vertexAlphas?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.flatShading?"#define FLAT_SHADED":"",$.skinning?"#define USE_SKINNING":"",$.morphTargets?"#define USE_MORPHTARGETS":"",$.morphNormals&&$.flatShading===!1?"#define USE_MORPHNORMALS":"",$.morphColors?"#define USE_MORPHCOLORS":"",$.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+$.morphTextureStride:"",$.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+$.morphTargetsCount:"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+X:"",$.sizeAttenuation?"#define USE_SIZEATTENUATION":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(v7).join(`
`),F=[lK($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q,$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",$.map?"#define USE_MAP":"",$.matcap?"#define USE_MATCAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+U:"",$.envMap?"#define "+N:"",$.envMap?"#define "+E:"",$.envMapPMREM?"#define ENVMAP_MAX_LOD "+$.envMapMaxLod+".0":"",$.envMapPMREM?"#define ENVMAP_SIZE "+$.envMapSize+".0":"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoat?"#define USE_CLEARCOAT":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.dispersion?"#define USE_DISPERSION":"",$.retroreflection?"#define USE_RETROREFLECTION":"",$.iridescence?"#define USE_IRIDESCENCE":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaTest?"#define USE_ALPHATEST":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.sheen?"#define USE_SHEEN":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexColors||$.instancingColor?"#define USE_COLOR":"",$.vertexAlphas||$.batchingColor?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.gradientMap?"#define USE_GRADIENTMAP":"",$.flatShading?"#define FLAT_SHADED":"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+X:"",$.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",$.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",$.toneMapping!==X9?"#define TONE_MAPPING":"",$.toneMapping!==X9?l0.tonemapping_pars_fragment:"",$.toneMapping!==X9?fG("toneMapping",$.toneMapping):"",$.dithering?"#define DITHERING":"",$.opaque?"#define OPAQUE":"",l0.colorspace_pars_fragment,vG("linearToOutputTexel",$.outputColorSpace),bG(),$.useDepthPacking?"#define DEPTH_PACKING "+$.depthPacking:"",`
`].filter(v7).join(`
`);if(H=GW(H),H=gK(H,$),H=pK(H,$),Y=GW(Y),Y=gK(Y,$),Y=pK(Y,$),H=mK(H),Y=mK(Y),$.isRawShaderMaterial!==!0)D=`#version 300 es
`,B=[G,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+B,F=["#define varying in",$.glslVersion===S$?"":"layout(location = 0) out highp vec4 pc_fragColor;",$.glslVersion===S$?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+F;let I=D+B+H,z=D+F+Y,V=bK(Z,Z.VERTEX_SHADER,I),_=bK(Z,Z.FRAGMENT_SHADER,z);if(Z.attachShader(R,V),Z.attachShader(R,_),$.index0AttributeName!==void 0)Z.bindAttribLocation(R,0,$.index0AttributeName);else if($.hasPositionAttribute===!0)Z.bindAttribLocation(R,0,"position");Z.linkProgram(R);function C(d){if(J.debug.checkShaderErrors){let S=Z.getProgramInfoLog(R)||"",g=Z.getShaderInfoLog(V)||"",b=Z.getShaderInfoLog(_)||"",P=S.trim(),x=g.trim(),c=b.trim(),v=!0,J0=!0;if(Z.getProgramParameter(R,Z.LINK_STATUS)===!1)if(v=!1,typeof J.debug.onShaderError==="function")J.debug.onShaderError(Z,R,V,_);else{let u=xK(Z,V,"vertex"),a=xK(Z,_,"fragment");y0("WebGLProgram: Shader Error "+Z.getError()+" - VALIDATE_STATUS "+Z.getProgramParameter(R,Z.VALIDATE_STATUS)+`

Material Name: `+d.name+`
Material Type: `+d.type+`

Program Info Log: `+P+`
`+u+`
`+a)}else if(P!=="")j0("WebGLProgram: Program Info Log:",P);else if(x===""||c==="")J0=!1;if(J0)d.diagnostics={runnable:v,programLog:P,vertexShader:{log:x,prefix:B},fragmentShader:{log:c,prefix:F}}}Z.deleteShader(V),Z.deleteShader(_),O=new y7(Z,R),k=gG(Z,R)}let O;this.getUniforms=function(){if(O===void 0)C(this);return O};let k;this.getAttributes=function(){if(k===void 0)C(this);return k};let T=$.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(T===!1)T=Z.getProgramParameter(R,TG);return T},this.destroy=function(){W.releaseStatesOfProgram(this),Z.deleteProgram(R),this.program=void 0},this.type=$.shaderType,this.name=$.shaderName,this.id=wG++,this.cacheKey=Q,this.usedTimes=1,this.program=R,this.vertexShader=V,this.fragmentShader=_,this}var rG=0;class HH{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(J,Q,$){let W=this._getShaderCacheForMaterial(J);if(W.has(Q)===!1)W.add(Q),Q.usedTimes++;if(W.has($)===!1)W.add($),$.usedTimes++;return this}remove(J){let Q=this.materialCache.get(J);for(let $ of Q)if($.usedTimes--,$.usedTimes===0)this.shaderCache.delete($.code);return this.materialCache.delete(J),this}getVertexShaderStage(J){return this._getShaderStage(J.vertexShader)}getFragmentShaderStage(J){return this._getShaderStage(J.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(J){let Q=this.materialCache,$=Q.get(J);if($===void 0)$=new Set,Q.set(J,$);return $}_getShaderStage(J){let Q=this.shaderCache,$=Q.get(J);if($===void 0)$=new YH(J),Q.set(J,$);return $}}class YH{constructor(J){this.id=rG++,this.code=J,this.usedTimes=0}}function tG(J){return J===$8||J===A6||J===_6}function eG(J,Q,$,W,Z,K){let H=new w6,Y=new HH,X=new Set,U=[],N=new Map,E=W.logarithmicDepthBuffer,G={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function q(O){if(X.add(O),O===0)return"uv";return`uv${O}`}function R(O,k,T,d,S,g){let b=d.fog,P=S.geometry,x=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?d.environment:null,c=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,v=Q.get(O.envMap||x,c),J0=G[O.type],u=W.precision;if(O.precision!==null){if(u=W.getMaxPrecision(O.precision),u!==O.precision)j0("WebGLProgram.getParameters:",O.precision,"not supported, using",u,"instead.")}let a=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,Q0=a!==void 0?a.length:0,$0=0;if(P.morphAttributes.position!==void 0)$0=1;if(P.morphAttributes.normal!==void 0)$0=2;if(P.morphAttributes.color!==void 0)$0=3;let y,s,H0,V0;if(J0){let M0=G9[J0];y=M0.vertexShader,s=M0.fragmentShader}else{y=O.vertexShader,s=O.fragmentShader;let M0=Y.getVertexShaderStage(O),QJ=Y.getFragmentShaderStage(O);Y.update(O,M0,QJ),H0=M0.id,V0=QJ.id}let k0=J.getRenderTarget(),N0=J.state.buffers.depth.getReversed(),f0=S.isInstancedMesh===!0,A0=S.isBatchedMesh===!0,w0=!!O.map,c0=!!O.matcap,b0=!!v,h0=b0&&v.isPMREMTexture===!0,a0=!!O.aoMap,YJ=!!O.lightMap,DJ=!!O.bumpMap&&O.wireframe===!1,HJ=!!O.normalMap,EJ=!!O.displacementMap,XJ=!!O.emissiveMap,kJ=!!O.metalnessMap,oJ=!!O.roughnessMap,h=O.anisotropy>0,aJ=O.clearcoat>0,JJ=O.diffuseRoughness>0,BJ=O.dispersion>0,D0=O.retroreflectivity>0,ZJ=O.iridescence>0,S0=O.sheen>0,g0=O.transmission>0,CJ=h&&!!O.anisotropyMap,A=aJ&&!!O.clearcoatMap,M=aJ&&!!O.clearcoatNormalMap,p=aJ&&!!O.clearcoatRoughnessMap,W0=JJ&&!!O.diffuseRoughnessMap,e=ZJ&&!!O.iridescenceMap,Y0=ZJ&&!!O.iridescenceThicknessMap,G0=S0&&!!O.sheenColorMap,i=S0&&!!O.sheenRoughnessMap,t=!!O.specularMap,X0=!!O.specularColorMap,w=!!O.specularIntensityMap,r=g0&&!!O.transmissionMap,o=g0&&!!O.thicknessMap,Z0=!!O.gradientMap,K0=!!O.alphaMap,q0=O.alphaTest>0,C0=!!O.alphaHash,P0=!!O.extensions,R0=X9;if(O.toneMapped){if(k0===null||k0.isXRRenderTarget===!0)R0=J.toneMapping}let T0=h0?v.isCompressedCubeTexture?v.image[0].mipmaps:v.mipmaps:null,m0={shaderID:J0,shaderType:O.type,shaderName:O.name,vertexShader:y,fragmentShader:s,defines:O.defines,customVertexShaderID:H0,customFragmentShaderID:V0,isRawShaderMaterial:O.isRawShaderMaterial===!0,glslVersion:O.glslVersion,precision:u,batching:A0,batchingColor:A0&&S._colorsTexture!==null,instancing:f0,instancingColor:f0&&S.instanceColor!==null,instancingMorph:f0&&S.morphTexture!==null,outputColorSpace:k0===null?J.outputColorSpace:k0.isXRRenderTarget===!0?k0.texture.colorSpace:i0.workingColorSpace,alphaToCoverage:!!O.alphaToCoverage,map:w0,matcap:c0,envMap:b0,envMapMode:b0&&v.mapping,envMapPMREM:h0,envMapMaxLod:h0?T0.length-1:null,envMapSize:h0?T0[0].width:null,aoMap:a0,lightMap:YJ,bumpMap:DJ,normalMap:HJ,displacementMap:EJ,emissiveMap:XJ,normalMapObjectSpace:HJ&&O.normalMapType===eZ,normalMapTangentSpace:HJ&&O.normalMapType===A$,packedNormalMap:HJ&&O.normalMapType===A$&&tG(O.normalMap.format),metalnessMap:kJ,roughnessMap:oJ,anisotropy:h,anisotropyMap:CJ,clearcoat:aJ,clearcoatMap:A,clearcoatNormalMap:M,clearcoatRoughnessMap:p,diffuseRoughness:JJ,diffuseRoughnessMap:W0,dispersion:BJ,retroreflection:D0,iridescence:ZJ,iridescenceMap:e,iridescenceThicknessMap:Y0,sheen:S0,sheenColorMap:G0,sheenRoughnessMap:i,specularMap:t,specularColorMap:X0,specularIntensityMap:w,transmission:g0,transmissionMap:r,thicknessMap:o,gradientMap:Z0,opaque:O.transparent===!1&&O.blending===F7&&O.alphaToCoverage===!1,alphaMap:K0,alphaTest:q0,alphaHash:C0,combine:O.combine,mapUv:w0&&q(O.map.channel),aoMapUv:a0&&q(O.aoMap.channel),lightMapUv:YJ&&q(O.lightMap.channel),bumpMapUv:DJ&&q(O.bumpMap.channel),normalMapUv:HJ&&q(O.normalMap.channel),displacementMapUv:EJ&&q(O.displacementMap.channel),emissiveMapUv:XJ&&q(O.emissiveMap.channel),metalnessMapUv:kJ&&q(O.metalnessMap.channel),roughnessMapUv:oJ&&q(O.roughnessMap.channel),anisotropyMapUv:CJ&&q(O.anisotropyMap.channel),clearcoatMapUv:A&&q(O.clearcoatMap.channel),clearcoatNormalMapUv:M&&q(O.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:p&&q(O.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:W0&&q(O.diffuseRoughnessMap.channel),iridescenceMapUv:e&&q(O.iridescenceMap.channel),iridescenceThicknessMapUv:Y0&&q(O.iridescenceThicknessMap.channel),sheenColorMapUv:G0&&q(O.sheenColorMap.channel),sheenRoughnessMapUv:i&&q(O.sheenRoughnessMap.channel),specularMapUv:t&&q(O.specularMap.channel),specularColorMapUv:X0&&q(O.specularColorMap.channel),specularIntensityMapUv:w&&q(O.specularIntensityMap.channel),transmissionMapUv:r&&q(O.transmissionMap.channel),thicknessMapUv:o&&q(O.thicknessMap.channel),alphaMapUv:K0&&q(O.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(HJ||h),vertexNormals:!!P.attributes.normal,vertexColors:O.vertexColors,vertexAlphas:O.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!P.attributes.uv&&(w0||K0),fog:!!b,useFog:O.fog===!0,fogExp2:!!b&&b.isFogExp2,flatShading:O.wireframe===!1&&(O.flatShading===!0||P.attributes.normal===void 0&&HJ===!1&&(O.isMeshLambertMaterial||O.isMeshPhongMaterial||O.isMeshStandardMaterial||O.isMeshPhysicalMaterial)),sizeAttenuation:O.sizeAttenuation===!0,logarithmicDepthBuffer:E,reversedDepthBuffer:N0,skinning:S.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:Q0,morphTextureStride:$0,numSunLights:k.sun.length,numDirLights:k.directional.length,numPointLights:k.point.length,numSpotLights:k.spot.length,numSpotLightMaps:k.spotLightMap.length,numRectAreaLights:k.rectArea.length,numHemiLights:k.hemi.length,numSunLightShadows:k.sunShadowMap.length,numDirLightShadows:k.directionalShadowMap.length,numPointLightShadows:k.pointShadowMap.length,numSpotLightShadows:k.spotShadowMap.length,numSpotLightShadowsWithMaps:k.numSpotLightShadowsWithMaps,numLightProbes:k.numLightProbes,numLightProbeGrids:g.filter((M0)=>M0.texture!==null).length,numClippingPlanes:K.numPlanes,numClipIntersection:K.numIntersection,dithering:O.dithering,shadowMapEnabled:J.shadowMap.enabled&&T.length>0,shadowMapType:J.shadowMap.type,toneMapping:R0,decodeVideoTexture:w0&&O.map.isVideoTexture===!0&&i0.getTransfer(O.map.colorSpace)===WJ,decodeVideoTextureEmissive:XJ&&O.emissiveMap.isVideoTexture===!0&&i0.getTransfer(O.emissiveMap.colorSpace)===WJ,premultipliedAlpha:O.premultipliedAlpha,doubleSided:O.side===gJ,flipSided:O.side===yJ,useDepthPacking:O.depthPacking>=0,depthPacking:O.depthPacking||0,index0AttributeName:O.index0AttributeName,extensionClipCullDistance:P0&&O.extensions.clipCullDistance===!0&&$.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(P0&&O.extensions.multiDraw===!0||A0)&&$.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:$.has("KHR_parallel_shader_compile"),customProgramCacheKey:O.customProgramCacheKey()};return m0.vertexUv1s=X.has(1),m0.vertexUv2s=X.has(2),m0.vertexUv3s=X.has(3),X.clear(),m0}function B(O){let k=[];if(O.shaderID)k.push(O.shaderID);else k.push(O.customVertexShaderID),k.push(O.customFragmentShaderID);if(O.defines!==void 0)for(let T in O.defines)k.push(T),k.push(O.defines[T]);if(O.isRawShaderMaterial===!1)F(k,O),D(k,O),k.push(J.outputColorSpace);return k.push(O.customProgramCacheKey),k.join()}function F(O,k){O.push(k.precision),O.push(k.outputColorSpace),O.push(k.envMapMode),O.push(k.envMapPMREM),O.push(k.envMapMaxLod),O.push(k.envMapSize),O.push(k.mapUv),O.push(k.alphaMapUv),O.push(k.lightMapUv),O.push(k.aoMapUv),O.push(k.bumpMapUv),O.push(k.normalMapUv),O.push(k.displacementMapUv),O.push(k.emissiveMapUv),O.push(k.metalnessMapUv),O.push(k.roughnessMapUv),O.push(k.anisotropyMapUv),O.push(k.clearcoatMapUv),O.push(k.clearcoatNormalMapUv),O.push(k.clearcoatRoughnessMapUv),O.push(k.diffuseRoughnessMapUv),O.push(k.iridescenceMapUv),O.push(k.iridescenceThicknessMapUv),O.push(k.sheenColorMapUv),O.push(k.sheenRoughnessMapUv),O.push(k.specularMapUv),O.push(k.specularColorMapUv),O.push(k.specularIntensityMapUv),O.push(k.transmissionMapUv),O.push(k.thicknessMapUv),O.push(k.combine),O.push(k.fogExp2),O.push(k.sizeAttenuation),O.push(k.morphTargetsCount),O.push(k.numSunLights),O.push(k.numDirLights),O.push(k.numPointLights),O.push(k.numSpotLights),O.push(k.numSpotLightMaps),O.push(k.numHemiLights),O.push(k.numRectAreaLights),O.push(k.numSunLightShadows),O.push(k.numDirLightShadows),O.push(k.numPointLightShadows),O.push(k.numSpotLightShadows),O.push(k.numSpotLightShadowsWithMaps),O.push(k.numLightProbes),O.push(k.numLightProbeGrids),O.push(k.shadowMapType),O.push(k.toneMapping),O.push(k.numClippingPlanes),O.push(k.numClipIntersection),O.push(k.depthPacking)}function D(O,k){if(H.disableAll(),k.instancing)H.enable(0);if(k.instancingColor)H.enable(1);if(k.instancingMorph)H.enable(2);if(k.matcap)H.enable(3);if(k.envMap)H.enable(4);if(k.normalMapObjectSpace)H.enable(5);if(k.normalMapTangentSpace)H.enable(6);if(k.clearcoat)H.enable(7);if(k.iridescence)H.enable(8);if(k.alphaTest)H.enable(9);if(k.vertexColors)H.enable(10);if(k.vertexAlphas)H.enable(11);if(k.vertexUv1s)H.enable(12);if(k.vertexUv2s)H.enable(13);if(k.vertexUv3s)H.enable(14);if(k.vertexTangents)H.enable(15);if(k.anisotropy)H.enable(16);if(k.alphaHash)H.enable(17);if(k.batching)H.enable(18);if(k.dispersion)H.enable(19);if(k.retroreflection)H.enable(24);if(k.diffuseRoughness)H.enable(25);if(k.batchingColor)H.enable(20);if(k.gradientMap)H.enable(21);if(k.packedNormalMap)H.enable(22);if(k.vertexNormals)H.enable(23);if(O.push(H.mask),H.disableAll(),k.fog)H.enable(0);if(k.useFog)H.enable(1);if(k.flatShading)H.enable(2);if(k.logarithmicDepthBuffer)H.enable(3);if(k.reversedDepthBuffer)H.enable(4);if(k.skinning)H.enable(5);if(k.morphTargets)H.enable(6);if(k.morphNormals)H.enable(7);if(k.morphColors)H.enable(8);if(k.premultipliedAlpha)H.enable(9);if(k.shadowMapEnabled)H.enable(10);if(k.doubleSided)H.enable(11);if(k.flipSided)H.enable(12);if(k.useDepthPacking)H.enable(13);if(k.dithering)H.enable(14);if(k.transmission)H.enable(15);if(k.sheen)H.enable(16);if(k.opaque)H.enable(17);if(k.pointsUvs)H.enable(18);if(k.decodeVideoTexture)H.enable(19);if(k.decodeVideoTextureEmissive)H.enable(20);if(k.alphaToCoverage)H.enable(21);if(k.numLightProbeGrids>0)H.enable(22);if(k.hasPositionAttribute)H.enable(23);O.push(H.mask)}function I(O){let k=G[O.type],T;if(k){let d=G9[k];T=LK.clone(d.uniforms)}else T=O.uniforms;return T}function z(O,k){let T=N.get(k);if(T!==void 0)++T.usedTimes;else T=new aG(J,k,O,Z),U.push(T),N.set(k,T);return T}function V(O){if(--O.usedTimes===0){let k=U.indexOf(O);U[k]=U[U.length-1],U.pop(),N.delete(O.cacheKey),O.destroy()}}function _(O){Y.remove(O)}function C(){Y.dispose()}return{getParameters:R,getProgramCacheKey:B,getUniforms:I,acquireProgram:z,releaseProgram:V,releaseShaderCache:_,programs:U,dispose:C}}function J5(){let J=new WeakMap;function Q(H){return J.has(H)}function $(H){let Y=J.get(H);if(Y===void 0)Y={},J.set(H,Y);return Y}function W(H){J.delete(H)}function Z(H,Y,X){J.get(H)[Y]=X}function K(){J=new WeakMap}return{has:Q,get:$,remove:W,update:Z,dispose:K}}function Q5(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.material.id!==Q.material.id)return J.material.id-Q.material.id;else if(J.materialVariant!==Q.materialVariant)return J.materialVariant-Q.materialVariant;else if(J.z!==Q.z)return J.z-Q.z;else return J.id-Q.id}function dK(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.z!==Q.z)return Q.z-J.z;else return J.id-Q.id}function uK(){let J=[],Q=0,$=[],W=[],Z=[];function K(){Q=0,$.length=0,W.length=0,Z.length=0}function H(G){let q=0;if(G.isInstancedMesh)q+=2;if(G.isSkinnedMesh)q+=1;return q}function Y(G,q,R,B,F,D){let I=J[Q];if(I===void 0)I={id:G.id,object:G,geometry:q,material:R,materialVariant:H(G),groupOrder:B,renderOrder:G.renderOrder,z:F,group:D},J[Q]=I;else I.id=G.id,I.object=G,I.geometry=q,I.material=R,I.materialVariant=H(G),I.groupOrder=B,I.renderOrder=G.renderOrder,I.z=F,I.group=D;return Q++,I}function X(G,q,R,B,F,D,I){if(I.reversedDepth===!0)F=-F;let z=Y(G,q,R,B,F,D);if(R.transmission>0)W.push(z);else if(R.transparent===!0)Z.push(z);else $.push(z)}function U(G,q,R,B,F,D){let I=Y(G,q,R,B,F,D);if(R.transmission>0)W.unshift(I);else if(R.transparent===!0)Z.unshift(I);else $.unshift(I)}function N(G,q){if($.length>1)$.sort(G||Q5);if(W.length>1)W.sort(q||dK);if(Z.length>1)Z.sort(q||dK)}function E(){for(let G=Q,q=J.length;G<q;G++){let R=J[G];if(R.id===null)break;R.id=null,R.object=null,R.geometry=null,R.material=null,R.group=null}}return{opaque:$,transmissive:W,transparent:Z,init:K,push:X,unshift:U,finish:E,sort:N}}function $5(){let J=new WeakMap;function Q(W,Z){let K=J.get(W),H;if(K===void 0)H=new uK,J.set(W,[H]);else if(Z>=K.length)H=new uK,K.push(H);else H=K[Z];return H}function $(){J=new WeakMap}return{get:Q,dispose:$}}function W5(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={direction:new f,color:new v0};break;case"SpotLight":$={position:new f,direction:new f,color:new v0,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":$={position:new f,color:new v0,distance:0,decay:0};break;case"HemisphereLight":$={direction:new f,skyColor:new v0,groundColor:new v0};break;case"RectAreaLight":$={color:new v0,position:new f,halfWidth:new f,halfHeight:new f};break}return J[Q.id]=$,$}}}function Z5(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new F0};break;case"SpotLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new F0};break;case"PointLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new F0,shadowCameraNear:1,shadowCameraFar:1000};break}return J[Q.id]=$,$}}}var K5=0;function H5(J,Q){return(Q.castShadow?2:0)-(J.castShadow?2:0)+(Q.map?1:0)-(J.map?1:0)}function Y5(J){let Q=new W5,$=Z5(),W={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let U=0;U<9;U++)W.probe.push(new f);let Z=new f,K=new t0,H=new t0;function Y(U){let N=0,E=0,G=0;for(let g=0;g<9;g++)W.probe[g].set(0,0,0);let q=0,R=0,B=0,F=0,D=0,I=0,z=0,V=0,_=0,C=0,O=0,k=0,T=0,d=0;U.sort(H5);for(let g=0,b=U.length;g<b;g++){let P=U[g],x=P.color,c=P.intensity,v=P.distance,J0=null;if(P.shadow&&P.shadow.map)if(P.shadow.map.texture.format===$8)J0=P.shadow.map.texture;else J0=P.shadow.map.depthTexture||P.shadow.map.texture;if(P.isAmbientLight)N+=x.r*c,E+=x.g*c,G+=x.b*c;else if(P.isLightProbe){for(let u=0;u<9;u++)W.probe[u].addScaledVector(P.sh.coefficients[u],c);d++}else if(P.isSunLight){let u=Q.get(P);if(u.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let a=P.shadow,Q0=$.get(P);Q0.shadowIntensity=a.intensity,Q0.shadowBias=a.bias,Q0.shadowNormalBias=a.normalBias,Q0.shadowRadius=a.radius,Q0.shadowMapSize.copy(a.mapSize).multiply(a.getFrameExtents()),W.sunShadow[R]=Q0,W.sunShadowMap[R]=J0;let $0=a.getViewportCount();for(let y=0;y<$0;y++)W.sunShadowMatrix[B+y]=a.getMatrix(y),W.sunShadowCascade[B+y]=a._cascadeData[y];B+=$0,R++}W.sun[q]=u,q++}else if(P.isDirectionalLight){let u=Q.get(P);if(u.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let a=P.shadow,Q0=$.get(P);Q0.shadowIntensity=a.intensity,Q0.shadowBias=a.bias,Q0.shadowNormalBias=a.normalBias,Q0.shadowRadius=a.radius,Q0.shadowMapSize=a.mapSize,W.directionalShadow[F]=Q0,W.directionalShadowMap[F]=J0,W.directionalShadowMatrix[F]=P.shadow.matrix,_++}W.directional[F]=u,F++}else if(P.isSpotLight){let u=Q.get(P);u.position.setFromMatrixPosition(P.matrixWorld),u.color.copy(x).multiplyScalar(c),u.distance=v,u.coneCos=Math.cos(P.angle),u.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),u.decay=P.decay,W.spot[I]=u;let a=P.shadow;if(P.map){if(W.spotLightMap[k]=P.map,k++,a.updateMatrices(P),P.castShadow)T++}if(W.spotLightMatrix[I]=a.matrix,P.castShadow){let Q0=$.get(P);Q0.shadowIntensity=a.intensity,Q0.shadowBias=a.bias,Q0.shadowNormalBias=a.normalBias,Q0.shadowRadius=a.radius,Q0.shadowMapSize=a.mapSize,W.spotShadow[I]=Q0,W.spotShadowMap[I]=J0,O++}I++}else if(P.isRectAreaLight){let u=Q.get(P);u.color.copy(x).multiplyScalar(c),u.halfWidth.set(P.width*0.5,0,0),u.halfHeight.set(0,P.height*0.5,0),W.rectArea[z]=u,z++}else if(P.isPointLight){let u=Q.get(P);if(u.color.copy(P.color).multiplyScalar(P.intensity),u.distance=P.distance,u.decay=P.decay,P.castShadow){let a=P.shadow,Q0=$.get(P);Q0.shadowIntensity=a.intensity,Q0.shadowBias=a.bias,Q0.shadowNormalBias=a.normalBias,Q0.shadowRadius=a.radius,Q0.shadowMapSize=a.mapSize,Q0.shadowCameraNear=a.camera.near,Q0.shadowCameraFar=a.camera.far,W.pointShadow[D]=Q0,W.pointShadowMap[D]=J0,W.pointShadowMatrix[D]=P.shadow.matrix,C++}W.point[D]=u,D++}else if(P.isHemisphereLight){let u=Q.get(P);u.skyColor.copy(P.color).multiplyScalar(c),u.groundColor.copy(P.groundColor).multiplyScalar(c),W.hemi[V]=u,V++}}if(z>0)if(J.has("OES_texture_float_linear")===!0)W.rectAreaLTC1=O0.LTC_FLOAT_1,W.rectAreaLTC2=O0.LTC_FLOAT_2;else W.rectAreaLTC1=O0.LTC_HALF_1,W.rectAreaLTC2=O0.LTC_HALF_2;W.ambient[0]=N,W.ambient[1]=E,W.ambient[2]=G;let S=W.hash;if(S.sunLength!==q||S.directionalLength!==F||S.pointLength!==D||S.spotLength!==I||S.rectAreaLength!==z||S.hemiLength!==V||S.numSunShadows!==R||S.numDirectionalShadows!==_||S.numPointShadows!==C||S.numSpotShadows!==O||S.numSpotMaps!==k||S.numLightProbes!==d)W.sun.length=q,W.directional.length=F,W.spot.length=I,W.rectArea.length=z,W.point.length=D,W.hemi.length=V,W.sunShadow.length=R,W.sunShadowMap.length=R,W.sunShadowMatrix.length=B,W.sunShadowCascade.length=B,W.directionalShadow.length=_,W.directionalShadowMap.length=_,W.directionalShadowMatrix.length=_,W.pointShadow.length=C,W.pointShadowMap.length=C,W.pointShadowMatrix.length=C,W.spotShadow.length=O,W.spotShadowMap.length=O,W.spotLightMatrix.length=O+k-T,W.spotLightMap.length=k,W.numSpotLightShadowsWithMaps=T,W.numLightProbes=d,S.sunLength=q,S.directionalLength=F,S.pointLength=D,S.spotLength=I,S.rectAreaLength=z,S.hemiLength=V,S.numSunShadows=R,S.numDirectionalShadows=_,S.numPointShadows=C,S.numSpotShadows=O,S.numSpotMaps=k,S.numLightProbes=d,W.version=K5++}function X(U,N){let E=0,G=0,q=0,R=0,B=0,F=0,D=N.matrixWorldInverse;for(let I=0,z=U.length;I<z;I++){let V=U[I];if(V.isSunLight){let _=W.sun[E];_.direction.setFromMatrixPosition(V.matrixWorld),_.direction.transformDirection(D),E++}else if(V.isDirectionalLight){let _=W.directional[G];_.direction.setFromMatrixPosition(V.matrixWorld),Z.setFromMatrixPosition(V.target.matrixWorld),_.direction.sub(Z),_.direction.transformDirection(D),G++}else if(V.isSpotLight){let _=W.spot[R];_.position.setFromMatrixPosition(V.matrixWorld),_.position.applyMatrix4(D),_.direction.setFromMatrixPosition(V.matrixWorld),Z.setFromMatrixPosition(V.target.matrixWorld),_.direction.sub(Z),_.direction.transformDirection(D),R++}else if(V.isRectAreaLight){let _=W.rectArea[B];_.position.setFromMatrixPosition(V.matrixWorld),_.position.applyMatrix4(D),H.identity(),K.copy(V.matrixWorld),K.premultiply(D),H.extractRotation(K),_.halfWidth.set(V.width*0.5,0,0),_.halfHeight.set(0,V.height*0.5,0),_.halfWidth.applyMatrix4(H),_.halfHeight.applyMatrix4(H),B++}else if(V.isPointLight){let _=W.point[q];_.position.setFromMatrixPosition(V.matrixWorld),_.position.applyMatrix4(D),q++}else if(V.isHemisphereLight){let _=W.hemi[F];_.direction.setFromMatrixPosition(V.matrixWorld),_.direction.transformDirection(D),F++}}}return{setup:Y,setupView:X,state:W}}function cK(J){let Q=new Y5(J),$=[],W=[],Z=[];function K(E){N.camera=E,$.length=0,W.length=0,Z.length=0}function H(E){if(E.isLightProbeGrid)Z.push(E);else $.push(E)}function Y(E){W.push(E)}function X(){Q.setup($),Z.sort((E,G)=>E.priority-G.priority||E.id-G.id)}function U(E){Q.setupView($,E)}let N={lightsArray:$,shadowsArray:W,lightProbeGridArray:Z,camera:null,lights:Q,transmissionRenderTarget:{},textureUnits:0};return{init:K,state:N,setupLights:X,setupLightsView:U,pushLight:H,pushShadow:Y}}function X5(J){let Q=new WeakMap;function $(Z,K=0){let H=Q.get(Z),Y;if(H===void 0)Y=new cK(J),Q.set(Z,[Y]);else if(K>=H.length)Y=new cK(J),H.push(Y);else Y=H[K];return Y}function W(){Q=new WeakMap}return{get:$,dispose:W}}var U5=`void main() {
\tgl_Position = vec4( position, 1.0 );
}`,N5=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
\tconst float samples = float( VSM_SAMPLES );
\tfloat mean = 0.0;
\tfloat squared_mean = 0.0;
\tfloat uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
\tfloat uvStart = samples <= 1.0 ? 0.0 : - 1.0;
\tfor ( float i = 0.0; i < samples; i ++ ) {
\t\tfloat uvOffset = uvStart + i * uvStride;
\t\t#ifdef HORIZONTAL_PASS
\t\t\tvec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
\t\t\tmean += distribution.x;
\t\t\tsquared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
\t\t#else
\t\t\tfloat depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
\t\t\tmean += depth;
\t\t\tsquared_mean += depth * depth;
\t\t#endif
\t}
\tmean = mean / samples;
\tsquared_mean = squared_mean / samples;
\tfloat std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
\tgl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,G5=[new f(1,0,0),new f(-1,0,0),new f(0,1,0),new f(0,-1,0),new f(0,0,1),new f(0,0,-1)],E5=[new f(0,-1,0),new f(0,-1,0),new f(0,0,1),new f(0,0,-1),new f(0,-1,0),new f(0,-1,0)],nK=new t0,j7=new f,NW=new f;function q5(J,Q,$){let W=new t9,Z=new F0,K=new F0,H=new GJ,Y=new s$,X=new i$,U={},N=$.maxTextureSize,E={[b8]:yJ,[yJ]:b8,[gJ]:gJ},G=new A9({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new F0},radius:{value:4}},vertexShader:U5,fragmentShader:N5}),q=G.clone();q.defines.HORIZONTAL_PASS=1;let R=new MJ;R.setAttribute("position",new Q9(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let B=new qJ(R,G),F=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=q7;let D=this.type;this.render=function(C,O,k){if(F.enabled===!1)return;if(F.autoUpdate===!1&&F.needsUpdate===!1)return;if(C.length===0)return;if(this.type===O6)j0("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=q7;let T=J.getRenderTarget(),d=J.getActiveCubeFace(),S=J.getActiveMipmapLevel(),g=J.state;if(g.setBlending(J8),g.buffers.depth.getReversed()===!0)g.buffers.color.setClear(0,0,0,0);else g.buffers.color.setClear(1,1,1,1);g.buffers.depth.setTest(!0),g.setScissorTest(!1);let b=D!==this.type;if(b)O.traverse(function(P){if(P.material)if(Array.isArray(P.material))P.material.forEach((x)=>x.needsUpdate=!0);else P.material.needsUpdate=!0});for(let P=0,x=C.length;P<x;P++){let c=C[P],v=c.shadow;if(v===void 0){j0("WebGLShadowMap:",c,"has no shadow.");continue}if(v.autoUpdate===!1&&v.needsUpdate===!1)continue;Z.copy(v.mapSize);let J0=v.getFrameExtents();if(Z.multiply(J0),K.copy(v.mapSize),Z.x>N||Z.y>N){if(Z.x>N)K.x=Math.floor(N/J0.x),Z.x=K.x*J0.x,v.mapSize.x=K.x;if(Z.y>N)K.y=Math.floor(N/J0.y),Z.y=K.y*J0.y,v.mapSize.y=K.y}let u=J.state.buffers.depth.getReversed();if(v.camera._reversedDepth=u,v.map===null||b===!0){if(v.map!==null){if(v.map.depthTexture!==null)v.map.depthTexture.dispose(),v.map.depthTexture=null;v.map.dispose()}if(this.type===f8){if(c.isPointLight){j0("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}v.map=new nJ(Z.x,Z.y,{format:$8,type:U9,minFilter:cJ,magFilter:cJ,generateMipmaps:!1}),v.map.texture.name=c.name+".shadowMap",v.map.depthTexture=new x9(Z.x,Z.y,V9),v.map.depthTexture.name=c.name+".shadowMapDepth",v.map.depthTexture.format=g8,v.map.depthTexture.compareFunction=null,v.map.depthTexture.minFilter=v9,v.map.depthTexture.magFilter=v9}else{if(c.isPointLight)v.map=new e6(Z.x),v.map.depthTexture=new x6(Z.x,f9);else v.map=new nJ(Z.x,Z.y),v.map.depthTexture=new x9(Z.x,Z.y,f9);if(v.map.depthTexture.name=c.name+".shadowMap",v.map.depthTexture.format=g8,this.type===q7)v.map.depthTexture.compareFunction=u?T$:C$,v.map.depthTexture.minFilter=cJ,v.map.depthTexture.magFilter=cJ;else v.map.depthTexture.compareFunction=null,v.map.depthTexture.minFilter=v9,v.map.depthTexture.magFilter=v9}v.camera.updateProjectionMatrix()}if(v.map.isWebGLCubeRenderTarget!==!0&&(v.map.width!==Z.x||v.map.height!==Z.y))v.map.setSize(Z.x,Z.y);let a=v.map.isWebGLCubeRenderTarget?6:v.getViewportCount();if(c.isPointLight!==!0)v.updateMatrices(c,k);let Q0=(v.camera.layers.mask&4294967294)!==0?v.camera.layers:k.layers;for(let $0=0;$0<a;$0++){let y=v.getCamera($0);if(c.isPointLight){let{camera:s,matrix:H0}=v,V0=c.distance||s.far;if(V0!==s.far)s.far=V0,s.updateProjectionMatrix();j7.setFromMatrixPosition(c.matrixWorld),s.position.copy(j7),NW.copy(s.position),NW.add(G5[$0]),s.up.copy(E5[$0]),s.lookAt(NW),s.updateMatrixWorld(),H0.makeTranslation(-j7.x,-j7.y,-j7.z),nK.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),v._frustum.setFromProjectionMatrix(nK,s.coordinateSystem,s.reversedDepth)}if(v.map.isWebGLCubeRenderTarget)J.setRenderTarget(v.map,$0),J.clear();else{if($0===0)J.setRenderTarget(v.map),J.clear();let s=v.getViewport($0);H.set(K.x*s.x,K.y*s.y,K.x*s.z,K.y*s.w),g.viewport(H)}W=v.getFrustum($0),V(O,k,y,c,Q0,this.type)}if(v.isPointLightShadow!==!0&&this.type===f8)I(v,k);v.needsUpdate=!1}D=this.type,F.needsUpdate=!1,J.setRenderTarget(T,d,S)};function I(C,O){let k=Q.update(B);if(G.defines.VSM_SAMPLES!==C.blurSamples)G.defines.VSM_SAMPLES=C.blurSamples,q.defines.VSM_SAMPLES=C.blurSamples,G.needsUpdate=!0,q.needsUpdate=!0;if(C.mapPass===null)C.mapPass=new nJ(Z.x,Z.y,{format:$8,type:U9});else if(C.mapPass.width!==C.map.width||C.mapPass.height!==C.map.height)C.mapPass.setSize(C.map.width,C.map.height);G.uniforms.shadow_pass.value=C.map.depthTexture,G.uniforms.resolution.value.set(C.map.width,C.map.height),G.uniforms.radius.value=C.radius,J.setRenderTarget(C.mapPass),J.clear(),J.renderBufferDirect(O,null,k,G,B,null),q.uniforms.shadow_pass.value=C.mapPass.texture,q.uniforms.resolution.value.set(C.map.width,C.map.height),q.uniforms.radius.value=C.radius,J.setRenderTarget(C.map),J.clear(),J.renderBufferDirect(O,null,k,q,B,null)}function z(C,O,k,T){let d=null,S=k.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(S!==void 0)d=S;else if(d=k.isPointLight===!0?X:Y,J.localClippingEnabled&&O.clipShadows===!0&&Array.isArray(O.clippingPlanes)&&O.clippingPlanes.length!==0||O.displacementMap&&O.displacementScale!==0||O.alphaMap&&O.alphaTest>0||O.map&&O.alphaTest>0||O.alphaToCoverage===!0){let g=d.uuid,b=O.uuid,P=U[g];if(P===void 0)P={},U[g]=P;let x=P[b];if(x===void 0)x=d.clone(),P[b]=x,O.addEventListener("dispose",_);d=x}if(d.visible=O.visible,d.wireframe=O.wireframe,T===f8)d.side=O.shadowSide!==null?O.shadowSide:O.side;else d.side=O.shadowSide!==null?O.shadowSide:E[O.side];if(d.alphaMap=O.alphaMap,d.alphaTest=O.alphaToCoverage===!0?0.5:O.alphaTest,d.map=O.map,d.clipShadows=O.clipShadows,d.clippingPlanes=O.clippingPlanes,d.clipIntersection=O.clipIntersection,d.displacementMap=O.displacementMap,d.displacementScale=O.displacementScale,d.displacementBias=O.displacementBias,d.wireframeLinewidth=O.wireframeLinewidth,d.linewidth=O.linewidth,k.isPointLight===!0&&d.isMeshDistanceMaterial===!0){let g=J.properties.get(d);g.light=k}return d}function V(C,O,k,T,d,S){if(C.visible===!1)return;if(C.layers.test(d)&&(C.isMesh||C.isLine||C.isPoints)){if((C.castShadow||C.receiveShadow&&S===f8)&&(!C.frustumCulled||C.intersectsFrustum(W))){C.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,C.matrixWorld);let P=Q.update(C),x=C.material;if(Array.isArray(x)){let c=P.groups;for(let v=0,J0=c.length;v<J0;v++){let u=c[v],a=x[u.materialIndex];if(a&&a.visible){let Q0=z(C,a,T,S);C.onBeforeShadow(J,C,O,k,P,Q0,u),J.renderBufferDirect(k,null,P,Q0,C,u),C.onAfterShadow(J,C,O,k,P,Q0,u)}}}else if(x.visible){let c=z(C,x,T,S);C.onBeforeShadow(J,C,O,k,P,c,null),J.renderBufferDirect(k,null,P,c,C,null),C.onAfterShadow(J,C,O,k,P,c,null)}}}let b=C.children;for(let P=0,x=b.length;P<x;P++)V(b[P],O,k,T,d,S)}function _(C){C.target.removeEventListener("dispose",_);for(let k in U){let T=U[k],d=C.target.uuid;if(d in T)T[d].dispose(),delete T[d]}}}function F5(J,Q){function $(){let w=!1,r=new GJ,o=null,Z0=new GJ(0,0,0,0);return{setMask:function(K0){if(o!==K0&&!w)J.colorMask(K0,K0,K0,K0),o=K0},setLocked:function(K0){w=K0},setClear:function(K0,q0,C0,P0,R0){if(R0===!0)K0*=P0,q0*=P0,C0*=P0;if(r.set(K0,q0,C0,P0),Z0.equals(r)===!1)J.clearColor(K0,q0,C0,P0),Z0.copy(r)},reset:function(){w=!1,o=null,Z0.set(-1,0,0,0)}}}function W(){let w=!1,r=!1,o=null,Z0=null,K0=null;return{setReversed:function(q0){if(r!==q0){let C0=Q.get("EXT_clip_control");if(q0)C0.clipControlEXT(C0.LOWER_LEFT_EXT,C0.ZERO_TO_ONE_EXT);else C0.clipControlEXT(C0.LOWER_LEFT_EXT,C0.NEGATIVE_ONE_TO_ONE_EXT);r=q0;let P0=K0;K0=null,this.setClear(P0)}},getReversed:function(){return r},setTest:function(q0){if(q0)N0(J.DEPTH_TEST);else f0(J.DEPTH_TEST)},setMask:function(q0){if(o!==q0&&!w)J.depthMask(q0),o=q0},setFunc:function(q0){if(r)q0=XK[q0];if(Z0!==q0){switch(q0){case yZ:J.depthFunc(J.NEVER);break;case fZ:J.depthFunc(J.ALWAYS);break;case bZ:J.depthFunc(J.LESS);break;case bQ:J.depthFunc(J.LEQUAL);break;case hZ:J.depthFunc(J.EQUAL);break;case xZ:J.depthFunc(J.GEQUAL);break;case gZ:J.depthFunc(J.GREATER);break;case pZ:J.depthFunc(J.NOTEQUAL);break;default:J.depthFunc(J.LEQUAL)}Z0=q0}},setLocked:function(q0){w=q0},setClear:function(q0){if(K0!==q0){if(K0=q0,r)q0=1-q0;J.clearDepth(q0)}},reset:function(){w=!1,o=null,Z0=null,K0=null,r=!1}}}function Z(){let w=!1,r=null,o=null,Z0=null,K0=null,q0=null,C0=null,P0=null,R0=null;return{setTest:function(T0){if(!w)if(T0)N0(J.STENCIL_TEST);else f0(J.STENCIL_TEST)},setMask:function(T0){if(r!==T0&&!w)J.stencilMask(T0),r=T0},setFunc:function(T0,m0,M0){if(o!==T0||Z0!==m0||K0!==M0)J.stencilFunc(T0,m0,M0),o=T0,Z0=m0,K0=M0},setOp:function(T0,m0,M0){if(q0!==T0||C0!==m0||P0!==M0)J.stencilOp(T0,m0,M0),q0=T0,C0=m0,P0=M0},setLocked:function(T0){w=T0},setClear:function(T0){if(R0!==T0)J.clearStencil(T0),R0=T0},reset:function(){w=!1,r=null,o=null,Z0=null,K0=null,q0=null,C0=null,P0=null,R0=null}}}let K=new $,H=new W,Y=new Z,X={},U=new WeakMap,N={},E={},G={},q=new WeakMap,R=[],B=null,F=!1,D=null,I=null,z=null,V=null,_=null,C=null,O=null,k=new v0(0,0,0),T=0,d=!1,S=null,g=null,b=null,P=null,x=null,c=J.getParameter(J.MAX_COMBINED_TEXTURE_IMAGE_UNITS),v=!1,J0=0,u=J.getParameter(J.VERSION);if(u.indexOf("WebGL")!==-1)J0=parseFloat(/^WebGL (\d)/.exec(u)[1]),v=J0>=1;else if(u.indexOf("OpenGL ES")!==-1)J0=parseFloat(/^OpenGL ES (\d)/.exec(u)[1]),v=J0>=2;let a=null,Q0={},$0=J.getParameter(J.SCISSOR_BOX),y=J.getParameter(J.VIEWPORT),s=new GJ().fromArray($0),H0=new GJ().fromArray(y);function V0(w,r,o,Z0){let K0=new Uint8Array(4),q0=J.createTexture();J.bindTexture(w,q0),J.texParameteri(w,J.TEXTURE_MIN_FILTER,J.NEAREST),J.texParameteri(w,J.TEXTURE_MAG_FILTER,J.NEAREST);for(let C0=0;C0<o;C0++)if(w===J.TEXTURE_3D||w===J.TEXTURE_2D_ARRAY)J.texImage3D(r,0,J.RGBA,1,1,Z0,0,J.RGBA,J.UNSIGNED_BYTE,K0);else J.texImage2D(r+C0,0,J.RGBA,1,1,0,J.RGBA,J.UNSIGNED_BYTE,K0);return q0}let k0={};k0[J.TEXTURE_2D]=V0(J.TEXTURE_2D,J.TEXTURE_2D,1),k0[J.TEXTURE_CUBE_MAP]=V0(J.TEXTURE_CUBE_MAP,J.TEXTURE_CUBE_MAP_POSITIVE_X,6),k0[J.TEXTURE_2D_ARRAY]=V0(J.TEXTURE_2D_ARRAY,J.TEXTURE_2D_ARRAY,1,1),k0[J.TEXTURE_3D]=V0(J.TEXTURE_3D,J.TEXTURE_3D,1,1),K.setClear(0,0,0,1),H.setClear(1),Y.setClear(0),N0(J.DEPTH_TEST),H.setFunc(bQ),DJ(!1),HJ(jQ),N0(J.CULL_FACE),a0(J8);function N0(w){if(N[w]!==!0)J.enable(w),N[w]=!0}function f0(w){if(N[w]!==!1)J.disable(w),N[w]=!1}function A0(w,r){if(G[w]!==r){if(J.bindFramebuffer(w,r),G[w]=r,w===J.DRAW_FRAMEBUFFER)G[J.FRAMEBUFFER]=r;if(w===J.FRAMEBUFFER)G[J.DRAW_FRAMEBUFFER]=r;return!0}return!1}function w0(w,r){let o=R,Z0=!1;if(w){if(o=q.get(r),o===void 0)o=[],q.set(r,o);let K0=w.textures;if(o.length!==K0.length||o[0]!==J.COLOR_ATTACHMENT0){for(let q0=0,C0=K0.length;q0<C0;q0++)o[q0]=J.COLOR_ATTACHMENT0+q0;o.length=K0.length,Z0=!0}}else if(o[0]!==J.BACK)o[0]=J.BACK,Z0=!0;if(Z0)J.drawBuffers(o)}function c0(w){if(B!==w)return J.useProgram(w),B=w,!0;return!1}let b0={[h8]:J.FUNC_ADD,[DZ]:J.FUNC_SUBTRACT,[OZ]:J.FUNC_REVERSE_SUBTRACT};b0[RZ]=J.MIN,b0[MZ]=J.MAX;let h0={[LZ]:J.ZERO,[VZ]:J.ONE,[kZ]:J.SRC_COLOR,[zZ]:J.SRC_ALPHA,[TZ]:J.SRC_ALPHA_SATURATE,[PZ]:J.DST_COLOR,[AZ]:J.DST_ALPHA,[BZ]:J.ONE_MINUS_SRC_COLOR,[IZ]:J.ONE_MINUS_SRC_ALPHA,[CZ]:J.ONE_MINUS_DST_COLOR,[_Z]:J.ONE_MINUS_DST_ALPHA,[wZ]:J.CONSTANT_COLOR,[SZ]:J.ONE_MINUS_CONSTANT_COLOR,[jZ]:J.CONSTANT_ALPHA,[vZ]:J.ONE_MINUS_CONSTANT_ALPHA};function a0(w,r,o,Z0,K0,q0,C0,P0,R0,T0){if(w===J8){if(F===!0)f0(J.BLEND),F=!1;return}if(F===!1)N0(J.BLEND),F=!0;if(w!==FZ){if(w!==D||T0!==d){if(I!==h8||_!==h8)J.blendEquation(J.FUNC_ADD),I=h8,_=h8;if(T0)switch(w){case F7:J.blendFuncSeparate(J.ONE,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case vQ:J.blendFunc(J.ONE,J.ONE);break;case yQ:J.blendFuncSeparate(J.ZERO,J.ONE_MINUS_SRC_COLOR,J.ZERO,J.ONE);break;case fQ:J.blendFuncSeparate(J.DST_COLOR,J.ONE_MINUS_SRC_ALPHA,J.ZERO,J.ONE);break;default:y0("WebGLState: Invalid blending: ",w);break}else switch(w){case F7:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case vQ:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE,J.ONE,J.ONE);break;case yQ:y0("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case fQ:y0("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:y0("WebGLState: Invalid blending: ",w);break}z=null,V=null,C=null,O=null,k.set(0,0,0),T=0,D=w,d=T0}return}if(K0=K0||r,q0=q0||o,C0=C0||Z0,r!==I||K0!==_)J.blendEquationSeparate(b0[r],b0[K0]),I=r,_=K0;if(o!==z||Z0!==V||q0!==C||C0!==O)J.blendFuncSeparate(h0[o],h0[Z0],h0[q0],h0[C0]),z=o,V=Z0,C=q0,O=C0;if(P0.equals(k)===!1||R0!==T)J.blendColor(P0.r,P0.g,P0.b,R0),k.copy(P0),T=R0;D=w,d=!1}function YJ(w,r){w.side===gJ?f0(J.CULL_FACE):N0(J.CULL_FACE);let o=w.side===yJ;if(r)o=!o;DJ(o),w.blending===F7&&w.transparent===!1?a0(J8):a0(w.blending,w.blendEquation,w.blendSrc,w.blendDst,w.blendEquationAlpha,w.blendSrcAlpha,w.blendDstAlpha,w.blendColor,w.blendAlpha,w.premultipliedAlpha),H.setFunc(w.depthFunc),H.setTest(w.depthTest),H.setMask(w.depthWrite),K.setMask(w.colorWrite);let Z0=w.stencilWrite;if(Y.setTest(Z0),Z0)Y.setMask(w.stencilWriteMask),Y.setFunc(w.stencilFunc,w.stencilRef,w.stencilFuncMask),Y.setOp(w.stencilFail,w.stencilZFail,w.stencilZPass);XJ(w.polygonOffset,w.polygonOffsetFactor,w.polygonOffsetUnits),w.alphaToCoverage===!0?N0(J.SAMPLE_ALPHA_TO_COVERAGE):f0(J.SAMPLE_ALPHA_TO_COVERAGE)}function DJ(w){if(S!==w){if(w)J.frontFace(J.CW);else J.frontFace(J.CCW);S=w}}function HJ(w){if(w!==EZ){if(N0(J.CULL_FACE),w!==g)if(w===jQ)J.cullFace(J.BACK);else if(w===qZ)J.cullFace(J.FRONT);else J.cullFace(J.FRONT_AND_BACK)}else f0(J.CULL_FACE);g=w}function EJ(w){if(w!==b){if(v)J.lineWidth(w);b=w}}function XJ(w,r,o){if(w){if(N0(J.POLYGON_OFFSET_FILL),P!==r||x!==o){if(P=r,x=o,H.getReversed())r=-r,o=-o;J.polygonOffset(r,o)}}else f0(J.POLYGON_OFFSET_FILL)}function kJ(w){if(w)N0(J.SCISSOR_TEST);else f0(J.SCISSOR_TEST)}function oJ(w){if(w===void 0)w=J.TEXTURE0+c-1;if(a!==w)J.activeTexture(w),a=w}function h(w,r,o){if(o===void 0)if(a===null)o=J.TEXTURE0+c-1;else o=a;let Z0=Q0[o];if(Z0===void 0)Z0={type:void 0,texture:void 0},Q0[o]=Z0;if(Z0.type!==w||Z0.texture!==r){if(a!==o)J.activeTexture(o),a=o;J.bindTexture(w,r||k0[w]),Z0.type=w,Z0.texture=r}}function aJ(){let w=Q0[a];if(w!==void 0&&w.type!==void 0)J.bindTexture(w.type,null),w.type=void 0,w.texture=void 0}function JJ(){try{J.compressedTexImage2D(...arguments)}catch(w){y0("WebGLState:",w)}}function BJ(){try{J.compressedTexImage3D(...arguments)}catch(w){y0("WebGLState:",w)}}function D0(){try{J.texSubImage2D(...arguments)}catch(w){y0("WebGLState:",w)}}function ZJ(){try{J.texSubImage3D(...arguments)}catch(w){y0("WebGLState:",w)}}function S0(){try{J.compressedTexSubImage2D(...arguments)}catch(w){y0("WebGLState:",w)}}function g0(){try{J.compressedTexSubImage3D(...arguments)}catch(w){y0("WebGLState:",w)}}function CJ(){try{J.texStorage2D(...arguments)}catch(w){y0("WebGLState:",w)}}function A(){try{J.texStorage3D(...arguments)}catch(w){y0("WebGLState:",w)}}function M(){try{J.texImage2D(...arguments)}catch(w){y0("WebGLState:",w)}}function p(){try{J.texImage3D(...arguments)}catch(w){y0("WebGLState:",w)}}function W0(w){if(E[w]!==void 0)return E[w];else return J.getParameter(w)}function e(w,r){if(E[w]!==r)J.pixelStorei(w,r),E[w]=r}function Y0(w){if(s.equals(w)===!1)J.scissor(w.x,w.y,w.z,w.w),s.copy(w)}function G0(w){if(H0.equals(w)===!1)J.viewport(w.x,w.y,w.z,w.w),H0.copy(w)}function i(w,r){let o=U.get(r);if(o===void 0)o=new WeakMap,U.set(r,o);let Z0=o.get(w);if(Z0===void 0)Z0=J.getUniformBlockIndex(r,w.name),J.uniformBlockBinding(r,Z0,Z0),o.set(w,Z0)}function t(w,r,o){let K0=U.get(r).get(w);if(X[K0]!==o)J.bindBufferBase(J.UNIFORM_BUFFER,K0,o),X[K0]=o}function X0(){J.disable(J.BLEND),J.disable(J.CULL_FACE),J.disable(J.DEPTH_TEST),J.disable(J.POLYGON_OFFSET_FILL),J.disable(J.SCISSOR_TEST),J.disable(J.STENCIL_TEST),J.disable(J.SAMPLE_ALPHA_TO_COVERAGE),J.blendEquation(J.FUNC_ADD),J.blendFunc(J.ONE,J.ZERO),J.blendFuncSeparate(J.ONE,J.ZERO,J.ONE,J.ZERO),J.blendColor(0,0,0,0),J.colorMask(!0,!0,!0,!0),J.clearColor(0,0,0,0),J.depthMask(!0),J.depthFunc(J.LESS),H.setReversed(!1),J.clearDepth(1),J.stencilMask(4294967295),J.stencilFunc(J.ALWAYS,0,4294967295),J.stencilOp(J.KEEP,J.KEEP,J.KEEP),J.clearStencil(0),J.cullFace(J.BACK),J.frontFace(J.CCW),J.polygonOffset(0,0),J.activeTexture(J.TEXTURE0),J.bindFramebuffer(J.FRAMEBUFFER,null),J.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),J.bindFramebuffer(J.READ_FRAMEBUFFER,null),J.useProgram(null),J.lineWidth(1),J.scissor(0,0,J.canvas.width,J.canvas.height),J.viewport(0,0,J.canvas.width,J.canvas.height),J.pixelStorei(J.PACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,!1),J.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),J.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,J.BROWSER_DEFAULT_WEBGL),J.pixelStorei(J.PACK_ROW_LENGTH,0),J.pixelStorei(J.PACK_SKIP_PIXELS,0),J.pixelStorei(J.PACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_ROW_LENGTH,0),J.pixelStorei(J.UNPACK_IMAGE_HEIGHT,0),J.pixelStorei(J.UNPACK_SKIP_PIXELS,0),J.pixelStorei(J.UNPACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_SKIP_IMAGES,0),N={},E={},a=null,Q0={},G={},X={},q=new WeakMap,R=[],B=null,F=!1,D=null,I=null,z=null,V=null,_=null,C=null,O=null,k=new v0(0,0,0),T=0,d=!1,S=null,g=null,b=null,P=null,x=null,s.set(0,0,J.canvas.width,J.canvas.height),H0.set(0,0,J.canvas.width,J.canvas.height),K.reset(),H.reset(),Y.reset()}return{buffers:{color:K,depth:H,stencil:Y},enable:N0,disable:f0,bindFramebuffer:A0,drawBuffers:w0,useProgram:c0,setBlending:a0,setMaterial:YJ,setFlipSided:DJ,setCullFace:HJ,setLineWidth:EJ,setPolygonOffset:XJ,setScissorTest:kJ,activeTexture:oJ,bindTexture:h,unbindTexture:aJ,compressedTexImage2D:JJ,compressedTexImage3D:BJ,texImage2D:M,texImage3D:p,pixelStorei:e,getParameter:W0,updateUBOMapping:i,uniformBlockBinding:t,texStorage2D:CJ,texStorage3D:A,texSubImage2D:D0,texSubImage3D:ZJ,compressedTexSubImage2D:S0,compressedTexSubImage3D:g0,scissor:Y0,viewport:G0,reset:X0}}function D5(J,Q,$,W,Z,K,H){let Y=Q.has("WEBGL_multisampled_render_to_texture")?Q.get("WEBGL_multisampled_render_to_texture"):null,X=typeof navigator==="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),U=new F0,N=new WeakMap,E=new Set,G,q=new WeakMap,R=new Set,B=new FinalizationRegistry((A)=>R.delete(A)),F=!1;try{F=typeof OffscreenCanvas!=="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(A){}function D(A,M){return F?new OffscreenCanvas(A,M):Y7("canvas")}function I(A,M,p){let W0=1,e=CJ(A);if(e.width>p||e.height>p)W0=p/Math.max(e.width,e.height);if(W0<1)if(typeof HTMLImageElement!=="undefined"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&A instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&A instanceof ImageBitmap||typeof VideoFrame!=="undefined"&&A instanceof VideoFrame){let Y0=Math.floor(W0*e.width),G0=Math.floor(W0*e.height);if(G===void 0)G=D(Y0,G0);let i=M?D(Y0,G0):G;return i.width=Y0,i.height=G0,i.getContext("2d").drawImage(A,0,0,Y0,G0),j0("WebGLRenderer: Texture has been resized from ("+e.width+"x"+e.height+") to ("+Y0+"x"+G0+")."),i}else{if("data"in A)j0("WebGLRenderer: Image in DataTexture is too big ("+e.width+"x"+e.height+").");return A}return A}function z(A){return A.generateMipmaps}function V(A){J.generateMipmap(A)}function _(A){if(A.isWebGLCubeRenderTarget)return J.TEXTURE_CUBE_MAP;if(A.isWebGL3DRenderTarget)return J.TEXTURE_3D;if(A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture)return J.TEXTURE_2D_ARRAY;return J.TEXTURE_2D}function C(A,M,p,W0,e,Y0=!1){if(A!==null){if(J[A]!==void 0)return J[A];j0("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let G0;if(W0){if(G0=Q.get("EXT_texture_norm16"),!G0)j0("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let i=M;if(M===J.RED){if(p===J.FLOAT)i=J.R32F;if(p===J.HALF_FLOAT)i=J.R16F;if(p===J.UNSIGNED_BYTE)i=J.R8;if(p===J.UNSIGNED_SHORT&&G0)i=G0.R16_EXT;if(p===J.SHORT&&G0)i=G0.R16_SNORM_EXT}if(M===J.RED_INTEGER){if(p===J.UNSIGNED_BYTE)i=J.R8UI;if(p===J.UNSIGNED_SHORT)i=J.R16UI;if(p===J.UNSIGNED_INT)i=J.R32UI;if(p===J.BYTE)i=J.R8I;if(p===J.SHORT)i=J.R16I;if(p===J.INT)i=J.R32I}if(M===J.RG){if(p===J.FLOAT)i=J.RG32F;if(p===J.HALF_FLOAT)i=J.RG16F;if(p===J.UNSIGNED_BYTE)i=J.RG8;if(p===J.UNSIGNED_SHORT&&G0)i=G0.RG16_EXT;if(p===J.SHORT&&G0)i=G0.RG16_SNORM_EXT}if(M===J.RG_INTEGER){if(p===J.UNSIGNED_BYTE)i=J.RG8UI;if(p===J.UNSIGNED_SHORT)i=J.RG16UI;if(p===J.UNSIGNED_INT)i=J.RG32UI;if(p===J.BYTE)i=J.RG8I;if(p===J.SHORT)i=J.RG16I;if(p===J.INT)i=J.RG32I}if(M===J.RGB_INTEGER){if(p===J.UNSIGNED_BYTE)i=J.RGB8UI;if(p===J.UNSIGNED_SHORT)i=J.RGB16UI;if(p===J.UNSIGNED_INT)i=J.RGB32UI;if(p===J.BYTE)i=J.RGB8I;if(p===J.SHORT)i=J.RGB16I;if(p===J.INT)i=J.RGB32I}if(M===J.RGBA_INTEGER){if(p===J.UNSIGNED_BYTE)i=J.RGBA8UI;if(p===J.UNSIGNED_SHORT)i=J.RGBA16UI;if(p===J.UNSIGNED_INT)i=J.RGBA32UI;if(p===J.BYTE)i=J.RGBA8I;if(p===J.SHORT)i=J.RGBA16I;if(p===J.INT)i=J.RGBA32I}if(M===J.RGB){if(p===J.UNSIGNED_SHORT&&G0)i=G0.RGB16_EXT;if(p===J.SHORT&&G0)i=G0.RGB16_SNORM_EXT;if(p===J.UNSIGNED_INT_5_9_9_9_REV)i=J.RGB9_E5;if(p===J.UNSIGNED_INT_10F_11F_11F_REV)i=J.R11F_G11F_B10F}if(M===J.RGBA){let t=Y0?P$:i0.getTransfer(e);if(p===J.FLOAT)i=J.RGBA32F;if(p===J.HALF_FLOAT)i=J.RGBA16F;if(p===J.UNSIGNED_BYTE)i=t===WJ?J.SRGB8_ALPHA8:J.RGBA8;if(p===J.UNSIGNED_SHORT&&G0)i=G0.RGBA16_EXT;if(p===J.SHORT&&G0)i=G0.RGBA16_SNORM_EXT;if(p===J.UNSIGNED_SHORT_4_4_4_4)i=J.RGBA4;if(p===J.UNSIGNED_SHORT_5_5_5_1)i=J.RGB5_A1}if(i===J.R16F||i===J.R32F||i===J.RG16F||i===J.RG32F||i===J.RGBA16F||i===J.RGBA32F)Q.get("EXT_color_buffer_float");return i}function O(A,M){let p;if(A){if(M===null||M===f9||M===Q8)p=J.DEPTH24_STENCIL8;else if(M===V9)p=J.DEPTH32F_STENCIL8;else if(M===L7)p=J.DEPTH24_STENCIL8,j0("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(M===null||M===f9||M===Q8)p=J.DEPTH_COMPONENT24;else if(M===V9)p=J.DEPTH_COMPONENT32F;else if(M===L7)p=J.DEPTH_COMPONENT16;return p}function k(A,M){if(z(A)===!0||A.isFramebufferTexture&&A.minFilter!==v9&&A.minFilter!==cJ)return Math.log2(Math.max(M.width,M.height))+1;else if(A.mipmaps.length>0)return A.mipmaps.length;else if(A.isCompressedTexture&&Array.isArray(A.image))return M.mipmaps.length;else return 1}function T(A){let M=new WeakRef(A);W.get(A).__ref=M,R.add(M),B.register(A,M,M)}function d(A){let M=W.get(A).__ref;if(M===void 0)return;R.delete(M),B.unregister(M)}function S(A){b(A.target)}function g(A){P(A.target)}function b(A){if(A.removeEventListener("dispose",S),d(A),c(A),A.isVideoTexture)N.delete(A);if(A.isHTMLTexture)E.delete(A)}function P(A){A.removeEventListener("dispose",g),d(A),J0(A)}function x(){for(let A of R){let M=A.deref();if(M===void 0)continue;if(M.isRenderTarget===!0)P(M);else b(M)}R.clear(),E.clear()}function c(A){let M=W.get(A);if(M.__webglInit===void 0)return;let p=A.source,W0=q.get(p);if(W0){let e=W0[M.__cacheKey];if(e.usedTimes--,e.usedTimes===0)v(A);if(Object.keys(W0).length===0)q.delete(p)}W.remove(A)}function v(A){let M=W.get(A);J.deleteTexture(M.__webglTexture);let p=A.source,W0=q.get(p);delete W0[M.__cacheKey],H.memory.textures--}function J0(A){let M=W.get(A);if(M.__depthDisposeCallback)M.__depthDisposeCallback();let p=A.depthTexture;if(p&&p.renderTarget===A)b(p);if(A.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(M.__webglFramebuffer[e]))for(let Y0=0;Y0<M.__webglFramebuffer[e].length;Y0++)J.deleteFramebuffer(M.__webglFramebuffer[e][Y0]);else J.deleteFramebuffer(M.__webglFramebuffer[e]);if(M.__webglDepthbuffer)J.deleteRenderbuffer(M.__webglDepthbuffer[e])}else{if(Array.isArray(M.__webglFramebuffer))for(let e=0;e<M.__webglFramebuffer.length;e++)J.deleteFramebuffer(M.__webglFramebuffer[e]);else J.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer)J.deleteRenderbuffer(M.__webglDepthbuffer);if(M.__webglMultisampledFramebuffer)J.deleteFramebuffer(M.__webglMultisampledFramebuffer);if(M.__webglColorRenderbuffer){for(let e=0;e<M.__webglColorRenderbuffer.length;e++)if(M.__webglColorRenderbuffer[e])J.deleteRenderbuffer(M.__webglColorRenderbuffer[e])}if(M.__webglDepthRenderbuffer)J.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let W0=A.textures;for(let e=0,Y0=W0.length;e<Y0;e++){let G0=W.get(W0[e]);if(G0.__webglTexture)J.deleteTexture(G0.__webglTexture),H.memory.textures--;W.remove(W0[e])}W.remove(A)}let u=0;function a(){u=0}function Q0(){return u}function $0(A){u=A}function y(){let A=u;if(A>=Z.maxTextures)j0("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+Z.maxTextures);return u+=1,A}function s(A){let M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.mipmapsAutoUpdate),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function H0(A,M){let p=W.get(A);if(A.isVideoTexture)S0(A);if(A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&p.__version!==A.version){let W0=A.image;if(W0===null)j0("WebGLRenderer: Texture marked for update but no image data found.");else if(W0.complete===!1)j0("WebGLRenderer: Texture marked for update but image is incomplete");else{YJ(p,A,M);return}}else if(A.isExternalTexture)p.__webglTexture=A.sourceTexture?A.sourceTexture:null;$.bindTexture(J.TEXTURE_2D,p.__webglTexture,J.TEXTURE0+M)}function V0(A,M){let p=W.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&p.__version!==A.version){YJ(p,A,M);return}else if(A.isExternalTexture)p.__webglTexture=A.sourceTexture?A.sourceTexture:null;$.bindTexture(J.TEXTURE_2D_ARRAY,p.__webglTexture,J.TEXTURE0+M)}function k0(A,M){let p=W.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&p.__version!==A.version){YJ(p,A,M);return}$.bindTexture(J.TEXTURE_3D,p.__webglTexture,J.TEXTURE0+M)}function N0(A,M){let p=W.get(A);if(A.version>0&&p.__version!==A.version){DJ(p,A,M);return}$.bindTexture(J.TEXTURE_CUBE_MAP,p.__webglTexture,J.TEXTURE0+M)}let f0={[R7]:J.REPEAT,[L6]:J.CLAMP_TO_EDGE,[uZ]:J.MIRRORED_REPEAT},A0={[v9]:J.NEAREST,[cZ]:J.NEAREST_MIPMAP_NEAREST,[M7]:J.NEAREST_MIPMAP_LINEAR,[cJ]:J.LINEAR,[V6]:J.LINEAR_MIPMAP_NEAREST,[y9]:J.LINEAR_MIPMAP_LINEAR},w0={[JK]:J.NEVER,[w$]:J.ALWAYS,[QK]:J.LESS,[C$]:J.LEQUAL,[$K]:J.EQUAL,[T$]:J.GEQUAL,[WK]:J.GREATER,[ZK]:J.NOTEQUAL};function c0(A,M){if(M.type===V9&&Q.has("OES_texture_float_linear")===!1&&(M.magFilter===cJ||M.magFilter===V6||M.magFilter===M7||M.magFilter===y9||M.minFilter===cJ||M.minFilter===V6||M.minFilter===M7||M.minFilter===y9))j0("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");if(J.texParameteri(A,J.TEXTURE_WRAP_S,f0[M.wrapS]),J.texParameteri(A,J.TEXTURE_WRAP_T,f0[M.wrapT]),A===J.TEXTURE_3D||A===J.TEXTURE_2D_ARRAY)J.texParameteri(A,J.TEXTURE_WRAP_R,f0[M.wrapR]);if(J.texParameteri(A,J.TEXTURE_MAG_FILTER,A0[M.magFilter]),J.texParameteri(A,J.TEXTURE_MIN_FILTER,A0[M.minFilter]),M.compareFunction)J.texParameteri(A,J.TEXTURE_COMPARE_MODE,J.COMPARE_REF_TO_TEXTURE),J.texParameteri(A,J.TEXTURE_COMPARE_FUNC,w0[M.compareFunction]);if(Q.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===v9)return;if(M.minFilter!==M7&&M.minFilter!==y9)return;if(M.type===V9&&Q.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||W.get(M).__currentAnisotropy){let p=Q.get("EXT_texture_filter_anisotropic");J.texParameterf(A,p.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,Z.getMaxAnisotropy())),W.get(M).__currentAnisotropy=M.anisotropy}}}function b0(A,M){let p=!1;if(A.__webglInit===void 0)A.__webglInit=!0,M.addEventListener("dispose",S),T(M);let W0=M.source,e=q.get(W0);if(e===void 0)e={},q.set(W0,e);let Y0=s(M);if(Y0!==A.__cacheKey){if(e[Y0]===void 0)e[Y0]={texture:J.createTexture(),usedTimes:0},H.memory.textures++,p=!0;e[Y0].usedTimes++;let G0=e[A.__cacheKey];if(G0!==void 0){if(e[A.__cacheKey].usedTimes--,G0.usedTimes===0)v(M)}A.__cacheKey=Y0,A.__webglTexture=e[Y0].texture}return p}function h0(A,M,p){return Math.floor(Math.floor(A/p)/M)}function a0(A,M,p,W0){let Y0=A.updateRanges;if(Y0.length===0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,M.width,M.height,p,W0,M.data);else{Y0.sort((w,r)=>w.start-r.start);let G0=0;for(let w=1;w<Y0.length;w++){let r=Y0[G0],o=Y0[w],Z0=r.start+r.count,K0=h0(o.start,M.width,4),q0=h0(r.start,M.width,4);if(o.start<=Z0+1&&K0===q0&&h0(o.start+o.count-1,M.width,4)===K0)r.count=Math.max(r.count,o.start+o.count-r.start);else++G0,Y0[G0]=o}Y0.length=G0+1;let i=$.getParameter(J.UNPACK_ROW_LENGTH),t=$.getParameter(J.UNPACK_SKIP_PIXELS),X0=$.getParameter(J.UNPACK_SKIP_ROWS);$.pixelStorei(J.UNPACK_ROW_LENGTH,M.width);for(let w=0,r=Y0.length;w<r;w++){let o=Y0[w],Z0=Math.floor(o.start/4),K0=Math.ceil(o.count/4),q0=Z0%M.width,C0=Math.floor(Z0/M.width),P0=K0,R0=1;$.pixelStorei(J.UNPACK_SKIP_PIXELS,q0),$.pixelStorei(J.UNPACK_SKIP_ROWS,C0),$.texSubImage2D(J.TEXTURE_2D,0,q0,C0,P0,1,p,W0,M.data)}A.clearUpdateRanges(),$.pixelStorei(J.UNPACK_ROW_LENGTH,i),$.pixelStorei(J.UNPACK_SKIP_PIXELS,t),$.pixelStorei(J.UNPACK_SKIP_ROWS,X0)}}function YJ(A,M,p){let W0=J.TEXTURE_2D;if(M.isDataArrayTexture||M.isCompressedArrayTexture)W0=J.TEXTURE_2D_ARRAY;if(M.isData3DTexture)W0=J.TEXTURE_3D;let e=b0(A,M),Y0=M.source;$.bindTexture(W0,A.__webglTexture,J.TEXTURE0+p);let G0=W.get(Y0);if(Y0.version!==G0.__version||e===!0){if($.activeTexture(J.TEXTURE0+p),(typeof ImageBitmap!=="undefined"&&M.image instanceof ImageBitmap)===!1){let R0=i0.getPrimaries(i0.workingColorSpace),T0=M.colorSpace===W8?null:i0.getPrimaries(M.colorSpace),m0=M.colorSpace===W8||R0===T0?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,M.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,m0)}$.pixelStorei(J.UNPACK_ALIGNMENT,M.unpackAlignment);let t=I(M.image,!1,Z.maxTextureSize);t=g0(M,t);let X0=K.convert(M.format,M.colorSpace),w=K.convert(M.type),r=C(M.internalFormat,X0,w,M.normalized,M.colorSpace,M.isVideoTexture);c0(W0,M);let o,Z0=M.mipmaps,K0=M.isVideoTexture!==!0,q0=G0.__version===void 0||e===!0,C0=Y0.dataReady,P0=k(M,t);if(M.isDepthTexture){if(r=O(M.format===b9,M.type),q0)if(K0)$.texStorage2D(J.TEXTURE_2D,1,r,t.width,t.height);else $.texImage2D(J.TEXTURE_2D,0,r,t.width,t.height,0,X0,w,null)}else if(M.isDataTexture)if(Z0.length>0){if(K0&&q0)$.texStorage2D(J.TEXTURE_2D,P0,r,Z0[0].width,Z0[0].height);for(let R0=0,T0=Z0.length;R0<T0;R0++)if(o=Z0[R0],K0){if(C0)$.texSubImage2D(J.TEXTURE_2D,R0,0,0,o.width,o.height,X0,w,o.data)}else $.texImage2D(J.TEXTURE_2D,R0,r,o.width,o.height,0,X0,w,o.data);M.generateMipmaps=!1}else if(K0){if(q0)$.texStorage2D(J.TEXTURE_2D,P0,r,t.width,t.height);if(C0)a0(M,t,X0,w)}else $.texImage2D(J.TEXTURE_2D,0,r,t.width,t.height,0,X0,w,t.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){if(K0&&q0)$.texStorage3D(J.TEXTURE_2D_ARRAY,P0,r,Z0[0].width,Z0[0].height,t.depth);for(let R0=0,T0=Z0.length;R0<T0;R0++)if(o=Z0[R0],M.format!==k9)if(X0!==null)if(K0){if(C0)if(M.layerUpdates.size>0){let m0=XW(o.width,o.height,M.format,M.type);for(let M0 of M.layerUpdates){let QJ=o.data.subarray(M0*m0/o.data.BYTES_PER_ELEMENT,(M0+1)*m0/o.data.BYTES_PER_ELEMENT);$.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,R0,0,0,M0,o.width,o.height,1,X0,QJ)}}else $.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,R0,0,0,0,o.width,o.height,t.depth,X0,o.data)}else $.compressedTexImage3D(J.TEXTURE_2D_ARRAY,R0,r,o.width,o.height,t.depth,0,o.data,0,0);else j0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(K0){if(C0)$.texSubImage3D(J.TEXTURE_2D_ARRAY,R0,0,0,0,o.width,o.height,t.depth,X0,w,o.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,R0,r,o.width,o.height,t.depth,0,X0,w,o.data);if(M.layerUpdates.size>0)M.clearLayerUpdates()}else{if(K0&&q0)$.texStorage2D(J.TEXTURE_2D,P0,r,Z0[0].width,Z0[0].height);for(let R0=0,T0=Z0.length;R0<T0;R0++)if(o=Z0[R0],M.format!==k9)if(X0!==null)if(K0){if(C0)$.compressedTexSubImage2D(J.TEXTURE_2D,R0,0,0,o.width,o.height,X0,o.data)}else $.compressedTexImage2D(J.TEXTURE_2D,R0,r,o.width,o.height,0,o.data);else j0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(K0){if(C0)$.texSubImage2D(J.TEXTURE_2D,R0,0,0,o.width,o.height,X0,w,o.data)}else $.texImage2D(J.TEXTURE_2D,R0,r,o.width,o.height,0,X0,w,o.data)}else if(M.isDataArrayTexture)if(K0){if(q0)$.texStorage3D(J.TEXTURE_2D_ARRAY,P0,r,t.width,t.height,t.depth);if(C0)if(M.layerUpdates.size>0){let R0=XW(t.width,t.height,M.format,M.type);for(let T0 of M.layerUpdates){let m0=t.data.subarray(T0*R0/t.data.BYTES_PER_ELEMENT,(T0+1)*R0/t.data.BYTES_PER_ELEMENT);$.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,T0,t.width,t.height,1,X0,w,m0)}M.clearLayerUpdates()}else $.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,X0,w,t.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,0,r,t.width,t.height,t.depth,0,X0,w,t.data);else if(M.isData3DTexture)if(K0){if(q0)$.texStorage3D(J.TEXTURE_3D,P0,r,t.width,t.height,t.depth);if(C0)$.texSubImage3D(J.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,X0,w,t.data)}else $.texImage3D(J.TEXTURE_3D,0,r,t.width,t.height,t.depth,0,X0,w,t.data);else if(M.isFramebufferTexture){if(q0)if(K0)$.texStorage2D(J.TEXTURE_2D,P0,r,t.width,t.height);else{let{width:R0,height:T0}=t;for(let m0=0;m0<P0;m0++)$.texImage2D(J.TEXTURE_2D,m0,r,R0,T0,0,X0,w,null),R0>>=1,T0>>=1}}else if(M.isHTMLTexture){if("texElementImage2D"in J){let R0=J.canvas;if(!R0.hasAttribute("layoutsubtree"))R0.setAttribute("layoutsubtree","true");if(t.parentNode!==R0){R0.appendChild(t),E.add(M),R0.onpaint=(T0)=>{let m0=T0.changedElements;for(let M0 of E)if(m0.includes(M0.image))M0.needsUpdate=!0},R0.requestPaint();return}if(J.texElementImage2D.length===3)J.texElementImage2D(J.TEXTURE_2D,J.RGBA8,t);else{let{RGBA:m0,RGBA:M0,UNSIGNED_BYTE:QJ}=J;J.texElementImage2D(J.TEXTURE_2D,0,m0,M0,QJ,t)}J.texParameteri(J.TEXTURE_2D,J.TEXTURE_MIN_FILTER,J.LINEAR),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_S,J.CLAMP_TO_EDGE),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_T,J.CLAMP_TO_EDGE)}}else if(Z0.length>0){if(K0&&q0){let R0=CJ(Z0[0]);$.texStorage2D(J.TEXTURE_2D,P0,r,R0.width,R0.height)}for(let R0=0,T0=Z0.length;R0<T0;R0++)if(o=Z0[R0],K0){if(C0)$.texSubImage2D(J.TEXTURE_2D,R0,0,0,X0,w,o)}else $.texImage2D(J.TEXTURE_2D,R0,r,X0,w,o);M.generateMipmaps=!1}else if(K0){if(q0){let R0=CJ(t);$.texStorage2D(J.TEXTURE_2D,P0,r,R0.width,R0.height)}if(C0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,X0,w,t)}else $.texImage2D(J.TEXTURE_2D,0,r,X0,w,t);if(z(M)&&M.mipmapsAutoUpdate===!0)V(W0);if(G0.__version=Y0.version,M.onUpdate)M.onUpdate(M)}A.__version=M.version}function DJ(A,M,p){if(M.image.length!==6)return;let W0=b0(A,M),e=M.source;$.bindTexture(J.TEXTURE_CUBE_MAP,A.__webglTexture,J.TEXTURE0+p);let Y0=W.get(e);if(e.version!==Y0.__version||W0===!0){$.activeTexture(J.TEXTURE0+p);let G0=i0.getPrimaries(i0.workingColorSpace),i=M.colorSpace===W8?null:i0.getPrimaries(M.colorSpace),t=M.colorSpace===W8||G0===i?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,M.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),$.pixelStorei(J.UNPACK_ALIGNMENT,M.unpackAlignment),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,t);let X0=M.isCompressedTexture||M.image[0].isCompressedTexture,w=M.image[0]&&M.image[0].isDataTexture,r=[];for(let M0=0;M0<6;M0++){if(!X0&&!w)r[M0]=I(M.image[M0],!0,Z.maxCubemapSize);else r[M0]=w?M.image[M0].image:M.image[M0];r[M0]=g0(M,r[M0])}let o=r[0],Z0=K.convert(M.format,M.colorSpace),K0=K.convert(M.type),q0=C(M.internalFormat,Z0,K0,M.normalized,M.colorSpace),C0=M.isVideoTexture!==!0,P0=Y0.__version===void 0||W0===!0,R0=e.dataReady,T0=k(M,o);c0(J.TEXTURE_CUBE_MAP,M);let m0;if(M.isDepthTexture){if(q0=O(M.format===b9,M.type),P0)if(C0)$.texStorage2D(J.TEXTURE_CUBE_MAP,1,q0,o.width,o.height);else for(let M0=0;M0<6;M0++)$.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,q0,o.width,o.height,0,Z0,K0,null)}else if(X0){if(C0&&P0)$.texStorage2D(J.TEXTURE_CUBE_MAP,T0,q0,o.width,o.height);for(let M0=0;M0<6;M0++){m0=r[M0].mipmaps;for(let QJ=0;QJ<m0.length;QJ++){let zJ=m0[QJ];if(M.format!==k9)if(Z0!==null)if(C0){if(R0)$.compressedTexSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,0,0,zJ.width,zJ.height,Z0,zJ.data)}else $.compressedTexImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,q0,zJ.width,zJ.height,0,zJ.data);else j0("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,0,0,zJ.width,zJ.height,Z0,K0,zJ.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,q0,zJ.width,zJ.height,0,Z0,K0,zJ.data)}}}else{if(m0=M.mipmaps,C0&&P0){if(m0.length>0)T0++;let M0=CJ(r[0]);$.texStorage2D(J.TEXTURE_CUBE_MAP,T0,q0,M0.width,M0.height)}for(let M0=0;M0<6;M0++)if(w){if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,0,0,r[M0].width,r[M0].height,Z0,K0,r[M0].data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,q0,r[M0].width,r[M0].height,0,Z0,K0,r[M0].data);for(let QJ=0;QJ<m0.length;QJ++){let E9=m0[QJ].image[M0].image;if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,0,0,E9.width,E9.height,Z0,K0,E9.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,q0,E9.width,E9.height,0,Z0,K0,E9.data)}}else{if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,0,0,Z0,K0,r[M0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,q0,Z0,K0,r[M0]);for(let QJ=0;QJ<m0.length;QJ++){let zJ=m0[QJ];if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,0,0,Z0,K0,zJ.image[M0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,q0,Z0,K0,zJ.image[M0])}}}if(z(M)&&M.mipmapsAutoUpdate===!0)V(J.TEXTURE_CUBE_MAP);if(Y0.__version=e.version,M.onUpdate)M.onUpdate(M)}A.__version=M.version}function HJ(A,M,p,W0,e,Y0){let G0=K.convert(p.format,p.colorSpace),i=K.convert(p.type),t=C(p.internalFormat,G0,i,p.normalized,p.colorSpace),X0=W.get(M),w=W.get(p);if(w.__renderTarget=M,!X0.__hasExternalTextures){let r=Math.max(1,M.width>>Y0),o=Math.max(1,M.height>>Y0);if(e===J.TEXTURE_3D||e===J.TEXTURE_2D_ARRAY)$.texImage3D(e,Y0,t,r,o,M.depth,0,G0,i,null);else $.texImage2D(e,Y0,t,r,o,0,G0,i,null)}if($.bindFramebuffer(J.FRAMEBUFFER,A),ZJ(M))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,W0,e,w.__webglTexture,0,D0(M));else if(e===J.TEXTURE_2D||e>=J.TEXTURE_CUBE_MAP_POSITIVE_X&&e<=J.TEXTURE_CUBE_MAP_NEGATIVE_Z)J.framebufferTexture2D(J.FRAMEBUFFER,W0,e,w.__webglTexture,Y0);$.bindFramebuffer(J.FRAMEBUFFER,null)}function EJ(A,M,p){if(J.bindRenderbuffer(J.RENDERBUFFER,A),M.depthBuffer){let W0=M.depthTexture,e=W0&&W0.isDepthTexture?W0.type:null,Y0=O(M.stencilBuffer,e),G0=M.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(ZJ(M))Y.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,D0(M),Y0,M.width,M.height);else if(p)J.renderbufferStorageMultisample(J.RENDERBUFFER,D0(M),Y0,M.width,M.height);else J.renderbufferStorage(J.RENDERBUFFER,Y0,M.width,M.height);J.framebufferRenderbuffer(J.FRAMEBUFFER,G0,J.RENDERBUFFER,A)}else{let W0=M.textures;for(let e=0;e<W0.length;e++){let Y0=W0[e],G0=K.convert(Y0.format,Y0.colorSpace),i=K.convert(Y0.type),t=C(Y0.internalFormat,G0,i,Y0.normalized,Y0.colorSpace);if(ZJ(M))Y.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,D0(M),t,M.width,M.height);else if(p)J.renderbufferStorageMultisample(J.RENDERBUFFER,D0(M),t,M.width,M.height);else J.renderbufferStorage(J.RENDERBUFFER,t,M.width,M.height)}}J.bindRenderbuffer(J.RENDERBUFFER,null)}function XJ(A,M,p){let W0=M.isWebGLCubeRenderTarget===!0;if($.bindFramebuffer(J.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let e=W.get(M.depthTexture);e.__renderTarget=M;let Y0=W0?M.depthTexture.image[0]:M.depthTexture.image;if(!e.__webglTexture||Y0.width!==M.width||Y0.height!==M.height)Y0.width=M.width,Y0.height=M.height,M.depthTexture.needsUpdate=!0;if(W0)N0(M.depthTexture,0);else H0(M.depthTexture,0);let G0=e.__webglTexture,i=D0(M),t=W0?J.TEXTURE_CUBE_MAP_POSITIVE_X+p:J.TEXTURE_2D,X0=M.depthTexture.format===b9?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(M.depthTexture.format===g8)if(ZJ(M))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,X0,t,G0,0,i);else J.framebufferTexture2D(J.FRAMEBUFFER,X0,t,G0,0);else if(M.depthTexture.format===b9)if(ZJ(M))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,X0,t,G0,0,i);else J.framebufferTexture2D(J.FRAMEBUFFER,X0,t,G0,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function kJ(A){let M=W.get(A),p=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){let W0=A.depthTexture;if(M.__depthDisposeCallback)M.__depthDisposeCallback();if(W0){let e=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,W0.removeEventListener("dispose",e)};W0.addEventListener("dispose",e),M.__depthDisposeCallback=e}M.__boundDepthTexture=W0}if(A.depthTexture&&!M.__autoAllocateDepthBuffer)if(p)for(let W0=0;W0<6;W0++)XJ(M.__webglFramebuffer[W0],A,W0);else if(A.texture.mipmaps.length>0)XJ(M.__webglFramebuffer[0],A,0);else XJ(M.__webglFramebuffer,A,0);else if(p){M.__webglDepthbuffer=[];for(let W0=0;W0<6;W0++)if($.bindFramebuffer(J.FRAMEBUFFER,M.__webglFramebuffer[W0]),M.__webglDepthbuffer[W0]===void 0)M.__webglDepthbuffer[W0]=J.createRenderbuffer(),EJ(M.__webglDepthbuffer[W0],A,!1);else{let e=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,Y0=M.__webglDepthbuffer[W0];J.bindRenderbuffer(J.RENDERBUFFER,Y0),J.framebufferRenderbuffer(J.FRAMEBUFFER,e,J.RENDERBUFFER,Y0)}}else{if(A.texture.mipmaps.length>0)$.bindFramebuffer(J.FRAMEBUFFER,M.__webglFramebuffer[0]);else $.bindFramebuffer(J.FRAMEBUFFER,M.__webglFramebuffer);if(M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=J.createRenderbuffer(),EJ(M.__webglDepthbuffer,A,!1);else{let e=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,Y0=M.__webglDepthbuffer;J.bindRenderbuffer(J.RENDERBUFFER,Y0),J.framebufferRenderbuffer(J.FRAMEBUFFER,e,J.RENDERBUFFER,Y0)}}$.bindFramebuffer(J.FRAMEBUFFER,null)}function oJ(A,M,p){let W0=W.get(A);if(M!==void 0)HJ(W0.__webglFramebuffer,A,A.texture,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,0);if(p!==void 0)kJ(A)}function h(A){let M=A.texture,p=W.get(A),W0=W.get(M);A.addEventListener("dispose",g),T(A);let e=A.textures,Y0=A.isWebGLCubeRenderTarget===!0,G0=e.length>1;if(!G0){if(W0.__webglTexture===void 0)W0.__webglTexture=J.createTexture();W0.__version=M.version,H.memory.textures++}if(Y0){p.__webglFramebuffer=[];for(let i=0;i<6;i++)if(M.mipmaps.length>0){p.__webglFramebuffer[i]=[];for(let t=0;t<M.mipmaps.length;t++)p.__webglFramebuffer[i][t]=J.createFramebuffer()}else p.__webglFramebuffer[i]=J.createFramebuffer()}else{if(M.mipmaps.length>0){p.__webglFramebuffer=[];for(let i=0;i<M.mipmaps.length;i++)p.__webglFramebuffer[i]=J.createFramebuffer()}else p.__webglFramebuffer=J.createFramebuffer();if(G0)for(let i=0,t=e.length;i<t;i++){let X0=W.get(e[i]);if(X0.__webglTexture===void 0)X0.__webglTexture=J.createTexture(),H.memory.textures++}if(A.samples>0&&ZJ(A)===!1){p.__webglMultisampledFramebuffer=J.createFramebuffer(),p.__webglColorRenderbuffer=[],$.bindFramebuffer(J.FRAMEBUFFER,p.__webglMultisampledFramebuffer);for(let i=0;i<e.length;i++){let t=e[i];p.__webglColorRenderbuffer[i]=J.createRenderbuffer(),J.bindRenderbuffer(J.RENDERBUFFER,p.__webglColorRenderbuffer[i]);let X0=K.convert(t.format,t.colorSpace),w=K.convert(t.type),r=C(t.internalFormat,X0,w,t.normalized,t.colorSpace,A.isXRRenderTarget===!0),o=D0(A);J.renderbufferStorageMultisample(J.RENDERBUFFER,o,r,A.width,A.height),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+i,J.RENDERBUFFER,p.__webglColorRenderbuffer[i])}if(J.bindRenderbuffer(J.RENDERBUFFER,null),A.depthBuffer)p.__webglDepthRenderbuffer=J.createRenderbuffer(),EJ(p.__webglDepthRenderbuffer,A,!0);$.bindFramebuffer(J.FRAMEBUFFER,null)}}if(Y0){$.bindTexture(J.TEXTURE_CUBE_MAP,W0.__webglTexture),c0(J.TEXTURE_CUBE_MAP,M);for(let i=0;i<6;i++)if(M.mipmaps.length>0)for(let t=0;t<M.mipmaps.length;t++)HJ(p.__webglFramebuffer[i][t],A,M,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+i,t);else HJ(p.__webglFramebuffer[i],A,M,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);if(z(M))V(J.TEXTURE_CUBE_MAP);else if(M.mipmaps.length>0)J.texParameteri(J.TEXTURE_CUBE_MAP,J.TEXTURE_MAX_LEVEL,M.mipmaps.length-1);$.unbindTexture()}else if(G0){for(let i=0,t=e.length;i<t;i++){let X0=e[i],w=W.get(X0),r=J.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)r=A.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(r,w.__webglTexture),c0(r,X0),HJ(p.__webglFramebuffer,A,X0,J.COLOR_ATTACHMENT0+i,r,0),z(X0))V(r)}$.unbindTexture()}else{let i=J.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)i=A.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(i,W0.__webglTexture),c0(i,M),M.mipmaps.length>0)for(let t=0;t<M.mipmaps.length;t++)HJ(p.__webglFramebuffer[t],A,M,J.COLOR_ATTACHMENT0,i,t);else HJ(p.__webglFramebuffer,A,M,J.COLOR_ATTACHMENT0,i,0);if(z(M))V(i);else if(M.mipmaps.length>0)J.texParameteri(i,J.TEXTURE_MAX_LEVEL,M.mipmaps.length-1);$.unbindTexture()}if(A.depthBuffer)kJ(A)}function aJ(A){let M=A.textures;for(let p=0,W0=M.length;p<W0;p++){let e=M[p];if(z(e)&&e.mipmapsAutoUpdate===!0){let Y0=_(A),G0=W.get(e).__webglTexture;$.bindTexture(Y0,G0),V(Y0),$.unbindTexture()}}}let JJ=[];function BJ(A){if(A.samples>0){if(ZJ(A)===!1){let{textures:M,width:p,height:W0}=A,e=J.COLOR_BUFFER_BIT,Y0=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,G0=W.get(A),i=M.length>1;if(i)for(let X0=0;X0<M.length;X0++)$.bindFramebuffer(J.FRAMEBUFFER,G0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+X0,J.RENDERBUFFER,null),$.bindFramebuffer(J.FRAMEBUFFER,G0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+X0,J.TEXTURE_2D,null,0);if($.bindFramebuffer(J.READ_FRAMEBUFFER,G0.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0)$.bindFramebuffer(J.DRAW_FRAMEBUFFER,G0.__webglFramebuffer[0]);else $.bindFramebuffer(J.DRAW_FRAMEBUFFER,G0.__webglFramebuffer);for(let X0=0;X0<M.length;X0++){if(A.resolveDepthBuffer){if(A.depthBuffer)e|=J.DEPTH_BUFFER_BIT;if(A.stencilBuffer&&A.resolveStencilBuffer)e|=J.STENCIL_BUFFER_BIT}if(i){J.framebufferRenderbuffer(J.READ_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.RENDERBUFFER,G0.__webglColorRenderbuffer[X0]);let w=W.get(M[X0]).__webglTexture;J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,w,0)}if(J.blitFramebuffer(0,0,p,W0,0,0,p,W0,e,J.NEAREST),X===!0){if(JJ.length=0,JJ.push(J.COLOR_ATTACHMENT0+X0),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1)JJ.push(Y0);J.invalidateFramebuffer(J.READ_FRAMEBUFFER,JJ)}}if($.bindFramebuffer(J.READ_FRAMEBUFFER,null),$.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),i)for(let X0=0;X0<M.length;X0++){$.bindFramebuffer(J.FRAMEBUFFER,G0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+X0,J.RENDERBUFFER,G0.__webglColorRenderbuffer[X0]);let w=W.get(M[X0]).__webglTexture;$.bindFramebuffer(J.FRAMEBUFFER,G0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+X0,J.TEXTURE_2D,w,0)}$.bindFramebuffer(J.DRAW_FRAMEBUFFER,G0.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&X){let M=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;J.invalidateFramebuffer(J.DRAW_FRAMEBUFFER,[M])}}}function D0(A){return Math.min(Z.maxSamples,A.samples)}function ZJ(A){let M=W.get(A);return A.samples>0&&Q.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function S0(A){let M=H.render.frame;if(N.get(A)!==M)N.set(A,M),A.update()}function g0(A,M){let{colorSpace:p,format:W0,type:e}=A;if(A.isCompressedTexture===!0||A.isVideoTexture===!0)return M;if(p!==_$&&p!==W8)if(i0.getTransfer(p)===WJ){if(W0!==k9||e!==$9)j0("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else y0("WebGLTextures: Unsupported texture color space:",p);return M}function CJ(A){if(typeof HTMLImageElement!=="undefined"&&A instanceof HTMLImageElement)U.width=A.naturalWidth||A.width,U.height=A.naturalHeight||A.height;else if(typeof VideoFrame!=="undefined"&&A instanceof VideoFrame)U.width=A.displayWidth,U.height=A.displayHeight;else U.width=A.width,U.height=A.height;return U}this.allocateTextureUnit=y,this.resetTextureUnits=a,this.getTextureUnits=Q0,this.setTextureUnits=$0,this.setTexture2D=H0,this.setTexture2DArray=V0,this.setTexture3D=k0,this.setTextureCube=N0,this.rebindTextures=oJ,this.setupRenderTarget=h,this.updateRenderTargetMipmap=aJ,this.updateMultisampleRenderTarget=BJ,this.setupDepthRenderbuffer=kJ,this.setupFrameBufferTexture=HJ,this.useMultisampledRTT=ZJ,this.dispose=x}function O5(J,Q){function $(W,Z=W8){let K,H=i0.getTransfer(Z);if(W===$9)return J.UNSIGNED_BYTE;if(W===uQ)return J.UNSIGNED_SHORT_4_4_4_4;if(W===cQ)return J.UNSIGNED_SHORT_5_5_5_1;if(W===iZ)return J.UNSIGNED_INT_5_9_9_9_REV;if(W===oZ)return J.UNSIGNED_INT_10F_11F_11F_REV;if(W===nZ)return J.BYTE;if(W===sZ)return J.SHORT;if(W===L7)return J.UNSIGNED_SHORT;if(W===dQ)return J.INT;if(W===f9)return J.UNSIGNED_INT;if(W===V9)return J.FLOAT;if(W===U9)return J.HALF_FLOAT;if(W===aZ)return J.ALPHA;if(W===rZ)return J.RGB;if(W===k9)return J.RGBA;if(W===g8)return J.DEPTH_COMPONENT;if(W===b9)return J.DEPTH_STENCIL;if(W===tZ)return J.RED;if(W===nQ)return J.RED_INTEGER;if(W===$8)return J.RG;if(W===sQ)return J.RG_INTEGER;if(W===iQ)return J.RGBA_INTEGER;if(W===k6||W===B6||W===z6||W===I6)if(H===WJ)if(K=Q.get("WEBGL_compressed_texture_s3tc_srgb"),K!==null){if(W===k6)return K.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(W===B6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(W===z6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(W===I6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(K=Q.get("WEBGL_compressed_texture_s3tc"),K!==null){if(W===k6)return K.COMPRESSED_RGB_S3TC_DXT1_EXT;if(W===B6)return K.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(W===z6)return K.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(W===I6)return K.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(W===oQ||W===aQ||W===rQ||W===tQ)if(K=Q.get("WEBGL_compressed_texture_pvrtc"),K!==null){if(W===oQ)return K.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(W===aQ)return K.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(W===rQ)return K.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(W===tQ)return K.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(W===eQ||W===J$||W===Q$||W===$$||W===W$||W===A6||W===Z$)if(K=Q.get("WEBGL_compressed_texture_etc"),K!==null){if(W===eQ||W===J$)return H===WJ?K.COMPRESSED_SRGB8_ETC2:K.COMPRESSED_RGB8_ETC2;if(W===Q$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:K.COMPRESSED_RGBA8_ETC2_EAC;if(W===$$)return K.COMPRESSED_R11_EAC;if(W===W$)return K.COMPRESSED_SIGNED_R11_EAC;if(W===A6)return K.COMPRESSED_RG11_EAC;if(W===Z$)return K.COMPRESSED_SIGNED_RG11_EAC}else return null;if(W===K$||W===H$||W===Y$||W===X$||W===U$||W===N$||W===G$||W===E$||W===q$||W===F$||W===D$||W===O$||W===R$||W===M$)if(K=Q.get("WEBGL_compressed_texture_astc"),K!==null){if(W===K$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:K.COMPRESSED_RGBA_ASTC_4x4_KHR;if(W===H$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:K.COMPRESSED_RGBA_ASTC_5x4_KHR;if(W===Y$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:K.COMPRESSED_RGBA_ASTC_5x5_KHR;if(W===X$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:K.COMPRESSED_RGBA_ASTC_6x5_KHR;if(W===U$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:K.COMPRESSED_RGBA_ASTC_6x6_KHR;if(W===N$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:K.COMPRESSED_RGBA_ASTC_8x5_KHR;if(W===G$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:K.COMPRESSED_RGBA_ASTC_8x6_KHR;if(W===E$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:K.COMPRESSED_RGBA_ASTC_8x8_KHR;if(W===q$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:K.COMPRESSED_RGBA_ASTC_10x5_KHR;if(W===F$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:K.COMPRESSED_RGBA_ASTC_10x6_KHR;if(W===D$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:K.COMPRESSED_RGBA_ASTC_10x8_KHR;if(W===O$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:K.COMPRESSED_RGBA_ASTC_10x10_KHR;if(W===R$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:K.COMPRESSED_RGBA_ASTC_12x10_KHR;if(W===M$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:K.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(W===L$||W===V$||W===k$)if(K=Q.get("EXT_texture_compression_bptc"),K!==null){if(W===L$)return H===WJ?K.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:K.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(W===V$)return K.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(W===k$)return K.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(W===B$||W===z$||W===_6||W===I$)if(K=Q.get("EXT_texture_compression_rgtc"),K!==null){if(W===B$)return K.COMPRESSED_RED_RGTC1_EXT;if(W===z$)return K.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(W===_6)return K.COMPRESSED_RED_GREEN_RGTC2_EXT;if(W===I$)return K.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(W===Q8)return J.UNSIGNED_INT_24_8;return J[W]!==void 0?J[W]:null}return{convert:$}}var R5=`
void main() {

\tgl_Position = vec4( position, 1.0 );

}`,M5=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

\tvec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

\tif ( coord.x >= 1.0 ) {

\t\tgl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

\t} else {

\t\tgl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

\t}

}`;class XH{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(J,Q){if(this.texture===null){let $=new g6(J.texture);if(J.depthNear!==Q.depthNear||J.depthFar!==Q.depthFar)this.depthNear=J.depthNear,this.depthFar=J.depthFar;this.texture=$}}getMesh(J){if(this.texture!==null){if(this.mesh===null){let Q=J.cameras[0].viewport,$=new A9({vertexShader:R5,fragmentShader:M5,uniforms:{depthColor:{value:this.texture},depthWidth:{value:Q.z},depthHeight:{value:Q.w}}});this.mesh=new qJ(new Y8(20,20),$)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class UH extends B9{constructor(J,Q){super();let $=this,W=null,Z=1,K=null,H="local-floor",Y=1,X=null,U=null,N=null,E=null,G=null,q=null,R=typeof XRWebGLBinding!=="undefined",B=new XH,F={},D=Q.getContextAttributes(),I=null,z=null,V=[],_=[],C=new F0,O=null,k=null,T=new xJ;T.viewport=new GJ;let d=new xJ;d.viewport=new GJ;let S=[T,d],g=new KW,b=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(y){let s=V[y];if(s===void 0)s=new k7,V[y]=s;return s.getTargetRaySpace()},this.getControllerGrip=function(y){let s=V[y];if(s===void 0)s=new k7,V[y]=s;return s.getGripSpace()},this.getHand=function(y){let s=V[y];if(s===void 0)s=new k7,V[y]=s;return s.getHandSpace()};function x(y){let s=_.indexOf(y.inputSource);if(s===-1)return;let H0=V[s];if(H0!==void 0)H0.update(y.inputSource,y.frame,X||K),H0.dispatchEvent({type:y.type,data:y.inputSource})}function c(){W.removeEventListener("select",x),W.removeEventListener("selectstart",x),W.removeEventListener("selectend",x),W.removeEventListener("squeeze",x),W.removeEventListener("squeezestart",x),W.removeEventListener("squeezeend",x),W.removeEventListener("end",c),W.removeEventListener("inputsourceschange",v);for(let y=0;y<V.length;y++){let s=_[y];if(s===null)continue;_[y]=null,V[y].disconnect(s)}b=null,P=null,B.reset();for(let y in F)delete F[y];if(J.setRenderTarget(I),G=null,E=null,N=null,W=null,z=null,$0.stop(),$.isPresenting=!1,J.setPixelRatio(O),J.setSize(C.width,C.height,!1),k!==null){let y=k.camera;y.fov=k.fov,y.zoom=k.zoom,y.updateProjectionMatrix(),k=null}$.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(y){if(Z=y,$.isPresenting===!0)j0("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(y){if(H=y,$.isPresenting===!0)j0("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return X||K},this.setReferenceSpace=function(y){X=y},this.getBaseLayer=function(){return E!==null?E:G},this.getBinding=function(){if(N===null&&R)N=new XRWebGLBinding(W,Q);return N},this.getFrame=function(){return q},this.getSession=function(){return W},this.setSession=async function(y){if(W=y,W!==null){if(I=J.getRenderTarget(),W.addEventListener("select",x),W.addEventListener("selectstart",x),W.addEventListener("selectend",x),W.addEventListener("squeeze",x),W.addEventListener("squeezestart",x),W.addEventListener("squeezeend",x),W.addEventListener("end",c),W.addEventListener("inputsourceschange",v),D.xrCompatible!==!0)await Q.makeXRCompatible();if(O=J.getPixelRatio(),J.getSize(C),!(R&&("createProjectionLayer"in XRWebGLBinding.prototype))){let H0={antialias:D.antialias,alpha:!0,depth:D.depth,stencil:D.stencil,framebufferScaleFactor:Z};G=new XRWebGLLayer(W,Q,H0),W.updateRenderState({baseLayer:G}),J.setPixelRatio(1),J.setSize(G.framebufferWidth,G.framebufferHeight,!1),z=new nJ(G.framebufferWidth,G.framebufferHeight,{format:k9,type:$9,colorSpace:J.outputColorSpace,stencilBuffer:D.stencil,resolveDepthBuffer:G.ignoreDepthValues===!1,resolveStencilBuffer:G.ignoreDepthValues===!1,storeMultisampledDepthBuffer:G.ignoreDepthValues===!1,storeMultisampledStencilBuffer:G.ignoreDepthValues===!1})}else{let H0=null,V0=null,k0=null;if(D.depth)k0=D.stencil?Q.DEPTH24_STENCIL8:Q.DEPTH_COMPONENT24,H0=D.stencil?b9:g8,V0=D.stencil?Q8:f9;let N0={colorFormat:Q.RGBA8,depthFormat:k0,scaleFactor:Z};N=this.getBinding(),E=N.createProjectionLayer(N0),W.updateRenderState({layers:[E]}),J.setPixelRatio(1),J.setSize(E.textureWidth,E.textureHeight,!1),z=new nJ(E.textureWidth,E.textureHeight,{format:k9,type:$9,depthTexture:new x9(E.textureWidth,E.textureHeight,V0,void 0,void 0,void 0,void 0,void 0,void 0,H0),stencilBuffer:D.stencil,colorSpace:J.outputColorSpace,samples:D.antialias?4:0,resolveDepthBuffer:E.ignoreDepthValues===!1,resolveStencilBuffer:E.ignoreDepthValues===!1,storeMultisampledDepthBuffer:E.ignoreDepthValues===!1,storeMultisampledStencilBuffer:E.ignoreDepthValues===!1})}z.isXRRenderTarget=!0,this.setFoveation(Y),X=null,K=await W.requestReferenceSpace(H),$0.setContext(W),$0.start(),$.isPresenting=!0,$.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(W!==null)return W.environmentBlendMode},this.getDepthTexture=function(){return B.getDepthTexture()};function v(y){for(let s=0;s<y.removed.length;s++){let H0=y.removed[s],V0=_.indexOf(H0);if(V0>=0)_[V0]=null,V[V0].disconnect(H0)}for(let s=0;s<y.added.length;s++){let H0=y.added[s],V0=_.indexOf(H0);if(V0===-1){for(let N0=0;N0<V.length;N0++)if(N0>=_.length){_.push(H0),V0=N0;break}else if(_[N0]===null){_[N0]=H0,V0=N0;break}if(V0===-1)break}let k0=V[V0];if(k0)k0.connect(H0)}}function J0(y,s){if(s===null)y.matrixWorld.copy(y.matrix);else y.matrixWorld.multiplyMatrices(s.matrixWorld,y.matrix);y.matrixWorldInverse.copy(y.matrixWorld).invert()}this.updateCamera=function(y){if(W===null)return;let{near:s,far:H0}=y;if(B.texture!==null){if(B.depthNear>0)s=B.depthNear;if(B.depthFar>0)H0=B.depthFar}if(g.near=d.near=T.near=s,g.far=d.far=T.far=H0,b!==g.near||P!==g.far)W.updateRenderState({depthNear:g.near,depthFar:g.far}),b=g.near,P=g.far;g.layers.mask=y.layers.mask|6,T.layers.mask=g.layers.mask&-5,d.layers.mask=g.layers.mask&-3;let V0=y.parent,k0=g.cameras;J0(g,V0);for(let N0=0;N0<k0.length;N0++)J0(k0[N0],V0);if(g.projectionMatrix.copy(T.projectionMatrix),g.projectionMatrixInverse.copy(T.projectionMatrixInverse),k===null&&y.isPerspectiveCamera)k={camera:y,fov:y.fov,zoom:y.zoom};u(y,g,V0)};function u(y,s,H0){if(H0===null)y.matrix.copy(s.matrixWorld);else y.matrix.copy(H0.matrixWorld),y.matrix.invert(),y.matrix.multiply(s.matrixWorld);if(y.matrix.decompose(y.position,y.quaternion,y.scale),y.updateMatrixWorld(!0),y.projectionMatrix.copy(s.projectionMatrix),y.projectionMatrixInverse.copy(s.projectionMatrixInverse),y.isPerspectiveCamera)y.fov=q6*2*Math.atan(1/y.projectionMatrix.elements[5]),y.zoom=1}this.getCamera=function(){return g},this.getFoveation=function(){if(E===null&&G===null)return;return Y},this.setFoveation=function(y){if(Y=y,E!==null)E.fixedFoveation=y;if(G!==null&&G.fixedFoveation!==void 0)G.fixedFoveation=y},this.hasDepthSensing=function(){return B.texture!==null},this.getDepthSensingMesh=function(){return B.getMesh(g)},this.getCameraTexture=function(y){return F[y]};let a=null;function Q0(y,s){if(U=s.getViewerPose(X||K),q=s,U!==null){let H0=U.views;if(G!==null)J.setRenderTargetFramebuffer(z,G.framebuffer),J.setRenderTarget(z);let V0=!1;if(H0.length!==g.cameras.length)g.cameras.length=0,V0=!0;for(let A0=0;A0<H0.length;A0++){let w0=H0[A0],c0=null;if(G!==null)c0=G.getViewport(w0);else{let h0=N.getViewSubImage(E,w0);if(c0=h0.viewport,A0===0)J.setRenderTargetTextures(z,h0.colorTexture,h0.depthStencilTexture),J.setRenderTarget(z)}let b0=S[A0];if(b0===void 0)b0=new xJ,b0.layers.enable(A0),b0.viewport=new GJ,S[A0]=b0;if(b0.matrix.fromArray(w0.transform.matrix),b0.matrix.decompose(b0.position,b0.quaternion,b0.scale),b0.projectionMatrix.fromArray(w0.projectionMatrix),b0.projectionMatrixInverse.copy(b0.projectionMatrix).invert(),b0.viewport.set(c0.x,c0.y,c0.width,c0.height),A0===0)g.matrix.copy(b0.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale);if(V0===!0)g.cameras.push(b0)}let k0=W.enabledFeatures;if(k0&&k0.includes("depth-sensing")&&W.depthUsage=="gpu-optimized"&&R){N=$.getBinding();let A0=N.getDepthInformation(H0[0]);if(A0&&A0.isValid&&A0.texture)B.init(A0,W.renderState)}if(k0&&k0.includes("camera-access")&&R){J.state.unbindTexture(),N=$.getBinding();for(let A0=0;A0<H0.length;A0++){let w0=H0[A0].camera;if(w0){let c0=F[w0];if(!c0)c0=new g6,F[w0]=c0;let b0=N.getCameraImage(w0);c0.sourceTexture=b0}}}}for(let H0=0;H0<V.length;H0++){let V0=_[H0],k0=V[H0];if(V0!==null&&k0!==void 0)k0.update(V0,s,X||K)}if(a)a(y,s);if(s.detectedPlanes)$.dispatchEvent({type:"planesdetected",data:s});q=null}let $0=new sK;$0.setAnimationLoop(Q0),this.setAnimationLoop=function(y){a=y},this.dispose=function(){}}}var L5=new t0,NH=new x0;NH.set(-1,0,0,0,1,0,0,0,1);function V5(J,Q){function $(F,D){if(F.matrixAutoUpdate===!0)F.updateMatrix();D.value.copy(F.matrix)}function W(F,D){if(D.color.getRGB(F.fogColor.value,c$(J)),D.isFog)F.fogNear.value=D.near,F.fogFar.value=D.far;else if(D.isFogExp2)F.fogDensity.value=D.density}function Z(F,D,I,z,V){if(D.isNodeMaterial)D.uniformsNeedUpdate=!1;else if(D.isMeshBasicMaterial)K(F,D);else if(D.isMeshLambertMaterial){if(K(F,D),D.envMap)F.envMapIntensity.value=D.envMapIntensity}else if(D.isMeshToonMaterial)K(F,D),E(F,D);else if(D.isMeshPhongMaterial){if(K(F,D),N(F,D),D.envMap)F.envMapIntensity.value=D.envMapIntensity}else if(D.isMeshStandardMaterial){if(K(F,D),G(F,D),D.isMeshPhysicalMaterial)q(F,D,V)}else if(D.isMeshMatcapMaterial)K(F,D),R(F,D);else if(D.isMeshDepthMaterial)K(F,D);else if(D.isMeshDistanceMaterial)K(F,D),B(F,D);else if(D.isMeshNormalMaterial)K(F,D);else if(D.isLineBasicMaterial){if(H(F,D),D.isLineDashedMaterial)Y(F,D)}else if(D.isPointsMaterial)X(F,D,I,z);else if(D.isSpriteMaterial)U(F,D);else if(D.isShadowMaterial)F.color.value.copy(D.color),F.opacity.value=D.opacity;else if(D.isShaderMaterial)D.uniformsNeedUpdate=!1}function K(F,D){if(F.opacity.value=D.opacity,D.color)F.diffuse.value.copy(D.color);if(D.emissive)F.emissive.value.copy(D.emissive).multiplyScalar(D.emissiveIntensity);if(D.map)F.map.value=D.map,$(D.map,F.mapTransform);if(D.alphaMap)F.alphaMap.value=D.alphaMap,$(D.alphaMap,F.alphaMapTransform);if(D.bumpMap){if(F.bumpMap.value=D.bumpMap,$(D.bumpMap,F.bumpMapTransform),F.bumpScale.value=D.bumpScale,D.side===yJ)F.bumpScale.value*=-1}if(D.normalMap){if(F.normalMap.value=D.normalMap,$(D.normalMap,F.normalMapTransform),F.normalScale.value.copy(D.normalScale),D.side===yJ)F.normalScale.value.negate()}if(D.displacementMap)F.displacementMap.value=D.displacementMap,$(D.displacementMap,F.displacementMapTransform),F.displacementScale.value=D.displacementScale,F.displacementBias.value=D.displacementBias;if(D.emissiveMap)F.emissiveMap.value=D.emissiveMap,$(D.emissiveMap,F.emissiveMapTransform);if(D.specularMap)F.specularMap.value=D.specularMap,$(D.specularMap,F.specularMapTransform);if(D.alphaTest>0)F.alphaTest.value=D.alphaTest;let I=Q.get(D),z=I.envMap,V=I.envMapRotation;if(z){if(F.envMap.value=z,F.envMapRotation.value.setFromMatrix4(L5.makeRotationFromEuler(V)).transpose(),z.isCubeTexture&&z.isRenderTargetTexture===!1)F.envMapRotation.value.premultiply(NH);F.reflectivity.value=D.reflectivity,F.ior.value=D.ior,F.refractionRatio.value=D.refractionRatio}if(D.lightMap)F.lightMap.value=D.lightMap,F.lightMapIntensity.value=D.lightMapIntensity,$(D.lightMap,F.lightMapTransform);if(D.aoMap)F.aoMap.value=D.aoMap,F.aoMapIntensity.value=D.aoMapIntensity,$(D.aoMap,F.aoMapTransform)}function H(F,D){if(F.diffuse.value.copy(D.color),F.opacity.value=D.opacity,D.map)F.map.value=D.map,$(D.map,F.mapTransform)}function Y(F,D){F.dashSize.value=D.dashSize,F.totalSize.value=D.dashSize+D.gapSize,F.scale.value=D.scale}function X(F,D,I,z){if(F.diffuse.value.copy(D.color),F.opacity.value=D.opacity,F.size.value=D.size*I,F.scale.value=z*0.5,D.map)F.map.value=D.map,$(D.map,F.uvTransform);if(D.alphaMap)F.alphaMap.value=D.alphaMap,$(D.alphaMap,F.alphaMapTransform);if(D.alphaTest>0)F.alphaTest.value=D.alphaTest}function U(F,D){if(F.diffuse.value.copy(D.color),F.opacity.value=D.opacity,F.rotation.value=D.rotation,D.map)F.map.value=D.map,$(D.map,F.mapTransform);if(D.alphaMap)F.alphaMap.value=D.alphaMap,$(D.alphaMap,F.alphaMapTransform);if(D.alphaTest>0)F.alphaTest.value=D.alphaTest}function N(F,D){F.specular.value.copy(D.specular),F.shininess.value=Math.max(D.shininess,0.0001)}function E(F,D){if(D.gradientMap)F.gradientMap.value=D.gradientMap}function G(F,D){if(F.metalness.value=D.metalness,D.metalnessMap)F.metalnessMap.value=D.metalnessMap,$(D.metalnessMap,F.metalnessMapTransform);if(F.roughness.value=D.roughness,D.roughnessMap)F.roughnessMap.value=D.roughnessMap,$(D.roughnessMap,F.roughnessMapTransform);if(D.envMap)F.envMapIntensity.value=D.envMapIntensity}function q(F,D,I){if(F.ior.value=D.ior,D.diffuseRoughness>0){if(F.diffuseRoughness.value=D.diffuseRoughness,D.diffuseRoughnessMap)F.diffuseRoughnessMap.value=D.diffuseRoughnessMap,$(D.diffuseRoughnessMap,F.diffuseRoughnessMapTransform)}if(D.sheen>0){if(F.sheenColor.value.copy(D.sheenColor).multiplyScalar(D.sheen),F.sheenRoughness.value=D.sheenRoughness,D.sheenColorMap)F.sheenColorMap.value=D.sheenColorMap,$(D.sheenColorMap,F.sheenColorMapTransform);if(D.sheenRoughnessMap)F.sheenRoughnessMap.value=D.sheenRoughnessMap,$(D.sheenRoughnessMap,F.sheenRoughnessMapTransform)}if(D.clearcoat>0){if(F.clearcoat.value=D.clearcoat,F.clearcoatRoughness.value=D.clearcoatRoughness,D.clearcoatMap)F.clearcoatMap.value=D.clearcoatMap,$(D.clearcoatMap,F.clearcoatMapTransform);if(D.clearcoatRoughnessMap)F.clearcoatRoughnessMap.value=D.clearcoatRoughnessMap,$(D.clearcoatRoughnessMap,F.clearcoatRoughnessMapTransform);if(D.clearcoatNormalMap){if(F.clearcoatNormalMap.value=D.clearcoatNormalMap,$(D.clearcoatNormalMap,F.clearcoatNormalMapTransform),F.clearcoatNormalScale.value.copy(D.clearcoatNormalScale),D.side===yJ)F.clearcoatNormalScale.value.negate()}}if(D.dispersion>0)F.dispersion.value=D.dispersion;if(D.retroreflectivity>0)F.retroreflectivity.value=D.retroreflectivity;if(D.iridescence>0){if(F.iridescence.value=D.iridescence,F.iridescenceIOR.value=D.iridescenceIOR,F.iridescenceThicknessMinimum.value=D.iridescenceThicknessMinimum,F.iridescenceThicknessMaximum.value=D.iridescenceThicknessMaximum,D.iridescenceMap)F.iridescenceMap.value=D.iridescenceMap,$(D.iridescenceMap,F.iridescenceMapTransform);if(D.iridescenceThicknessMap)F.iridescenceThicknessMap.value=D.iridescenceThicknessMap,$(D.iridescenceThicknessMap,F.iridescenceThicknessMapTransform)}if(D.transmission>0){if(F.transmission.value=D.transmission,F.transmissionSamplerMap.value=I.texture,F.transmissionSamplerSize.value.set(I.width,I.height),D.transmissionMap)F.transmissionMap.value=D.transmissionMap,$(D.transmissionMap,F.transmissionMapTransform);if(F.thickness.value=D.thickness,D.thicknessMap)F.thicknessMap.value=D.thicknessMap,$(D.thicknessMap,F.thicknessMapTransform);F.attenuationDistance.value=D.attenuationDistance,F.attenuationColor.value.copy(D.attenuationColor)}if(D.anisotropy>0){if(F.anisotropyVector.value.set(D.anisotropy*Math.cos(D.anisotropyRotation),D.anisotropy*Math.sin(D.anisotropyRotation)),D.anisotropyMap)F.anisotropyMap.value=D.anisotropyMap,$(D.anisotropyMap,F.anisotropyMapTransform)}if(F.specularIntensity.value=D.specularIntensity,F.specularColor.value.copy(D.specularColor),D.specularColorMap)F.specularColorMap.value=D.specularColorMap,$(D.specularColorMap,F.specularColorMapTransform);if(D.specularIntensityMap)F.specularIntensityMap.value=D.specularIntensityMap,$(D.specularIntensityMap,F.specularIntensityMapTransform)}function R(F,D){if(D.matcap)F.matcap.value=D.matcap}function B(F,D){let I=Q.get(D).light;F.referencePosition.value.setFromMatrixPosition(I.matrixWorld),F.nearDistance.value=I.shadow.camera.near,F.farDistance.value=I.shadow.camera.far}return{refreshFogUniforms:W,refreshMaterialUniforms:Z}}function k5(J,Q,$,W){let Z={},K={};function H(I,z){let V=z.program;W.uniformBlockBinding(I,V,Z[I.id])}function Y(I,z){let V=Z[I.id];if(V===void 0)R(I),V=X(I),Z[I.id]=V,I.addEventListener("dispose",F);let _=z.program;W.updateUBOMapping(I,_);let C=Q.render.frame;if(K[I.id]!==C)U(I),K[I.id]=C}function X(I){let z=J.createBuffer(),V=I.__size,_=I.usage;return J.bindBuffer(J.UNIFORM_BUFFER,z),J.bufferData(J.UNIFORM_BUFFER,V,_),J.bindBuffer(J.UNIFORM_BUFFER,null),z}function U(I){let z=Z[I.id],V=I.uniforms,_=I.__cache;J.bindBuffer(J.UNIFORM_BUFFER,z);for(let C=0,O=V.length;C<O;C++){let k=V[C];if(Array.isArray(k))for(let T=0,d=k.length;T<d;T++)N(k[T],C,T,_);else N(k,C,0,_)}J.bindBuffer(J.UNIFORM_BUFFER,null)}function N(I,z,V,_){if(G(I,z,V,_)===!0){let{__offset:C,value:O}=I;if(Array.isArray(O)){let k=0;for(let T=0;T<O.length;T++){let d=O[T],S=B(d,!0);E(d,I.__data,k),k+=S.storage/Float32Array.BYTES_PER_ELEMENT}}else E(O,I.__data,0);J.bufferSubData(J.UNIFORM_BUFFER,C,I.__data)}}function E(I,z,V){if(typeof I==="number"||typeof I==="boolean")z[V]=I;else if(I.isMatrix3)z[V]=I.elements[0],z[V+1]=I.elements[1],z[V+2]=I.elements[2],z[V+3]=0,z[V+4]=I.elements[3],z[V+5]=I.elements[4],z[V+6]=I.elements[5],z[V+7]=0,z[V+8]=I.elements[6],z[V+9]=I.elements[7],z[V+10]=I.elements[8],z[V+11]=0;else if(ArrayBuffer.isView(I))z.set(I.subarray(0,z.length-V),V);else I.toArray(z,V)}function G(I,z,V,_){let C=I.value,O=z+"_"+V;if(Array.isArray(C)){if(_[O]===void 0)_[O]=[];let k=_[O],T=!1;for(let d=0;d<C.length;d++)if(q(C[d],k,d)===!0)T=!0;return T}return q(C,_,O)}function q(I,z,V){if(z[V]===void 0){if(typeof I==="number"||typeof I==="boolean")z[V]=I;else if(ArrayBuffer.isView(I))z[V]=I.slice();else z[V]=I.clone();return!0}else{let _=z[V];if(typeof I==="number"||typeof I==="boolean"){if(_!==I)return z[V]=I,!0}else if(ArrayBuffer.isView(I))return!0;else if(_.equals(I)===!1)return _.copy(I),!0}return!1}function R(I){let z=I.uniforms,V=0,_=16;for(let O=0,k=z.length;O<k;O++){let T=Array.isArray(z[O])?z[O]:[z[O]];for(let d=0,S=T.length;d<S;d++){let g=T[d],b=Array.isArray(g.value)?g.value:[g.value],P=Array.isArray(z[O])||Array.isArray(g.value),x=V;for(let v=0,J0=b.length;v<J0;v++){let u=b[v],a=B(u,P),Q0=V%_,$0=Q0%a.boundary,y=Q0+$0;if(V+=$0,y!==0&&_-y<a.storage)V+=_-y;if(v===0)x=V;V+=a.storage}let c=g.type==="int"?Int32Array:g.type==="uint"?Uint32Array:Float32Array;g.__data=new c((V-x)/Float32Array.BYTES_PER_ELEMENT),g.__offset=x}}let C=V%_;if(C>0)V+=_-C;return I.__size=V,I.__cache={},this}function B(I,z){let V={boundary:0,storage:0};if(typeof I==="number"||typeof I==="boolean")V.boundary=4,V.storage=4;else if(I.isVector2)V.boundary=8,V.storage=8;else if(I.isVector3||I.isColor)V.boundary=16,V.storage=12;else if(I.isVector4)V.boundary=16,V.storage=16;else if(I.isMatrix3)V.boundary=16,V.storage=48;else if(I.isMatrix4)V.boundary=16,V.storage=64;else if(I.isTexture)j0("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(I))V.boundary=16,V.storage=I.byteLength;else j0("WebGLRenderer: Unsupported uniform value type.",I);if(z===!0)V.boundary=16,V.storage=Math.ceil(V.storage/16)*16;return V}function F(I){let z=I.target;z.removeEventListener("dispose",F),J.deleteBuffer(Z[z.id]),delete Z[z.id],delete K[z.id]}function D(){for(let I in Z)J.deleteBuffer(Z[I]);Z={},K={}}return{bind:H,update:Y,dispose:D}}var B5=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),N9=null;function z5(){if(N9===null)N9=new y6(B5,16,16,$8,U9),N9.name="DFG_LUT",N9.minFilter=cJ,N9.magFilter=cJ,N9.wrapS=L6,N9.wrapT=L6,N9.generateMipmaps=!1,N9.needsUpdate=!0;return N9}class EW{constructor(J={}){let{canvas:Q=KK(),context:$=null,depth:W=!0,stencil:Z=!1,alpha:K=!1,antialias:H=!1,premultipliedAlpha:Y=!0,preserveDrawingBuffer:X=!1,powerPreference:U="default",failIfMajorPerformanceCaveat:N=!1,reversedDepthBuffer:E=!1,outputBufferType:G=$9}=J;this.isWebGLRenderer=!0;let q;if($!==null){if(typeof WebGLRenderingContext!=="undefined"&&$ instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");q=$.getContextAttributes().alpha}else q=K;let R=G,B=new Set([iQ,sQ,nQ]),F=new Set([$9,f9,L7,Q8,uQ,cQ]),D=new Uint32Array(4),I=new Int32Array(4),z={textures:[],min:[],max:[],resolution:[]},V=null,_=null,C=[],O=[],k=null;this.domElement=Q,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=X9,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,d=!1,S=null,g=null,b=null,P=null;this._outputColorSpace=P6;let x=0,c=0,v=null,J0=-1,u=null,a=new GJ,Q0=new GJ,$0=null,y=new v0(0),s=0,H0=Q.width,V0=Q.height,k0=1,N0=null,f0=null,A0=new GJ(0,0,H0,V0),w0=new GJ(0,0,H0,V0),c0=!1,b0=new t9,h0=new f6,a0=!1,YJ=!1,DJ=new t0,HJ=new f,EJ=new GJ,XJ={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},kJ=!1;function oJ(){return v===null?k0:1}let h=$;function aJ(L,j){return Q.getContext(L,j)}let JJ,BJ,D0,ZJ,S0,g0,CJ,A,M,p,W0,e,Y0,G0,i,t,X0,w,r,o,Z0,K0,q0;try{let L={alpha:!0,depth:W,stencil:Z,antialias:H,premultipliedAlpha:Y,preserveDrawingBuffer:X,powerPreference:U,failIfMajorPerformanceCaveat:N};if("setAttribute"in Q)Q.setAttribute("data-engine",`three.js r${GZ}`);if(Q.addEventListener("webglcontextlost",R0,!1),Q.addEventListener("webglcontextrestored",T0,!1),Q.addEventListener("webglcontextcreationerror",m0,!1),h===null){if(h=aJ("webgl2",L),h===null)if(aJ("webgl2"))throw new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw new Error("THREE.WebGLRenderer: Error creating WebGL context.")}C0()}catch(L){throw Q.removeEventListener("webglcontextlost",R0,!1),Q.removeEventListener("webglcontextrestored",T0,!1),Q.removeEventListener("webglcontextcreationerror",m0,!1),y0("WebGLRenderer: "+L.message),L}function C0(){if(JJ=new yN(h),JJ.init(),Z0=new O5(h,JJ),BJ=new zN(h,JJ,J,Z0),D0=new F5(h,JJ),BJ.reversedDepthBuffer&&E)D0.buffers.depth.setReversed(!0);g=h.createFramebuffer(),b=h.createFramebuffer(),P=h.createFramebuffer(),ZJ=new hN(h),S0=new J5,g0=new D5(h,JJ,D0,S0,BJ,Z0,ZJ),CJ=new vN(T),A=new gY(h),K0=new kN(h,A),M=new fN(h,A,ZJ,K0),p=new gN(h,M,A,K0,ZJ),w=new xN(h,BJ,g0),i=new IN(S0),W0=new eG(T,CJ,JJ,BJ,K0,i),e=new V5(T,S0),Y0=new $5,G0=new X5(JJ),X0=new VN(T,CJ,D0,p,q,Y),t=new q5(T,p,BJ),q0=new k5(h,ZJ,BJ,D0),r=new BN(h,JJ,ZJ),o=new bN(h,JJ,ZJ),ZJ.programs=W0.programs,T.capabilities=BJ,T.extensions=JJ,T.properties=S0,T.renderLists=Y0,T.shadowMap=t,T.state=D0,T.info=ZJ}if(R!==$9)k=new mN(R,Q.width,Q.height,H,W,Z);let P0=new UH(T,h);this.xr=P0,this.getContext=function(){return h},this.getContextAttributes=function(){return h.getContextAttributes()},this.forceContextLoss=function(){let L=JJ.get("WEBGL_lose_context");if(L)L.loseContext()},this.forceContextRestore=function(){let L=JJ.get("WEBGL_lose_context");if(L)L.restoreContext()},this.getPixelRatio=function(){return k0},this.setPixelRatio=function(L){if(L===void 0)return;k0=L,this.setSize(H0,V0,!1)},this.getSize=function(L){return L.set(H0,V0)},this.setSize=function(L,j,n=!0){if(P0.isPresenting){j0("WebGLRenderer: Can't change size while VR device is presenting.");return}if(H0=L,V0=j,Q.width=Math.floor(L*k0),Q.height=Math.floor(j*k0),n===!0)Q.style.width=L+"px",Q.style.height=j+"px";if(k!==null)k.setSize(Q.width,Q.height);this.setViewport(0,0,L,j)},this.getDrawingBufferSize=function(L){return L.set(H0*k0,V0*k0).floor()},this.setDrawingBufferSize=function(L,j,n){H0=L,V0=j,k0=n,Q.width=Math.floor(L*n),Q.height=Math.floor(j*n),this.setViewport(0,0,L,j)},this.setEffects=function(L){if(R===$9){y0("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(L){for(let j=0;j<L.length;j++)if(L[j].isOutputPass===!0){j0("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}k.setEffects(L||[])},this.getCurrentViewport=function(L){return L.copy(a)},this.getViewport=function(L){return L.copy(A0)},this.setViewport=function(L,j,n,m){if(L.isVector4)A0.set(L.x,L.y,L.z,L.w);else A0.set(L,j,n,m);D0.viewport(a.copy(A0).multiplyScalar(oJ()).round())},this.getScissor=function(L){return L.copy(w0)},this.setScissor=function(L,j,n,m){if(L.isVector4)w0.set(L.x,L.y,L.z,L.w);else w0.set(L,j,n,m);D0.scissor(Q0.copy(w0).multiplyScalar(oJ()).round())},this.getScissorTest=function(){return c0},this.setScissorTest=function(L){D0.setScissorTest(c0=L)},this.setOpaqueSort=function(L){N0=L},this.setTransparentSort=function(L){f0=L},this.getClearColor=function(L){return L.copy(X0.getClearColor())},this.setClearColor=function(){X0.setClearColor(...arguments)},this.getClearAlpha=function(){return X0.getClearAlpha()},this.setClearAlpha=function(){X0.setClearAlpha(...arguments)},this.clear=function(L=!0,j=!0,n=!0){let m=0;if(L){let l=!1;if(v!==null){let E0=v.texture.format;l=B.has(E0)}if(l){let E0=v.texture.type,B0=F.has(E0),U0=X0.getClearColor(),L0=X0.getClearAlpha(),_0=U0.r,p0=U0.g,n0=U0.b;if(B0)D[0]=_0,D[1]=p0,D[2]=n0,D[3]=L0,h.clearBufferuiv(h.COLOR,0,D);else I[0]=_0,I[1]=p0,I[2]=n0,I[3]=L0,h.clearBufferiv(h.COLOR,0,I)}else m|=h.COLOR_BUFFER_BIT}if(j)m|=h.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0);if(n)m|=h.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);if(m!==0)h.clear(m)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(L){L.setRenderer(this),S=L},this.dispose=function(){Q.removeEventListener("webglcontextlost",R0,!1),Q.removeEventListener("webglcontextrestored",T0,!1),Q.removeEventListener("webglcontextcreationerror",m0,!1),X0.dispose(),Y0.dispose(),G0.dispose(),g0.dispose(),S0.dispose(),CJ.dispose(),p.dispose(),M.dispose(),K0.dispose(),q0.dispose(),W0.dispose(),P0.dispose(),P0.removeEventListener("sessionstart",VW),P0.removeEventListener("sessionend",kW),u9.stop()};function R0(L){L.preventDefault(),X7("WebGLRenderer: Context Lost."),d=!0}function T0(){X7("WebGLRenderer: Context Restored."),d=!1;let L=ZJ.autoReset,j=t.enabled,n=t.autoUpdate,m=t.needsUpdate,l=t.type;C0(),ZJ.autoReset=L,t.enabled=j,t.autoUpdate=n,t.needsUpdate=m,t.type=l}function m0(L){y0("WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function M0(L){let j=L.target;j.removeEventListener("dispose",M0),QJ(j)}function QJ(L){zJ(L),S0.remove(L)}function zJ(L){let j=S0.get(L).programs;if(j!==void 0){if(j.forEach(function(n){W0.releaseProgram(n)}),L.isShaderMaterial)W0.releaseShaderCache(L)}}this.renderBufferDirect=function(L,j,n,m,l,E0){if(j===null)j=XJ;let B0=l.isMesh&&l.matrixWorld.determinantAffine()<0,U0=TH(L,j,n,m,l);D0.setMaterial(m,B0);let L0=n.index,_0=1;if(m.wireframe===!0){if(L0=M.getWireframeAttribute(n),L0===void 0)return;_0=2}let p0=n.drawRange,n0=n.attributes.position,z0=p0.start*_0,s0=(p0.start+p0.count)*_0;if(E0!==null)z0=Math.max(z0,E0.start*_0),s0=Math.min(s0,(E0.start+E0.count)*_0);if(L0!==null)z0=Math.max(z0,0),s0=Math.min(s0,L0.count);else if(n0!==void 0&&n0!==null)z0=Math.max(z0,0),s0=Math.min(s0,n0.count);let OJ=s0-z0;if(OJ<0||OJ===1/0)return;K0.setup(l,m,U0,n,L0);let KJ,$J=r;if(L0!==null)KJ=A.get(L0),$J=o,$J.setIndex(KJ);if(l.isMesh)if(m.wireframe===!0)D0.setLineWidth(m.wireframeLinewidth*oJ()),$J.setMode(h.LINES);else $J.setMode(h.TRIANGLES);else if(l.isLine){let TJ=m.linewidth;if(TJ===void 0)TJ=1;if(D0.setLineWidth(TJ*oJ()),l.isLineSegments)$J.setMode(h.LINES);else if(l.isLineLoop)$J.setMode(h.LINE_LOOP);else $J.setMode(h.LINE_STRIP)}else if(l.isPoints)$J.setMode(h.POINTS);else if(l.isSprite)$J.setMode(h.TRIANGLES);if(l.isBatchedMesh)if(!JJ.get("WEBGL_multi_draw")){let{_multiDrawStarts:TJ,_multiDrawCounts:I0,_multiDrawCount:bJ}=l,r0=L0?A.get(L0).bytesPerElement:1,c9=S0.get(m).currentProgram.getUniforms();for(let wJ=0;wJ<bJ;wJ++)c9.setValue(h,"_gl_DrawID",wJ),$J.render(TJ[wJ]/r0,I0[wJ])}else $J.renderMultiDraw(l._multiDrawStarts,l._multiDrawCounts,l._multiDrawCount);else if(l.isInstancedMesh)$J.renderInstances(z0,OJ,l.count);else if(n.isInstancedBufferGeometry){let TJ=n._maxInstanceCount!==void 0?n._maxInstanceCount:1/0,I0=Math.min(n.instanceCount,TJ);$J.renderInstances(z0,OJ,I0)}else $J.render(z0,OJ)};function E9(L,j,n,m){if(S!==null&&L.isNodeMaterial)S.setObject(m,L);if(a0===!0)i.setState(L,n,!1);if(L.transparent===!0&&L.side===gJ&&L.forceSinglePass===!1)L.side=yJ,L.needsUpdate=!0,i8(L,j,m),L.side=b8,L.needsUpdate=!0,i8(L,j,m),L.side=gJ;else i8(L,j,m)}this.compile=function(L,j,n=null){if(n===null)n=L;if(S!==null)S.renderStart(L,j,n);if(_=G0.get(n),_.init(j),O.push(_),n.traverseVisible(function(l){if(l.isLight&&l.layers.test(j.layers)){if(_.pushLight(l),l.castShadow)_.pushShadow(l)}}),L!==n)L.traverseVisible(function(l){if(l.isLight&&l.layers.test(j.layers)){if(_.pushLight(l),l.castShadow)_.pushShadow(l)}});if(_.setupLights(),S!==null)S.updateLights(_.state.lightsArray);if(YJ=this.localClippingEnabled,a0=i.init(this.clippingPlanes,YJ),a0===!0)i.setGlobalState(this.clippingPlanes,j);if(S!==null)t.render(_.state.shadowsArray,n,j);let m=new Set;if(L.traverse(function(l){if(!(l.isMesh||l.isPoints||l.isLine||l.isSprite))return;let E0=l.material;if(E0)if(Array.isArray(E0))for(let B0=0;B0<E0.length;B0++){let U0=E0[B0];E9(U0,n,j,l),m.add(U0)}else E9(E0,n,j,l),m.add(E0)}),_=O.pop(),S!==null)S.renderEnd();return m},this.compileAsync=function(L,j,n=null){let m=this.compile(L,j,n);return new Promise((l)=>{function E0(){if(m.forEach(function(B0){let L0=S0.get(B0).currentProgram;if(L0===void 0||L0.isReady())m.delete(B0)}),m.size===0){l(L);return}setTimeout(E0,10)}if(JJ.get("KHR_parallel_shader_compile")!==null)E0();else setTimeout(E0,10)})};let $Q=null;function PH(L){if($Q)$Q(L)}function VW(){u9.stop()}function kW(){u9.start()}let u9=new sK;if(u9.setAnimationLoop(PH),typeof self!=="undefined")u9.setContext(self);this.setAnimationLoop=function(L){$Q=L,P0.setAnimationLoop(L),L===null?u9.stop():u9.start()},P0.addEventListener("sessionstart",VW),P0.addEventListener("sessionend",kW),this.render=function(L,j){if(j!==void 0&&j.isCamera!==!0){y0("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(d===!0)return;if(S!==null)S.renderStart(L,j);let n=P0.enabled===!0&&P0.isPresenting===!0,m=k!==null&&(v===null||n)&&k.begin(T,v);if(L.matrixWorldAutoUpdate===!0)L.updateMatrixWorld();if(j.parent===null&&j.matrixWorldAutoUpdate===!0)j.updateMatrixWorld();if(P0.enabled===!0&&P0.isPresenting===!0&&(k===null||k.isCompositing()===!1)){if(P0.cameraAutoUpdate===!0)P0.updateCamera(j);j=P0.getCamera()}if(L.isScene===!0)L.onBeforeRender(T,L,j,v);if(_=G0.get(L,O.length),_.init(j),_.state.textureUnits=g0.getTextureUnits(),O.push(_),DJ.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),j.isArrayCamera)h0.setFromArrayCamera(j);else b0.setFromProjectionMatrix(DJ,j$,j.reversedDepth);if(YJ=this.localClippingEnabled,a0=i.init(this.clippingPlanes,YJ),V=Y0.get(L,C.length),V.init(),C.push(V),this.info.render.frame++,P0.enabled===!0&&P0.isPresenting===!0){let B0=T.xr.getDepthSensingMesh();if(B0!==null)WQ(B0,j,-1/0,T.sortObjects)}if(WQ(L,j,0,T.sortObjects),V.finish(),S!==null)S.updateLights(_.state.lightsArray);if(T.sortObjects===!0)V.sort(N0,f0);if(kJ=P0.enabled===!1||P0.isPresenting===!1||P0.hasDepthSensing()===!1,kJ)X0.addToRenderList(V,L);if(this.info.autoReset===!0)this.info.reset();if(a0===!0)i.beginShadows();let l=_.state.shadowsArray;if(t.render(l,L,j),a0===!0)i.endShadows();if((m&&k.hasRenderPass())===!1){let{opaque:B0,transmissive:U0}=V;if(_.setupLights(),j.isArrayCamera){let L0=j.cameras;if(U0.length>0)for(let _0=0,p0=L0.length;_0<p0;_0++){let n0=L0[_0];zW(B0,U0,L,n0)}if(kJ)X0.render(L);for(let _0=0,p0=L0.length;_0<p0;_0++){let n0=L0[_0];BW(V,L,n0,n0.viewport)}}else{if(U0.length>0)zW(B0,U0,L,j);if(kJ)X0.render(L);BW(V,L,j)}}if(v!==null&&c===0)g0.updateMultisampleRenderTarget(v),g0.updateRenderTargetMipmap(v);if(m)k.end(T);if(L.isScene===!0)L.onAfterRender(T,L,j);if(K0.resetDefaultState(),J0=-1,u=null,O.pop(),O.length>0){if(_=O[O.length-1],g0.setTextureUnits(_.state.textureUnits),a0===!0)i.setGlobalState(T.clippingPlanes,_.state.camera)}else _=null;if(C.pop(),C.length>0)V=C[C.length-1];else V=null;if(S!==null)S.renderEnd()};function WQ(L,j,n,m){if(L.visible===!1)return;if(L.layers.test(j.layers)){if(L.isGroup)n=L.renderOrder;else if(L.isLOD){if(L.autoUpdate===!0)L.update(j)}else if(L.isLight){if(_.pushLight(L),L.castShadow)_.pushShadow(L)}else if(L.isSprite){let B0=j.isArrayCamera?h0:b0;if(!L.frustumCulled||L.intersectsFrustum(B0)){if(m)EJ.setFromMatrixPosition(L.matrixWorld).applyMatrix4(DJ);let U0=p.update(L),L0=L.material;if(L0.visible)V.push(L,U0,L0,n,EJ.z,null,j)}}else if(L.isMesh||L.isLine||L.isPoints){let B0=j.isArrayCamera?h0:b0;if(!L.frustumCulled||L.intersectsFrustum(B0)){let U0=p.update(L),L0=L.material;if(m){if(L.boundingSphere!==void 0){if(L.boundingSphere===null)L.computeBoundingSphere();EJ.copy(L.boundingSphere.center)}else{if(U0.boundingSphere===null)U0.computeBoundingSphere();EJ.copy(U0.boundingSphere.center)}EJ.applyMatrix4(L.matrixWorld).applyMatrix4(DJ)}if(Array.isArray(L0)){let _0=U0.groups;for(let p0=0,n0=_0.length;p0<n0;p0++){let z0=_0[p0],s0=L0[z0.materialIndex];if(s0&&s0.visible)V.push(L,U0,s0,n,EJ.z,z0,j)}}else if(L0.visible)V.push(L,U0,L0,n,EJ.z,null,j)}}}let E0=L.children;for(let B0=0,U0=E0.length;B0<U0;B0++)WQ(E0[B0],j,n,m)}function BW(L,j,n,m){let{opaque:l,transmissive:E0,transparent:B0}=L;if(_.setupLightsView(n),a0===!0)i.setGlobalState(T.clippingPlanes,n);if(m)D0.viewport(a.copy(m));if(l.length>0)g7(l,j,n);if(E0.length>0)g7(E0,j,n);if(B0.length>0)g7(B0,j,n);D0.buffers.depth.setTest(!0),D0.buffers.depth.setMask(!0),D0.buffers.color.setMask(!0),D0.setPolygonOffset(!1)}function zW(L,j,n,m){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[m.id]===void 0){let z0=JJ.has("EXT_color_buffer_half_float")||JJ.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[m.id]=new nJ(1,1,{generateMipmaps:!0,type:z0?U9:$9,minFilter:y9,samples:Math.max(4,BJ.samples),stencilBuffer:Z,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:i0.workingColorSpace})}let E0=_.state.transmissionRenderTarget[m.id],B0=m.viewport||a;E0.setSize(B0.z*T.transmissionResolutionScale,B0.w*T.transmissionResolutionScale);let U0=T.getRenderTarget(),L0=T.getActiveCubeFace(),_0=T.getActiveMipmapLevel();if(T.setRenderTarget(E0),T.getClearColor(y),s=T.getClearAlpha(),s<1)T.setClearColor(16777215,0.5);if(T.clear(),kJ)X0.render(n);let p0=T.toneMapping;T.toneMapping=X9;let n0=m.viewport;if(m.viewport!==void 0)m.viewport=void 0;if(_.setupLightsView(m),a0===!0)i.setGlobalState(T.clippingPlanes,m);if(g7(L,n,m),g0.updateMultisampleRenderTarget(E0),g0.updateRenderTargetMipmap(E0),JJ.has("WEBGL_multisampled_render_to_texture")===!1){let z0=!1;for(let s0=0,OJ=j.length;s0<OJ;s0++){let KJ=j[s0],{object:$J,geometry:TJ,material:I0,group:bJ}=KJ;if(I0.side===gJ&&$J.layers.test(m.layers)){let r0=I0.side;I0.side=yJ,I0.needsUpdate=!0,IW($J,n,m,TJ,I0,bJ),I0.side=r0,I0.needsUpdate=!0,z0=!0}}if(z0===!0)g0.updateMultisampleRenderTarget(E0),g0.updateRenderTargetMipmap(E0)}if(T.setRenderTarget(U0,L0,_0),T.setClearColor(y,s),n0!==void 0)m.viewport=n0;T.toneMapping=p0}function g7(L,j,n){let m=j.isScene===!0?j.overrideMaterial:null;for(let l=0,E0=L.length;l<E0;l++){let B0=L[l],{object:U0,geometry:L0,group:_0}=B0,p0=B0.material;if(p0.allowOverride===!0&&m!==null)p0=m;if(U0.layers.test(n.layers))IW(U0,j,n,L0,p0,_0)}}function IW(L,j,n,m,l,E0){if(S!==null&&l.isNodeMaterial)S.setObject(L,l);if(L.onBeforeRender(T,j,n,m,l,E0),L.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),l.onBeforeRender(T,j,n,m,L,E0),l.transparent===!0&&l.side===gJ&&l.forceSinglePass===!1)l.side=yJ,l.needsUpdate=!0,T.renderBufferDirect(n,j,m,l,L,E0),l.side=b8,l.needsUpdate=!0,T.renderBufferDirect(n,j,m,l,L,E0),l.side=gJ;else T.renderBufferDirect(n,j,m,l,L,E0);L.onAfterRender(T,j,n,m,l,E0)}function AW(L){let j=0;for(let n of L)if(n.texture!==null)j++;return j}function i8(L,j,n){if(j.isScene!==!0)j=XJ;let m=S0.get(L),l=_.state.lights,E0=_.state.shadowsArray,B0=l.state.version,U0=W0.getParameters(L,l.state,E0,j,n,_.state.lightProbeGridArray),L0=W0.getProgramCacheKey(U0),_0=m.programs;m.environment=L.isMeshStandardMaterial||L.isMeshLambertMaterial||L.isMeshPhongMaterial?j.environment:null,m.fog=j.fog;let p0=L.isMeshStandardMaterial||L.isMeshLambertMaterial&&!L.envMap||L.isMeshPhongMaterial&&!L.envMap;if(m.envMap=CJ.get(L.envMap||m.environment,p0),m.envMapRotation=m.environment!==null&&L.envMap===null?j.environmentRotation:L.envMapRotation,_0===void 0)L.addEventListener("dispose",M0),_0=new Map,m.programs=_0,m.programVariants=new Map;let n0=_0.get(L0);if(n0!==void 0){if(m.currentProgram===n0&&m.lightsStateVersion===B0)return PW(L,U0),n0}else{if(U0.uniforms=W0.getUniforms(L),S!==null&&L.isNodeMaterial)S.build(L,n,U0);L.onBeforeCompile(U0,T),n0=W0.acquireProgram(U0,L0),_0.set(L0,n0),m.uniforms=U0.uniforms}let z0=m.uniforms;if(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)z0.clippingPlanes=i.uniform;if(PW(L,U0),m.needsLights=SH(L),m.lightsStateVersion=B0,m.needsLights)z0.ambientLightColor.value=l.state.ambient,z0.lightProbe.value=l.state.probe,z0.sunLights.value=l.state.sun,z0.sunLightShadows.value=l.state.sunShadow,z0.directionalLights.value=l.state.directional,z0.directionalLightShadows.value=l.state.directionalShadow,z0.spotLights.value=l.state.spot,z0.spotLightShadows.value=l.state.spotShadow,z0.rectAreaLights.value=l.state.rectArea,z0.ltc_1.value=l.state.rectAreaLTC1,z0.ltc_2.value=l.state.rectAreaLTC2,z0.pointLights.value=l.state.point,z0.pointLightShadows.value=l.state.pointShadow,z0.hemisphereLights.value=l.state.hemi,z0.sunShadowMatrix.value=l.state.sunShadowMatrix,z0.sunShadowCascade.value=l.state.sunShadowCascade,z0.directionalShadowMatrix.value=l.state.directionalShadowMatrix,z0.spotLightMatrix.value=l.state.spotLightMatrix,z0.spotLightMap.value=l.state.spotLightMap,z0.pointShadowMatrix.value=l.state.pointShadowMatrix;return m.numLightProbeGrids=AW(_.state.lightProbeGridArray),m.currentProgram=n0,m.uniformsList=null,n0}function CH(L,j,n,m,l){let E0=S0.get(L),B0=E0.currentProgram.id+","+m+","+l,U0=E0.programVariants.get(B0);if(U0===void 0)U0=i8(L,j,n),E0.programVariants.set(B0,U0);else E0.currentProgram=U0,E0.uniformsList=null,E0.outputColorSpace=m,E0.toneMapping=l;return U0}function _W(L){if(L.uniformsList===null){let j=L.currentProgram.getUniforms();L.uniformsList=y7.seqWithValue(j.seq,L.uniforms)}return L.uniformsList}function PW(L,j){let n=S0.get(L);n.outputColorSpace=j.outputColorSpace,n.batching=j.batching,n.batchingColor=j.batchingColor,n.instancing=j.instancing,n.instancingColor=j.instancingColor,n.instancingMorph=j.instancingMorph,n.skinning=j.skinning,n.morphTargets=j.morphTargets,n.morphNormals=j.morphNormals,n.morphColors=j.morphColors,n.morphTargetsCount=j.morphTargetsCount,n.numClippingPlanes=j.numClippingPlanes,n.numIntersection=j.numClipIntersection,n.vertexAlphas=j.vertexAlphas,n.vertexTangents=j.vertexTangents,n.toneMapping=j.toneMapping}function TH(L,j,n,m,l){if(j.isScene!==!0)j=XJ;g0.resetTextureUnits();let E0=j.fog,B0=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?j.environment:null,U0=v===null?T.outputColorSpace:v.isXRRenderTarget===!0?v.texture.colorSpace:i0.workingColorSpace,L0=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,_0=CJ.get(m.envMap||B0,L0),p0=m.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,n0=!!n.attributes.tangent&&(!!m.normalMap||m.anisotropy>0),z0=!!n.morphAttributes.position,s0=!!n.morphAttributes.normal,OJ=!!n.morphAttributes.color,KJ=X9;if(m.toneMapped){if(v===null||v.isXRRenderTarget===!0)KJ=T.toneMapping}let $J=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,TJ=$J!==void 0?$J.length:0,I0=S0.get(m),bJ=_.state.lights;if(a0===!0){if(YJ===!0||L!==u){let UJ=L===u&&m.id===J0;i.setState(m,L,UJ)}}let r0=!1,c9=!1;if(m.version===I0.__version){if(I0.needsLights&&I0.lightsStateVersion!==bJ.state.version)r0=!0;else if(l.isBatchedMesh&&I0.batching===!1)r0=!0;else if(!l.isBatchedMesh&&I0.batching===!0)r0=!0;else if(l.isBatchedMesh&&I0.batchingColor===!0&&l._colorsTexture===null)r0=!0;else if(l.isBatchedMesh&&I0.batchingColor===!1&&l._colorsTexture!==null)r0=!0;else if(l.isInstancedMesh&&I0.instancing===!1)r0=!0;else if(!l.isInstancedMesh&&I0.instancing===!0)r0=!0;else if(l.isSkinnedMesh&&I0.skinning===!1)r0=!0;else if(!l.isSkinnedMesh&&I0.skinning===!0)r0=!0;else if(l.isInstancedMesh&&I0.instancingColor===!0&&l.instanceColor===null)r0=!0;else if(l.isInstancedMesh&&I0.instancingColor===!1&&l.instanceColor!==null)r0=!0;else if(l.isInstancedMesh&&I0.instancingMorph===!0&&l.morphTexture===null)r0=!0;else if(l.isInstancedMesh&&I0.instancingMorph===!1&&l.morphTexture!==null)r0=!0;else if(I0.envMap!==_0)r0=!0;else if(m.fog===!0&&I0.fog!==E0)r0=!0;else if(I0.numClippingPlanes!==void 0&&(I0.numClippingPlanes!==i.numPlanes||I0.numIntersection!==i.numIntersection))r0=!0;else if(I0.vertexAlphas!==p0)r0=!0;else if(I0.vertexTangents!==n0)r0=!0;else if(I0.morphTargets!==z0)r0=!0;else if(I0.morphNormals!==s0)r0=!0;else if(I0.morphColors!==OJ)r0=!0;else if(I0.morphTargetsCount!==TJ)r0=!0;else if(I0.numLightProbeGrids!==AW(_.state.lightProbeGridArray))r0=!0;else if(I0.outputColorSpace!==U0||I0.toneMapping!==KJ)c9=!0}else r0=!0,I0.__version=m.version;let wJ=I0.currentProgram;if(r0===!0||c9===!0){if(wJ=c9===!0?CH(m,j,l,U0,KJ):i8(m,j,l),S&&m.isNodeMaterial)S.onUpdateProgram(m,wJ,I0)}let p7=!1,P9=!1,n9=!1,o0=wJ.getUniforms(),_J=I0.uniforms;if(D0.useProgram(wJ.program))p7=!0,P9=!0,n9=!0;if(m.id!==J0)J0=m.id,P9=!0;if(p7||u!==L){if(D0.buffers.depth.getReversed()&&L.reversedDepth!==!0)L._reversedDepth=!0,L.updateProjectionMatrix();o0.setValue(h,"projectionMatrix",L.projectionMatrix),o0.setValue(h,"viewMatrix",L.matrixWorldInverse);let IJ=o0.map.cameraPosition;if(IJ!==void 0)IJ.setValue(h,HJ.setFromMatrixPosition(L.matrixWorld));if(BJ.logarithmicDepthBuffer)o0.setValue(h,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2));if(m.isMeshPhongMaterial||m.isMeshToonMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial||m.isMeshStandardMaterial||m.isShaderMaterial)o0.setValue(h,"isOrthographic",L.isOrthographicCamera===!0);if(u!==L)u=L,P9=!0,n9=!0}if(I0.needsLights){if(bJ.state.sunShadowMap.length>0)o0.setValue(h,"sunShadowMap",bJ.state.sunShadowMap,g0);if(bJ.state.directionalShadowMap.length>0)o0.setValue(h,"directionalShadowMap",bJ.state.directionalShadowMap,g0);if(bJ.state.spotShadowMap.length>0)o0.setValue(h,"spotShadowMap",bJ.state.spotShadowMap,g0);if(bJ.state.pointShadowMap.length>0)o0.setValue(h,"pointShadowMap",bJ.state.pointShadowMap,g0)}if(l.isSkinnedMesh){o0.setOptional(h,l,"bindMatrix"),o0.setOptional(h,l,"bindMatrixInverse");let UJ=l.skeleton;if(UJ){if(UJ.boneTexture===null)UJ.computeBoneTexture();o0.setValue(h,"boneTexture",UJ.boneTexture,g0)}}if(l.isBatchedMesh){if(o0.setOptional(h,l,"batchingTexture"),o0.setValue(h,"batchingTexture",l._matricesTexture,g0),o0.setOptional(h,l,"batchingIdTexture"),o0.setValue(h,"batchingIdTexture",l._indirectTexture,g0),o0.setOptional(h,l,"batchingColorTexture"),l._colorsTexture!==null)o0.setValue(h,"batchingColorTexture",l._colorsTexture,g0)}let rJ=n.morphAttributes;if(rJ.position!==void 0||rJ.normal!==void 0||rJ.color!==void 0)w.update(l,n,wJ);if(P9||I0.receiveShadow!==l.receiveShadow)I0.receiveShadow=l.receiveShadow,o0.setValue(h,"receiveShadow",l.receiveShadow);if((m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)&&m.envMap===null&&j.environment!==null)_J.envMapIntensity.value=j.environmentIntensity;if(_J.dfgLUT!==void 0)_J.dfgLUT.value=z5();if(P9){if(o0.setValue(h,"toneMappingExposure",T.toneMappingExposure),I0.needsLights)wH(_J,n9);if(E0&&m.fog===!0)e.refreshFogUniforms(_J,E0);if(e.refreshMaterialUniforms(_J,m,k0,V0,_.state.transmissionRenderTarget[L.id]),I0.needsLights&&I0.numLightProbeGrids>0){let UJ=z,IJ=0;for(let q9 of _.state.lightProbeGridArray){if(q9.texture===null)continue;UJ.textures[IJ]=q9.texture,UJ.min[IJ]=q9.boundingBox.min,UJ.max[IJ]=q9.boundingBox.max,UJ.resolution[IJ]=q9.resolution,IJ++}for(let q9 in UJ)UJ[q9].length=IJ;_J.probesSH.value=UJ.textures,_J.probesMin.value=UJ.min,_J.probesMax.value=UJ.max,_J.probesResolution.value=UJ.resolution}y7.upload(h,_W(I0),_J,g0)}if(m.isShaderMaterial&&m.uniformsNeedUpdate===!0)y7.upload(h,_W(I0),_J,g0),m.uniformsNeedUpdate=!1;if(m.isSpriteMaterial)o0.setValue(h,"center",l.center);if(o0.setValue(h,"modelViewMatrix",l.modelViewMatrix),o0.setValue(h,"normalMatrix",l.normalMatrix),o0.setValue(h,"modelMatrix",l.matrixWorld),m.uniformsGroups!==void 0){let UJ=m.uniformsGroups;for(let IJ=0,q9=UJ.length;IJ<q9;IJ++){let TW=UJ[IJ];q0.update(TW,wJ),q0.bind(TW,wJ)}}return wJ}function wH(L,j){L.ambientLightColor.needsUpdate=j,L.lightProbe.needsUpdate=j,L.sunLights.needsUpdate=j,L.sunLightShadows.needsUpdate=j,L.directionalLights.needsUpdate=j,L.directionalLightShadows.needsUpdate=j,L.pointLights.needsUpdate=j,L.pointLightShadows.needsUpdate=j,L.spotLights.needsUpdate=j,L.spotLightShadows.needsUpdate=j,L.rectAreaLights.needsUpdate=j,L.hemisphereLights.needsUpdate=j}function SH(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return x},this.getActiveMipmapLevel=function(){return c},this.getRenderTarget=function(){return v},this.setRenderTargetTextures=function(L,j,n){let m=S0.get(L);if(m.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,m.__autoAllocateDepthBuffer===!1)m.__useRenderToTexture=!1;S0.get(L.texture).__webglTexture=j,S0.get(L.depthTexture).__webglTexture=m.__autoAllocateDepthBuffer?void 0:n,m.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,j){let n=S0.get(L);n.__webglFramebuffer=j,n.__useDefaultFramebuffer=j===void 0},this.setRenderTarget=function(L,j=0,n=0){v=L,x=j,c=n;let m=null,l=!1,E0=!1;if(L){let U0=S0.get(L);if(U0.__useDefaultFramebuffer!==void 0){D0.bindFramebuffer(h.FRAMEBUFFER,U0.__webglFramebuffer),a.copy(L.viewport),Q0.copy(L.scissor),$0=L.scissorTest,D0.viewport(a),D0.scissor(Q0),D0.setScissorTest($0),J0=-1;return}else if(U0.__webglFramebuffer===void 0)g0.setupRenderTarget(L);else if(U0.__hasExternalTextures)g0.rebindTextures(L,S0.get(L.texture).__webglTexture,S0.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){let p0=L.depthTexture;if(U0.__boundDepthTexture!==p0){if(p0!==null&&S0.has(p0)&&(L.width!==p0.image.width||L.height!==p0.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");g0.setupDepthRenderbuffer(L)}}let L0=L.texture;if(L0.isData3DTexture||L0.isDataArrayTexture||L0.isCompressedArrayTexture)E0=!0;let _0=S0.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget){if(Array.isArray(_0[j]))m=_0[j][n];else m=_0[j];l=!0}else if(L.samples>0&&g0.useMultisampledRTT(L)===!1)m=S0.get(L).__webglMultisampledFramebuffer;else if(Array.isArray(_0))m=_0[n];else m=_0;a.copy(L.viewport),Q0.copy(L.scissor),$0=L.scissorTest}else a.copy(A0).multiplyScalar(k0).floor(),Q0.copy(w0).multiplyScalar(k0).floor(),$0=c0;if(n!==0)m=g;if(D0.bindFramebuffer(h.FRAMEBUFFER,m))D0.drawBuffers(L,m);if(D0.viewport(a),D0.scissor(Q0),D0.setScissorTest($0),l){let U0=S0.get(L.texture);h.framebufferTexture2D(h.FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_CUBE_MAP_POSITIVE_X+j,U0.__webglTexture,n)}else if(E0){let U0=j;for(let L0=0;L0<L.textures.length;L0++){let _0=S0.get(L.textures[L0]);h.framebufferTextureLayer(h.FRAMEBUFFER,h.COLOR_ATTACHMENT0+L0,_0.__webglTexture,n,U0)}}else if(L!==null&&n!==0){let U0=S0.get(L.texture);h.framebufferTexture2D(h.FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_2D,U0.__webglTexture,n)}J0=-1};function CW(L){let j=S0.get(L);if(j.__readFormat!==L.format||j.__readType!==L.type)j.__readFormat=L.format,j.__readType=L.type,j.__formatReadable=BJ.textureFormatReadable(L.format),j.__typeReadable=BJ.textureTypeReadable(L.type);return j}if(this.readRenderTargetPixels=function(L,j,n,m,l,E0,B0,U0=0){if(!(L&&L.isWebGLRenderTarget)){y0("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let L0=S0.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&B0!==void 0){if(L0=L0[B0],Array.isArray(L0))L0=L0[0]}if(L0){D0.bindFramebuffer(h.FRAMEBUFFER,L0);try{let _0=L.textures[U0],p0=_0.format,n0=_0.type;if(L.textures.length>1)h.readBuffer(h.COLOR_ATTACHMENT0+U0);let z0=CW(_0);if(z0.__formatReadable===!1){y0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(z0.__typeReadable===!1){y0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(j>=0&&j<=L.width-m&&(n>=0&&n<=L.height-l))h.readPixels(j,n,m,l,Z0.convert(p0),Z0.convert(n0),E0)}finally{let _0=v!==null?S0.get(v).__webglFramebuffer:null;D0.bindFramebuffer(h.FRAMEBUFFER,_0)}}},this.readRenderTargetPixelsAsync=async function(L,j,n,m,l,E0,B0,U0=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let L0=S0.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&B0!==void 0){if(L0=L0[B0],Array.isArray(L0))L0=L0[0]}if(L0)if(j>=0&&j<=L.width-m&&(n>=0&&n<=L.height-l)){D0.bindFramebuffer(h.FRAMEBUFFER,L0);let _0=L.textures[U0],p0=_0.format,n0=_0.type;if(L.textures.length>1)h.readBuffer(h.COLOR_ATTACHMENT0+U0);let z0=CW(_0);if(z0.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(z0.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let s0=h.createBuffer();h.bindBuffer(h.PIXEL_PACK_BUFFER,s0),h.bufferData(h.PIXEL_PACK_BUFFER,E0.byteLength,h.STREAM_READ),h.readPixels(j,n,m,l,Z0.convert(p0),Z0.convert(n0),0),h.bindBuffer(h.PIXEL_PACK_BUFFER,null);let OJ=v!==null?S0.get(v).__webglFramebuffer:null;D0.bindFramebuffer(h.FRAMEBUFFER,OJ);let KJ=h.fenceSync(h.SYNC_GPU_COMMANDS_COMPLETE,0);return h.flush(),await YK(h,KJ,4),h.bindBuffer(h.PIXEL_PACK_BUFFER,s0),h.getBufferSubData(h.PIXEL_PACK_BUFFER,0,E0),h.bindBuffer(h.PIXEL_PACK_BUFFER,null),h.deleteBuffer(s0),h.deleteSync(KJ),E0}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,j=null,n=0){let m=Math.pow(2,-n),l=Math.floor(L.image.width*m),E0=Math.floor(L.image.height*m),B0=j!==null?j.x:0,U0=j!==null?j.y:0;g0.setTexture2D(L,0),h.copyTexSubImage2D(h.TEXTURE_2D,n,0,0,B0,U0,l,E0),D0.unbindTexture()},this.copyTextureToTexture=function(L,j,n=null,m=null,l=0,E0=0){let B0,U0,L0,_0,p0,n0,z0,s0,OJ,KJ=L.isCompressedTexture?L.mipmaps[E0]:L.image;if(n!==null)B0=n.max.x-n.min.x,U0=n.max.y-n.min.y,L0=n.isBox3?n.max.z-n.min.z:1,_0=n.min.x,p0=n.min.y,n0=n.isBox3?n.min.z:0;else{let o0=Math.pow(2,-l);if(B0=Math.floor(KJ.width*o0),U0=Math.floor(KJ.height*o0),L.isDataArrayTexture)L0=KJ.depth;else if(L.isData3DTexture)L0=Math.floor(KJ.depth*o0);else L0=1;_0=0,p0=0,n0=0}if(m!==null)z0=m.x,s0=m.y,OJ=m.z;else z0=0,s0=0,OJ=0;let $J=Z0.convert(j.format),TJ=Z0.convert(j.type),I0;if(j.isData3DTexture)g0.setTexture3D(j,0),I0=h.TEXTURE_3D;else if(j.isDataArrayTexture||j.isCompressedArrayTexture)g0.setTexture2DArray(j,0),I0=h.TEXTURE_2D_ARRAY;else g0.setTexture2D(j,0),I0=h.TEXTURE_2D;D0.activeTexture(h.TEXTURE0),D0.pixelStorei(h.UNPACK_FLIP_Y_WEBGL,j.flipY),D0.pixelStorei(h.UNPACK_PREMULTIPLY_ALPHA_WEBGL,j.premultiplyAlpha),D0.pixelStorei(h.UNPACK_ALIGNMENT,j.unpackAlignment);let bJ=D0.getParameter(h.UNPACK_ROW_LENGTH),r0=D0.getParameter(h.UNPACK_IMAGE_HEIGHT),c9=D0.getParameter(h.UNPACK_SKIP_PIXELS),wJ=D0.getParameter(h.UNPACK_SKIP_ROWS),p7=D0.getParameter(h.UNPACK_SKIP_IMAGES);D0.pixelStorei(h.UNPACK_ROW_LENGTH,KJ.width),D0.pixelStorei(h.UNPACK_IMAGE_HEIGHT,KJ.height),D0.pixelStorei(h.UNPACK_SKIP_PIXELS,_0),D0.pixelStorei(h.UNPACK_SKIP_ROWS,p0),D0.pixelStorei(h.UNPACK_SKIP_IMAGES,n0);let P9=L.isDataArrayTexture||L.isData3DTexture,n9=j.isDataArrayTexture||j.isData3DTexture;if(L.isDepthTexture){let o0=S0.get(L),_J=S0.get(j),rJ=S0.get(o0.__renderTarget),UJ=S0.get(_J.__renderTarget);D0.bindFramebuffer(h.READ_FRAMEBUFFER,rJ.__webglFramebuffer),D0.bindFramebuffer(h.DRAW_FRAMEBUFFER,UJ.__webglFramebuffer);for(let IJ=0;IJ<L0;IJ++){if(P9)h.framebufferTextureLayer(h.READ_FRAMEBUFFER,h.COLOR_ATTACHMENT0,S0.get(L).__webglTexture,l,n0+IJ),h.framebufferTextureLayer(h.DRAW_FRAMEBUFFER,h.COLOR_ATTACHMENT0,S0.get(j).__webglTexture,E0,OJ+IJ);h.blitFramebuffer(_0,p0,_0+B0,p0+U0,z0,s0,z0+B0,s0+U0,h.DEPTH_BUFFER_BIT,h.NEAREST)}D0.bindFramebuffer(h.READ_FRAMEBUFFER,null),D0.bindFramebuffer(h.DRAW_FRAMEBUFFER,null)}else if(l!==0||L.isRenderTargetTexture||S0.has(L)){let o0=S0.get(L),_J=S0.get(j);D0.bindFramebuffer(h.READ_FRAMEBUFFER,b),D0.bindFramebuffer(h.DRAW_FRAMEBUFFER,P);for(let rJ=0;rJ<L0;rJ++){if(P9)h.framebufferTextureLayer(h.READ_FRAMEBUFFER,h.COLOR_ATTACHMENT0,o0.__webglTexture,l,n0+rJ);else h.framebufferTexture2D(h.READ_FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_2D,o0.__webglTexture,l);if(n9)h.framebufferTextureLayer(h.DRAW_FRAMEBUFFER,h.COLOR_ATTACHMENT0,_J.__webglTexture,E0,OJ+rJ);else h.framebufferTexture2D(h.DRAW_FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_2D,_J.__webglTexture,E0);if(l!==0)h.blitFramebuffer(_0,p0,_0+B0,p0+U0,z0,s0,z0+B0,s0+U0,h.COLOR_BUFFER_BIT,h.NEAREST);else if(n9)h.copyTexSubImage3D(I0,E0,z0,s0,OJ+rJ,_0,p0,B0,U0);else h.copyTexSubImage2D(I0,E0,z0,s0,_0,p0,B0,U0)}D0.bindFramebuffer(h.READ_FRAMEBUFFER,null),D0.bindFramebuffer(h.DRAW_FRAMEBUFFER,null)}else if(n9)if(L.isDataTexture||L.isData3DTexture)h.texSubImage3D(I0,E0,z0,s0,OJ,B0,U0,L0,$J,TJ,KJ.data);else if(j.isCompressedArrayTexture)h.compressedTexSubImage3D(I0,E0,z0,s0,OJ,B0,U0,L0,$J,KJ.data);else h.texSubImage3D(I0,E0,z0,s0,OJ,B0,U0,L0,$J,TJ,KJ);else if(L.isDataTexture)h.texSubImage2D(h.TEXTURE_2D,E0,z0,s0,B0,U0,$J,TJ,KJ.data);else if(L.isCompressedTexture)h.compressedTexSubImage2D(h.TEXTURE_2D,E0,z0,s0,KJ.width,KJ.height,$J,KJ.data);else h.texSubImage2D(h.TEXTURE_2D,E0,z0,s0,B0,U0,$J,TJ,KJ);if(D0.pixelStorei(h.UNPACK_ROW_LENGTH,bJ),D0.pixelStorei(h.UNPACK_IMAGE_HEIGHT,r0),D0.pixelStorei(h.UNPACK_SKIP_PIXELS,c9),D0.pixelStorei(h.UNPACK_SKIP_ROWS,wJ),D0.pixelStorei(h.UNPACK_SKIP_IMAGES,p7),E0===0&&j.generateMipmaps===!0&&j.mipmapsAutoUpdate===!0)h.generateMipmap(I0);D0.unbindTexture()},this.initRenderTarget=function(L){if(S0.get(L).__webglFramebuffer===void 0)g0.setupRenderTarget(L)},this.initTexture=function(L){if(L.isCubeTexture)g0.setTextureCube(L,0);else if(L.isData3DTexture)g0.setTexture3D(L,0);else if(L.isDataArrayTexture||L.isCompressedArrayTexture)g0.setTexture2DArray(L,0);else g0.setTexture2D(L,0);D0.unbindTexture()},this.resetState=function(){x=0,c=0,v=null,D0.reset(),K0.reset()},typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return j$}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(J){this._outputColorSpace=J;let Q=this.getContext();Q.drawingBufferColorSpace=i0._getDrawingBufferColorSpace(J),Q.unpackColorSpace=i0._getUnpackColorSpace()}}class qW extends p8{constructor(){super();this.name="RoomEnvironment",this.position.y=-3.5;let J=new g9;J.deleteAttribute("uv");let Q=new m9({side:yJ}),$=new m9,W=new o6(16777215,900,28,2);W.position.set(0.418,16.199,0.3),this.add(W);let Z=new qJ(J,Q);Z.position.set(-0.757,13.219,0.717),Z.scale.set(31.713,28.305,28.591),this.add(Z);let K=new l8(J,$,6),H=new FJ;H.position.set(-10.906,2.009,1.846),H.rotation.set(0,-0.195,0),H.scale.set(2.328,7.905,4.651),H.updateMatrix(),K.setMatrixAt(0,H.matrix),H.position.set(-5.607,-0.754,-0.758),H.rotation.set(0,0.994,0),H.scale.set(1.97,1.534,3.955),H.updateMatrix(),K.setMatrixAt(1,H.matrix),H.position.set(6.167,0.857,7.803),H.rotation.set(0,0.561,0),H.scale.set(3.927,6.285,3.687),H.updateMatrix(),K.setMatrixAt(2,H.matrix),H.position.set(-2.017,0.018,6.124),H.rotation.set(0,0.333,0),H.scale.set(2.002,4.566,2.064),H.updateMatrix(),K.setMatrixAt(3,H.matrix),H.position.set(2.291,-0.756,-2.621),H.rotation.set(0,-0.286,0),H.scale.set(1.546,1.552,1.496),H.updateMatrix(),K.setMatrixAt(4,H.matrix),H.position.set(-2.193,-0.369,-5.547),H.rotation.set(0,0.516,0),H.scale.set(3.875,3.487,2.986),H.updateMatrix(),K.setMatrixAt(5,H.matrix),this.add(K);let Y=new qJ(J,n8(50));Y.position.set(-16.116,14.37,8.208),Y.scale.set(0.1,2.428,2.739),this.add(Y);let X=new qJ(J,n8(50));X.position.set(-16.109,18.021,-8.207),X.scale.set(0.1,2.425,2.751),this.add(X);let U=new qJ(J,n8(17));U.position.set(14.904,12.198,-1.832),U.scale.set(0.15,4.265,6.331),this.add(U);let N=new qJ(J,n8(43));N.position.set(-0.462,8.89,14.52),N.scale.set(4.38,5.441,0.088),this.add(N);let E=new qJ(J,n8(20));E.position.set(3.235,11.486,-12.541),E.scale.set(2.5,2,0.1),this.add(E);let G=new qJ(J,n8(100));G.position.set(0,20,0),G.scale.set(1,0.1,1),this.add(G)}dispose(){let J=new Set;this.traverse((Q)=>{if(Q.isMesh)J.add(Q.geometry),J.add(Q.material)});for(let Q of J)Q.dispose()}}function n8(J){return new u6({color:0,emissive:16777215,emissiveIntensity:J})}function s8(J,Q,$,W){let Z=document.createElement("canvas");Z.width=J,Z.height=Q,$(Z.getContext("2d"),J,Q);let K=new h6(Z);if(W)K.colorSpace=P6;return K.wrapS=R7,K.anisotropy=4,K}var FW=(J,Q,$,W,Z,K)=>{J.fillStyle=K,J.beginPath(),J.ellipse(Q,$,W,Z,0,0,Math.PI*2),J.fill()};function EH(J,Q,$,W,Z,K,H){J.fillStyle=Z,J.fillRect(0,Q,W,$-Q);let Y=W*($-Q)/70;for(let X=0;X<Y;X++){let U=H()*W,N=Q+H()*($-Q),E=0.6+H()**3*4;if(H()<0.6)FW(J,U,N,E,E*0.7,_9(Z,-0.2-H()*0.15));else FW(J,U,N-1,E*0.8,E*0.5,_9(Z,0.2+H()*0.2))}if(K==="carrot"){J.strokeStyle="#B5521C",J.lineWidth=2;for(let X=0;X<Y/25;X++){let U=H()*W,N=Q+H()*($-Q);J.beginPath(),J.moveTo(U,N),J.lineTo(U+H()*10-5,N+H()*5-2),J.stroke()}}}function qH(J,Q,$,W,Z){let K=l9("sponge",W.sponge),H=(Y)=>$*(1-Y);EH(J,0,$,Q,K,W.sponge,Z);for(let Y=0;Y<5;Y++){let X=E8[Y],U=E8[Y+1];if(!(Y%2)){J.fillStyle=_9(K,-0.28),J.globalAlpha=0.5,J.fillRect(0,H(X+0.02),Q,$*0.02),J.globalAlpha=1;continue}let N=W.fillings.length?W.fillings[(Y>>1)%W.fillings.length]:"",E=N?l9("filling",N):_9(K,-0.1),G=(q,R)=>Math.sin(q/Q*21+R*30)*$*0.006+Math.sin(q/Q*57+R*17)*$*0.004;J.fillStyle=E,J.beginPath();for(let q=0;q<=Q;q+=8)J.lineTo(q,H(U)+G(q,U));for(let q=Q;q>=0;q-=8)J.lineTo(q,H(X)+G(q,X));J.fill(),J.strokeStyle=_9(E,0.35),J.lineWidth=2,J.beginPath();for(let q=0;q<=Q;q+=8)J.lineTo(q,H(U)+G(q,U)+3);if(J.stroke(),N==="strawberry")for(let q=0;q<Q/40;q++)FW(J,Z()*Q,H(X+(U-X)*(0.3+Z()*0.4)),5+Z()*6,3+Z()*3,"#9E2238")}}function FH(J,Q,$,W){return s8(512,384,(Z,K,H)=>{qH(Z,K,H,J,d9(W)),Z.fillStyle=Q,Z.fillRect(0,0,K,H*($?0.02:0.055)),Z.fillRect(K*($?0.985:0.945),0,K,H)},!0)}function DH(J,Q,$){return s8(1536,384,(W,Z,K)=>{let H=d9($);qH(W,Z,K,J,H),W.fillStyle=Q,W.globalAlpha=0.3,W.fillRect(0,0,Z,K),W.strokeStyle=Q,W.lineCap="round";for(let Y=0;Y<260;Y++){let X=H()*Z,U=H()*K,N=40+H()*180;W.globalAlpha=0.1+H()*0.25,W.lineWidth=5+H()*26;for(let E of[0,-Z])W.beginPath(),W.moveTo(X+E,U),W.quadraticCurveTo(X+E+N/2,U+H()*10-5,X+E+N,U),W.stroke()}W.globalAlpha=1},!0)}function OH(J,Q){let $=s8(512,512,(W,Z,K)=>EH(W,0,K,Z,l9("sponge",J),J,d9(Q)),!0);return $.wrapT=R7,$}var GH=new Map;function RH(J){if(J!=="whipped"&&J!=="buttercream")return null;let Q=GH.get(J);if(!Q)GH.set(J,Q=I5(J));return Q}function I5(J){return s8(1024,256,(Q,$,W)=>{let Z=d9(5);if(Q.fillStyle="#808080",Q.fillRect(0,0,$,W),Q.lineCap="round",J==="whipped"){for(let K=1;K<10;K++)for(let[H,Y,X]of[[0,"#b4b4b4",12],[11,"#585858",8]]){Q.strokeStyle=Y,Q.lineWidth=X,Q.beginPath();for(let U=0;U<=$;U+=8)Q.lineTo(U,K*W/10+H+Math.sin(U/$*Math.PI*2*5+K*2)*4);Q.stroke()}return}for(let K=0;K<150;K++){let H=Z()*$,Y=Z()*W,X=60+Z()*220,U=Z()*36-18,N=128+Math.round(Z()*90-45);Q.strokeStyle=`rgb(${N},${N},${N})`,Q.lineWidth=6+Z()*18;for(let E of[0,-$])Q.beginPath(),Q.moveTo(H+E,Y),Q.quadraticCurveTo(H+E+X/2,Y+U,H+E+X,Y),Q.stroke()}},!1)}function DW(J){return s8(128,128,(Q,$)=>{let W=Q.createRadialGradient($/2,$/2,0,$/2,$/2,$/2);for(let[Z,K]of J)W.addColorStop(Z,K);Q.fillStyle=W,Q.fillRect(0,0,$,$)},!0)}function MH(){return s8(64,256,(J,Q,$)=>{J.fillStyle="#FBF3E3",J.fillRect(0,0,Q,$),J.strokeStyle="#C29A45",J.lineWidth=12;for(let W=-Q;W<$+Q;W+=44)J.beginPath(),J.moveTo(0,W+Q*0.6),J.lineTo(Q,W),J.stroke()},!0)}var Z9=Math.PI*2,K9=0.045;function x7(J,Q,$,W){let[Z,K]=J(Q),H=1-$/Math.hypot(Z,K);return[Z*H,W,K*H]}function AH(J,Q){let $=[],W=[],Z=[],K=J[0].length;J.forEach((Y,X)=>Y.forEach((U,N)=>{$.push(...U),W.push(...Q(X,N))}));for(let Y=0;Y<J.length-1;Y++)for(let X=0;X<K-1;X++){let U=Y*K+X,N=U+1,E=U+K,G=E+1;Z.push(U,N,E,N,G,E)}let H=new MJ;return H.setAttribute("position",new u0($,3)),H.setAttribute("uv",new u0(W,2)),H.setIndex(Z),H.computeVertexNormals(),H}var MW=(J,Q,$)=>Array.from({length:$+1},(W,Z)=>Q-(Q-J)*Z/$);function LH(J,Q,$,W,Z=K9){let K=[[0,0],[Q*0.33,0],[Q*0.66,0],[Q-Z,0]];for(let Y=1;Y<=5;Y++){let X=Y/5*Math.PI/2;K.push([Q-Z+Z*Math.sin(X),Z*(1-Math.cos(X))])}let H=MW($,W,180);return AH(K.map(([Y,X])=>H.map((U)=>x7(J,U,X,Y))),(Y,X)=>[X/180,K[Y][0]/Q])}function OW(J,Q,$,W,Z){let K=[0,Q,0],H=[0.5,0.5],Y=[];MW($,W,160).forEach((N,E)=>{let G=x7(J,N,Z,Q);if(K.push(...G),H.push(0.5+G[0]/3,0.5-G[2]/3),E)Y.push(0,E,E+1)});let U=new MJ;return U.setAttribute("position",new u0(K,3)),U.setAttribute("uv",new u0(H,2)),U.setIndex(Y),U.computeVertexNormals(),U}function VH(J,Q,$){let W=[[0,0],[1,0],[1,$-K9]],[Z,K]=J(Q),H=Math.hypot(Z,K);for(let E=1;E<=5;E++){let G=E/5*Math.PI/2;W.push([1-K9*(1-Math.cos(G))/H,$-K9+K9*Math.sin(G)])}W.push([0,$]);let Y=[],X=[],U=[];W.forEach(([E,G],q)=>{if(Y.push(Z*E,G,K*E),X.push(E,G/$),q>1)U.push(0,q-1,q)});let N=new MJ;return N.setAttribute("position",new u0(Y,3)),N.setAttribute("uv",new u0(X,2)),N.setIndex(U),N.computeVertexNormals(),N}function A5(J,Q,$,W){let K=MW(Q,$,560),H=[0];for(let N=1;N<=560;N++){let E=J.plan(K[N-1]),G=J.plan(K[N]);H.push(H[N-1]+Math.hypot(G[0]-E[0],G[1]-E[1]))}let Y=[];for(let N=0.06+W()*0.1;N<H[560]-0.05;N+=0.13+W()*0.15)Y.push([N,0.028+W()*0.024,J.h*(0.1+W()**1.5*0.5)]);let X=H.map((N)=>{let E=0.045+0.012*Math.sin(N*23);for(let[G,q,R]of Y){let B=Math.abs(N-G)/q;if(B<1)E=Math.max(E,R*(1-B**4))}return E}),U=14;return AH(Array.from({length:U+1},(N,E)=>K.map((G,q)=>{if(E<5){let F=(4-E)/4*Math.PI/2;return x7(J.plan,G,K9*(1-Math.cos(F))-0.006,J.h-K9+K9*Math.sin(F)+0.006)}let R=(E-4)/(U-4),B=0.006+0.02*Math.sqrt(Math.max(0,1-R**6))*Math.min(1,X[q]*6);return x7(J.plan,G,E===U?0:-B,J.h-K9-X[q]*R)})),(N,E)=>[E/560,1-N/U])}function _H(J,Q){let $=new vJ,W=[],Z=(b)=>{return W.push(b),b},K=new Map,H=(b,P)=>{if(!K.has(b))K.set(b,Z(P()));return K.get(b)},Y=(b,P=0.7,x={})=>{let c=Z(new m9({color:new v0(b),roughness:P,side:gJ}));return Object.assign(c,x),c},X=(b,P,x={})=>{let c=Z(new C7({color:new v0(b),roughness:P,side:gJ,sheen:0.5,sheenRoughness:0.6,sheenColor:new v0("#FFF6EA")}));return Object.assign(c,x),c},U=(b,P=0.22,x=0.8)=>Z(new C7({color:new v0(b),roughness:P,clearcoat:x,clearcoatRoughness:0.18,side:gJ})),N=(b,P,x=$,c=!0)=>{let v=new qJ(Z(b),P);return v.castShadow=c,v.receiveShadow=!0,x.add(v),v},E=l9("color",J.color),G=BH(J.color),q=RH(J.frosting),R=J.frosting==="ganache"?U(E,0.28):X(E,J.frosting==="buttercream"?0.55:J.frosting==="whipped"?0.82:0.68,q?{bumpMap:q,bumpScale:J.frosting==="whipped"?0.9:1.4}:{}),B=U(G,0.36,0.3),F=J.tiers.length,D=F?RW[F-1][0]/100+0.3:1.46;d(D);let I=0,z=J.tiers.map((b,P)=>{let x=RW[F-1][P]/100,c=zH[F-1][P]/100,v={r:x,h:c,y:I,plan:IH(J.shape,x)};return I+=c,v}),V=[],_=Q==="cut",C=_?h7:0,O=_?b7+Z9:Z9;if(Q==="layers"){let b=0,P=F>2?0.09:0.13;if(z.forEach((x,c)=>{let v=J.tiers[c],J0=H(`sponge-${v.sponge}`,()=>OH(v.sponge,3)),u=E8.slice(1).map((Q0,$0)=>{let y=v.fillings[($0>>1)%(v.fillings.length||1)];if(!($0%2))return{h:(Q0-E8[$0])*x.h,material:Y("#ffffff",0.9,{map:J0})};let s=y?l9("filling",y):_9(l9("sponge",v.sponge),-0.12);return{h:(Q0-E8[$0])*x.h,material:U(s,0.4)}});u.push({h:0.07,material:J.finish==="drip"?B:R});let a=x.y;for(let Q0 of u){let $0=new vJ,y=Math.min(K9,Q0.h*0.45);N(LH(x.plan,Q0.h,0,Z9,y),Q0.material,$0),N(OW(x.plan,Q0.h,0,Z9,y),Q0.material,$0),N(OW(x.plan,0,0,Z9,0),Q0.material,$0),$0.position.y=a,$.add($0),V.push({object:$0,from:a,to:a+b}),a+=Q0.h,b+=P}}),z.length){let x=z[z.length-1],c=new vJ;S([{...x,y:x.y+0.07}],c),$.add(c),V.push({object:c,from:0,to:b-P})}I+=b}else if(z.forEach((b,P)=>{let x=new vJ;x.position.y=b.y,$.add(x);let c=J.tiers[P],v=J.finish==="naked",J0=v?Y("#ffffff",0.85,{map:H(`naked-${P}`,()=>DH(c,E,40+P))}):R;if(N(LH(b.plan,b.h,C,O),J0,x),N(OW(b.plan,b.h,C,O,K9),J.finish==="drip"?B:R,x),_){let u=Y("#ffffff",0.88,{map:H(`cut-${P}`,()=>FH(c,J.finish==="drip"?G:E,v,60+P))});N(VH(b.plan,b7,b.h),u,x),N(VH(b.plan,h7,b.h),u,x)}if(J.finish==="drip")N(A5(b,C,O,d9(31+P)),B,x);if(J.finish==="smooth"&&(J.frosting==="whipped"||J.frosting==="buttercream"))k(b,x)}),z.length)S(z,$);function k(b,P){let x=[],c=_?h7:0,v=_?b7+Z9:Z9-0.001,J0=Math.round((v-c)*b.r/0.068);for(let u=0;u<=J0;u++)x.push(new f(...x7(b.plan,c+(v-c)*u/J0,-0.01,0.03)));T(new p9(0.036,14,10),Y(_9(E,0.1),0.6),x.map((u)=>({p:u})),P)}function T(b,P,x,c){if(!x.length)return;let v=new l8(Z(b),P,x.length),J0=new t0,u=new W9;x.forEach(({p:a,r:Q0,s:$0=1,c:y},s)=>{if(J0.compose(a,u.setFromEuler(Q0||new dJ),new f($0,$0,$0)),v.setMatrixAt(s,J0),y)v.setColorAt(s,new v0(y))}),v.castShadow=!0,v.receiveShadow=!0,Z(v),c.add(v)}function d(b){let P=U("#FBF7F0",0.3),x=Y("#CDA55A",0.28,{metalness:1}),c=(v)=>new H8(v.map(([J0,u])=>new F0(J0,u)),96);N(c([[0,-0.09],[b-0.02,-0.09],[b,-0.065],[b,-0.015],[b-0.025,0],[0,0]]),P),N(c([[b*0.5,-0.8],[b*0.49,-0.775],[b*0.26,-0.7],[0.24,-0.54],[0.17,-0.34],[0.22,-0.09]]),P);for(let[v,J0,u]of[[b-0.06,0.001,0.006],[b,-0.04,0.012],[b*0.5,-0.795,0.014]]){let a=N(new P7(v,u,8,128),x,$,!1);a.rotation.x=Math.PI/2,a.position.y=J0}}function S(b,P){let x=new Set(J.decorations),c=b[b.length-1],v=d9(7),J0=($0,y,s,H0=0)=>{let[V0,k0]=$0.plan(y*Math.PI/180);return new f(V0*s,$0.y+$0.h+H0,k0*s)},u=($0)=>{let y=($0%360+360)%360*Math.PI/180;return _&&y>b7-0.1&&y<h7+0.1},a=Math.min(1.12,Math.max(0.86,c.r/0.9)),Q0=x.has("flowers");if(x.has("sprinkles")){let $0=["#C9808B","#C29A45","#FFF8EC","#7E9468","#8E3B4A"],y=[];b.forEach((s,H0)=>{let V0=b[H0+1],k0=V0?V0.r/s.r+0.08:0;for(let N0=0;N0<(V0?110:190);N0++){let f0=v()*360,A0=k0+Math.sqrt(v())*(0.92-k0),w0=v()*Z9;if(!u(f0))y.push({p:J0(s,f0,A0,0.012),r:new dJ(Math.PI/2,0,w0),c:$0[N0%$0.length]})}}),T(new z7(0.009,0.036,3,6),Y("#ffffff",0.45),y,P)}if(x.has("generic")){let $0=[];for(let y=0;y<360;y+=12){if(u(y)||Q0&&y>135&&y<200)continue;let s=y%24?0.65:1;$0.push({p:J0(c,y,0.86,0.035*s),s})}T(new p9(0.038,20,14),Y("#D9B565",0.22,{metalness:0.9}),$0,P)}if(x.has("strawberries")){let $0=U("#C01F3A",0.35),y=Y("#4F7B3A",0.7),s=new H8([[0,0],[0.035,0.012],[0.075,0.055],[0.102,0.115],[0.108,0.16],[0.09,0.2],[0.05,0.222],[0,0.214]].map(([N0,f0])=>new F0(N0,f0)),28),H0=new p9(0.006,6,4),V0=Y("#F0CB74",0.5),k0=new d8(kH(0.085,0.032));for(let N0=0;N0<10;N0++){let f0=N0*36+12;if(u(f0)||Q0&&f0>120&&f0<235)continue;let A0=new vJ;N(s,$0,A0);let w0=[];for(let c0=0;c0<34;c0++){let b0=0.2+c0/34*0.68,h0=c0*2.4,a0=b0*0.214,YJ=a0<0.115?0.035+(a0-0.012)*0.65:0.108-Math.max(0,a0-0.16)*0.5;w0.push({p:new f(Math.cos(h0)*YJ,a0,Math.sin(h0)*YJ)})}T(H0,V0,w0,A0);for(let c0=0;c0<6;c0++){let b0=N(k0,y,A0);b0.rotation.set(-Math.PI/2+0.25,0,c0*Z9/6,"YXZ"),b0.position.y=0.22}N(new K8(0.008,0.012,0.06,6),y,A0).position.set(0.006,0.245,0),A0.position.copy(J0(c,f0,x.has("generic")?0.6:0.68,-0.012)),A0.rotation.set((v()-0.5)*0.35,v()*Z9,(v()-0.5)*0.35),A0.scale.setScalar(a*(0.9+v()*0.2)),P.add(A0)}}if(Q0){let $0=["#F8C9D0","#F2AEBB"],y=["#FFFBF2","#FBEBD0"],s=_5(),H0=new d8(kH(0.27,0.085),12),V0=Y("#738C5E",0.75),k0=Y("#C29A45",0.4,{metalness:0.6}),N0=(A0)=>{let w0=new vJ,c0=A0.map((h0)=>Y(h0,0.72,{emissive:new v0(h0).multiplyScalar(0.14)}));[[8,1.02,0.32,0],[7,0.88,0.72,1],[6,0.7,1.05,0],[5,0.52,1.3,1],[3,0.38,1.45,0]].forEach(([h0,a0,YJ,DJ],HJ)=>{for(let EJ=0;EJ<h0;EJ++){let XJ=new vJ;XJ.rotation.y=EJ*Z9/h0+HJ*0.5;let kJ=N(s,c0[DJ],XJ);kJ.rotation.x=-YJ,kJ.scale.setScalar(a0),kJ.position.y=HJ*0.012,w0.add(XJ)}});let b0=[];for(let h0=0;h0<11;h0++)b0.push({p:new f(Math.cos(h0*2.4)*h0*0.0026,0.088,Math.sin(h0*2.4)*h0*0.0026)});return T(new p9(0.011,8,6),k0,b0,w0),w0},f0=(A0,w0,c0,b0)=>{let h0=new vJ;h0.position.copy(A0),h0.rotation.y=c0,h0.scale.setScalar(w0);for(let YJ of b0?[0.2,2.5,4.3]:[0.4,3.4]){let DJ=N(H0,V0,h0);DJ.rotation.set(-Math.PI/2+0.08,0,YJ,"YXZ"),DJ.position.y=0.014}let a0=N0(b0?$0:y);if(a0.position.y=0.055,a0.rotation.x=0.6,a0.scale.setScalar(b0?1.15:0.8),h0.add(a0),b0)for(let[YJ,DJ,HJ,EJ]of[[-0.17,0.05,0.66,y],[0.15,0.09,0.6,$0]]){let XJ=N0(EJ);XJ.position.set(YJ,0.032,DJ),XJ.rotation.set(0.55,0,-YJ*2),XJ.scale.setScalar(HJ),h0.add(XJ)}P.add(h0)};if(f0(J0(c,_?188:158,0.55),a*1.55,0.3,!0),f0(J0(c,318,0.6),a*1.25,2.1,!1),b.length>1){let A0=b[0];f0(J0(A0,24,(1+b[1].r/A0.r)/2),a*1.25,1.1,!0)}}if(x.has("candle")){let $0=new vJ;$0.position.set(0,c.y+c.h,_?-c.r*0.22:0);let y=Y("#ffffff",0.5,{map:H("candle",MH)});N(new K8(0.028,0.034,0.46,24),y,$0).position.y=0.23,N(new K8(0.004,0.004,0.045,6),Y("#3A2418",1),$0).position.y=0.48;let s=new H8([[0,0],[0.026,0.018],[0.034,0.042],[0.022,0.08],[0.006,0.118],[0,0.13]].map(([V0,k0])=>new F0(V0,k0)),24);N(s,Z(new m8({color:"#FFB43A",toneMapped:!1})),$0,!1).position.y=0.495;let H0=new v6(Z(new B7({map:H("glow",()=>DW([[0,"rgba(255,214,130,.75)"],[1,"rgba(255,214,130,0)"]])),depthWrite:!1,toneMapped:!1})));H0.position.y=0.55,H0.scale.setScalar(0.42),$0.add(H0),P.add($0)}}let g=new qJ(Z(new Y8(D*2.1,D*2.1)),Z(new m8({map:H("table",()=>DW([[0,"rgba(74,44,28,.34)"],[0.55,"rgba(74,44,28,.12)"],[1,"rgba(74,44,28,0)"]])),transparent:!0,depthWrite:!1})));return g.rotation.x=-Math.PI/2,g.position.set(0.08,-0.81,0),$.add(g),{group:$,height:(F?I:0.1)+(J.decorations.includes("candle")?0.62:0.26),radius:D,spread(b){for(let P of V)P.object.position.y=P.from+(P.to-P.from)*b},dispose(){for(let b of W)b.dispose()}}}function kH(J,Q){let $=new _7;return $.moveTo(0,0),$.quadraticCurveTo(J*0.45,Q,J,0),$.quadraticCurveTo(J*0.45,-Q,0,0),$}function _5(){let J=new I7(1,24),Q=J.getAttribute("position");for(let $=0;$<Q.count;$++){let W=Q.getX($),K=(Q.getY($)+1)/2,H=W*0.07*(0.35+K*0.8);Q.setXYZ($,H,K**2*0.045+H*H*4,K*0.125)}return J.computeVertexNormals(),J}var LW=0.27,P5=0.08,C5=1.2,T5=0.75,w5=2.2;function G1(J,Q){let $=new EW({canvas:J,antialias:!0,alpha:!0,powerPreference:"low-power"}),W=(navigator.hardwareConcurrency||4)<=4;$.setPixelRatio(Math.min(devicePixelRatio||1,W?1.5:2)),$.toneMapping=D7,$.shadowMap.enabled=!0,$.shadowMap.type=O6,$.shadowMap.autoUpdate=!1;let Z=new p8,K=new qW,H=new u8($),Y=H.fromScene(K,0.04);Z.environment=Y.texture,Z.environmentIntensity=0.6;let X=new w7("#FFF3E2",1.9);X.position.set(-3,5.5,3.5),X.castShadow=!0,X.shadow.mapSize.setScalar(W?1024:2048),X.shadow.bias=-0.0004,X.shadow.normalBias=0.02,X.shadow.radius=4,Object.assign(X.shadow.camera,{left:-2.4,right:2.4,top:4.2,bottom:-1.8,near:1,far:14});let U=new w7("#EAF0FF",0.35);U.position.set(4,2.5,2),Z.add(X,U,new n6("#FFF8EF","#B79C86",0.35));let N=new xJ(26,1,0.1,60),E=matchMedia("(prefers-reduced-motion: reduce)"),G,q=0,R=LW,B=1,F=!1,D="whole",I="",z,V=0,_=0,C=0,O=!1;function k(){if(!G)return;let y=-1.08,s=G.height,H0=(y+s)/2,V0=Math.tan(N.fov*Math.PI/360),N0=(Math.max((s-y)/2/V0,G.radius*1.05/(V0*N.aspect))+G.radius*0.45)/B;N.position.set(Math.sin(q)*Math.cos(R)*N0,H0+Math.sin(R)*N0,Math.cos(q)*Math.cos(R)*N0),N.lookAt(0,H0,0)}function T(y){if(V=0,O)return;if(z){let s=Math.min(1,(y-z.start)/z.length);if(z.step(1-(1-Math.max(0,s))**3),$.shadowMap.needsUpdate=!0,C&&y-C>90)_++;if(C=y,s>=1)z=void 0,C=0;if(_>25)return Q.fail()}if(k(),$.render(Z,N),J.dataset.frames=String(Number(J.dataset.frames||0)+1),z)d()}let d=()=>{if(!V&&!O)V=requestAnimationFrame(T)};function S(y,s){if(E.matches)s(1),z=void 0;else z={start:performance.now(),length:y,step:s};$.shadowMap.needsUpdate=!0,d()}function g(){let{clientWidth:y,clientHeight:s}=J;if(!y||!s)return;$.setSize(y,s,!1),N.aspect=y/s,N.updateProjectionMatrix(),d()}let b=new Map,P=0,x=()=>{let[y,s]=[...b.values()];return Math.hypot(y.x-s.x,y.y-s.y)},c=(y)=>{if(!b.size)P=0;b.set(y.pointerId,{x:y.clientX,y:y.clientY}),J.setPointerCapture(y.pointerId)},v=(y)=>{let s=b.get(y.pointerId);if(!s)return;let H0=b.size===2?x():0,V0=y.clientX-s.x,k0=y.clientY-s.y;if(b.set(y.pointerId,{x:y.clientX,y:y.clientY}),P+=Math.abs(V0)+Math.abs(k0),b.size===2){if(F&&H0)$0.zoom(x()/H0);return}if(q-=V0*0.01,F||y.pointerType==="mouse")R=Math.min(C5,Math.max(P5,R+k0*0.006));d()},J0=(y)=>{if(b.delete(y.pointerId)&&y.type==="pointerup"&&P<8&&!b.size)Q.tap()},u=(y)=>{if(!F)return;y.preventDefault(),$0.zoom(Math.exp(-y.deltaY*0.0015))},a=(y)=>{y.preventDefault(),Q.fail()};J.addEventListener("pointerdown",c),J.addEventListener("pointermove",v),J.addEventListener("pointerup",J0),J.addEventListener("pointercancel",J0),J.addEventListener("wheel",u,{passive:!1}),J.addEventListener("webglcontextlost",a);let Q0=new ResizeObserver(g);Q0.observe(J);let $0={update(y,s){let H0=JSON.stringify([y,s]);if(H0===I)return;let V0=!G,k0=s!==D,N0=G&&JSON.parse(I)[0].tiers.length!==y.tiers.length;if(I=H0,D=s,G)Z.remove(G.group),G.dispose();G=_H(y,s),Z.add(G.group);let f0=G;if(s==="layers")S(k0?700:1,(A0)=>f0.spread(k0?A0:1));else if(V0||N0)S(450,(A0)=>{f0.group.position.y=(1-A0)*0.18,f0.group.scale.setScalar(0.96+0.04*A0)});else z=void 0,$.shadowMap.needsUpdate=!0,d();if(k0&&s==="cut")q=0},resize:g,rotate(y){let s=q;S(280,(H0)=>{q=s+y*H0})},zoom(y){B=Math.min(w5,Math.max(T5,B*y)),d()},reset(){q=0,R=LW,B=1,d()},setFull(y){if(F=y,J.classList.toggle("full",y),!y)R=LW,B=1;g()},dispose(){O=!0,cancelAnimationFrame(V),Q0.disconnect(),J.removeEventListener("pointerdown",c),J.removeEventListener("pointermove",v),J.removeEventListener("pointerup",J0),J.removeEventListener("pointercancel",J0),J.removeEventListener("wheel",u),J.removeEventListener("webglcontextlost",a),G?.dispose(),Y.dispose(),H.dispose(),K.dispose(),$.dispose(),$.forceContextLoss()}};return g(),$0}export{G1 as createViewer};
