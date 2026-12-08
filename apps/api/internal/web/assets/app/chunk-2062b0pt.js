import{d as l9,e as kH,f as OW,g as BH,h as q8,i as y7,j as f7,k as zH,l as d9,m as _9}from"./chunk-bzhzk5m2.js";var NZ="187";var GZ=0,SQ=1,EZ=2;var J8=1,qZ=2,b8=3,h8=0,vJ=1,dJ=2,Q8=0,F7=1,jQ=2,vQ=3,yQ=4,FZ=5;var x8=100,DZ=101,OZ=102,RZ=103,MZ=104,LZ=200,VZ=201,kZ=202,BZ=203,zZ=204,IZ=205,AZ=206,_Z=207,PZ=208,CZ=209,TZ=210,wZ=211,SZ=212,jZ=213,vZ=214,yZ=0,fZ=1,bZ=2,fQ=3,hZ=4,xZ=5,gZ=6,pZ=7,mZ=0,lZ=1,dZ=2,X9=0,bQ=1,hQ=2,xQ=3,gQ=4,pQ=5,mQ=6,D7=7;var O7=301,g8=302,F6=303,D6=304,R7=1000,O6=1001,uZ=1002,v9=1003,cZ=1004;var M7=1005;var cJ=1006,R6=1007;var y9=1008;var $9=1009,nZ=1010,sZ=1011,L7=1012,lQ=1013,f9=1014,V9=1015,U9=1016,dQ=1017,uQ=1018,$8=1020,iZ=35902,oZ=35899,aZ=1021,rZ=1022,k9=1023,p8=1026,b9=1027,tZ=1028,cQ=1029,W8=1030,nQ=1031;var sQ=1033,M6=33776,L6=33777,V6=33778,k6=33779,iQ=35840,oQ=35841,aQ=35842,rQ=35843,tQ=36196,eQ=37492,J$=37496,Q$=37488,$$=37489,B6=37490,W$=37491,Z$=37808,K$=37809,H$=37810,Y$=37811,X$=37812,U$=37813,N$=37814,G$=37815,E$=37816,q$=37817,F$=37818,D$=37819,O$=37820,R$=37821,M$=36492,L$=36494,V$=36495,k$=36283,B$=36284,z6=36285,z$=36286;var I$=0,eZ=1,Z8="",I6="srgb",A$="srgb-linear",_$="linear",WJ="srgb";var JK=512,QK=513,$K=514,P$=515,WK=516,ZK=517,C$=518,T$=519;var w$="300 es",S$=2000;function SH(J){for(let Q=J.length-1;Q>=0;--Q)if(J[Q]>=65535)return!0;return!1}function jH(J){return ArrayBuffer.isView(J)&&!(J instanceof DataView)}function X7(J){return document.createElementNS("http://www.w3.org/1999/xhtml",J)}function KK(){let J=X7("canvas");return J.style.display="block",J}var TW={},y8=null;function U7(...J){let Q="THREE."+J.shift();if(y8)y8("log",Q,...J);else console.log(Q,...J)}function HK(J){let Q=J[0];if(typeof Q==="string"&&Q.startsWith("TSL:")){let $=J[1];if($&&$.isStackTrace)J[0]+=" "+$.getLocation();else J[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return J}function v0(...J){J=HK(J);let Q="THREE."+J.shift();if(y8)y8("warn",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.warn($.getError(Q));else console.warn(Q,...J)}}function f0(...J){J=HK(J);let Q="THREE."+J.shift();if(y8)y8("error",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.error($.getError(Q));else console.error(Q,...J)}}function r9(...J){let Q=J.join(" ");if(Q in TW)return;TW[Q]=!0,v0(...J)}function YK(J,Q,$){return new Promise(function(W,Z){function K(){switch(J.clientWaitSync(Q,J.SYNC_FLUSH_COMMANDS_BIT,0)){case J.WAIT_FAILED:Z();break;case J.TIMEOUT_EXPIRED:setTimeout(K,$);break;default:W()}}setTimeout(K,$)})}var XK={[0]:0,[2]:6,[4]:4,[3]:5,[1]:1,[6]:2,[7]:7,[5]:3};class B9{addEventListener(J,Q){if(this._listeners===void 0)this._listeners={};let $=this._listeners;if($[J]===void 0)$[J]=[];if($[J].indexOf(Q)===-1)$[J].push(Q)}hasEventListener(J,Q){let $=this._listeners;if($===void 0)return!1;return $[J]!==void 0&&$[J].indexOf(Q)!==-1}removeEventListener(J,Q){let $=this._listeners;if($===void 0)return;let W=$[J];if(W!==void 0){let Z=W.indexOf(Q);if(Z!==-1)W.splice(Z,1)}}dispatchEvent(J){let Q=this._listeners;if(Q===void 0)return;let $=Q[J.type];if($!==void 0){J.target=this;let W=$.slice(0);for(let Z=0,K=W.length;Z<K;Z++)W[Z].call(this,J);J.target=null}}}var wJ=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var WQ=Math.PI/180,G6=180/Math.PI;function h9(){let J=Math.random()*4294967295|0,Q=Math.random()*4294967295|0,$=Math.random()*4294967295|0,W=Math.random()*4294967295|0;return(wJ[J&255]+wJ[J>>8&255]+wJ[J>>16&255]+wJ[J>>24&255]+"-"+wJ[Q&255]+wJ[Q>>8&255]+"-"+wJ[Q>>16&15|64]+wJ[Q>>24&255]+"-"+wJ[$&63|128]+wJ[$>>8&255]+"-"+wJ[$>>16&255]+wJ[$>>24&255]+wJ[W&255]+wJ[W>>8&255]+wJ[W>>16&255]+wJ[W>>24&255]).toLowerCase()}function l0(J,Q,$){return Math.max(Q,Math.min($,J))}function vH(J,Q){return(J%Q+Q)%Q}function ZQ(J,Q,$){return(1-$)*J+$*Q}function UK(J){return Math.pow(2,Math.floor(Math.log(J)/Math.LN2))}function A6(J){switch(J.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function NK(J,Q){if(Q.constructor===Float32Array)return J;let $=A6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(J/$,-1)}function GK(J,Q){if(Q.constructor===Float32Array)return J;let $=A6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(J*$)}class F0{static{this.prototype.isVector2=!0}constructor(J=0,Q=0){this.x=J,this.y=Q}get width(){return this.x}set width(J){this.x=J}get height(){return this.y}set height(J){this.y=J}set(J,Q){return this.x=J,this.y=Q,this}setScalar(J){return this.x=J,this.y=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;default:throw new Error("THREE.Vector2: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y)}copy(J){return this.x=J.x,this.y=J.y,this}add(J){return this.x+=J.x,this.y+=J.y,this}addScalar(J){return this.x+=J,this.y+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this}subScalar(J){return this.x-=J,this.y-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this}multiply(J){return this.x*=J.x,this.y*=J.y,this}multiplyScalar(J){return this.x*=J,this.y*=J,this}divide(J){return this.x/=J.x,this.y/=J.y,this}divideScalar(J){return this.multiplyScalar(1/J)}applyMatrix3(J){let Q=this.x,$=this.y,W=J.elements;return this.x=W[0]*Q+W[3]*$+W[6],this.y=W[1]*Q+W[4]*$+W[7],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this}clamp(J,Q){return this.x=l0(this.x,J.x,Q.x),this.y=l0(this.y,J.y,Q.y),this}clampScalar(J,Q){return this.x=l0(this.x,J,Q),this.y=l0(this.y,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(l0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(J){return this.x*J.x+this.y*J.y}cross(J){return this.x*J.y-this.y*J.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(l0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y;return Q*Q+$*$}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this}equals(J){return J.x===this.x&&J.y===this.y}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this}rotateAround(J,Q){let $=Math.cos(Q),W=Math.sin(Q),Z=this.x-J.x,K=this.y-J.y;return this.x=Z*$-K*W+J.x,this.y=Z*W+K*$+J.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class W9{constructor(J=0,Q=0,$=0,W=1){this.isQuaternion=!0,this._x=J,this._y=Q,this._z=$,this._w=W}static slerpFlat(J,Q,$,W,Z,K,H){let Y=$[W+0],X=$[W+1],U=$[W+2],G=$[W+3],E=Z[K+0],N=Z[K+1],q=Z[K+2],R=Z[K+3];if(G!==R||Y!==E||X!==N||U!==q){let B=Y*E+X*N+U*q+G*R;if(B<0)E=-E,N=-N,q=-q,R=-R,B=-B;let D=1-H;if(B<0.9995){let F=Math.acos(B),z=Math.sin(F);D=Math.sin(D*F)/z,H=Math.sin(H*F)/z,Y=Y*D+E*H,X=X*D+N*H,U=U*D+q*H,G=G*D+R*H}else{Y=Y*D+E*H,X=X*D+N*H,U=U*D+q*H,G=G*D+R*H;let F=1/Math.sqrt(Y*Y+X*X+U*U+G*G);Y*=F,X*=F,U*=F,G*=F}}J[Q]=Y,J[Q+1]=X,J[Q+2]=U,J[Q+3]=G}static multiplyQuaternionsFlat(J,Q,$,W,Z,K){let H=$[W],Y=$[W+1],X=$[W+2],U=$[W+3],G=Z[K],E=Z[K+1],N=Z[K+2],q=Z[K+3];return J[Q]=H*q+U*G+Y*N-X*E,J[Q+1]=Y*q+U*E+X*G-H*N,J[Q+2]=X*q+U*N+H*E-Y*G,J[Q+3]=U*q-H*G-Y*E-X*N,J}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get w(){return this._w}set w(J){this._w=J,this._onChangeCallback()}set(J,Q,$,W){return this._x=J,this._y=Q,this._z=$,this._w=W,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(J){return this._x=J.x,this._y=J.y,this._z=J.z,this._w=J.w,this._onChangeCallback(),this}setFromEuler(J,Q=!0){let{_x:$,_y:W,_z:Z,_order:K}=J,H=Math.cos,Y=Math.sin,X=H($/2),U=H(W/2),G=H(Z/2),E=Y($/2),N=Y(W/2),q=Y(Z/2);switch(K){case"XYZ":this._x=E*U*G+X*N*q,this._y=X*N*G-E*U*q,this._z=X*U*q+E*N*G,this._w=X*U*G-E*N*q;break;case"YXZ":this._x=E*U*G+X*N*q,this._y=X*N*G-E*U*q,this._z=X*U*q-E*N*G,this._w=X*U*G+E*N*q;break;case"ZXY":this._x=E*U*G-X*N*q,this._y=X*N*G+E*U*q,this._z=X*U*q+E*N*G,this._w=X*U*G-E*N*q;break;case"ZYX":this._x=E*U*G-X*N*q,this._y=X*N*G+E*U*q,this._z=X*U*q-E*N*G,this._w=X*U*G+E*N*q;break;case"YZX":this._x=E*U*G+X*N*q,this._y=X*N*G+E*U*q,this._z=X*U*q-E*N*G,this._w=X*U*G-E*N*q;break;case"XZY":this._x=E*U*G-X*N*q,this._y=X*N*G-E*U*q,this._z=X*U*q+E*N*G,this._w=X*U*G+E*N*q;break;default:v0("Quaternion: .setFromEuler() encountered an unknown order: "+K)}if(Q===!0)this._onChangeCallback();return this}setFromAxisAngle(J,Q){let $=Q/2,W=Math.sin($);return this._x=J.x*W,this._y=J.y*W,this._z=J.z*W,this._w=Math.cos($),this._onChangeCallback(),this}setFromRotationMatrix(J){let Q=J.elements,$=Q[0],W=Q[4],Z=Q[8],K=Q[1],H=Q[5],Y=Q[9],X=Q[2],U=Q[6],G=Q[10],E=$+H+G;if(E>0){let N=0.5/Math.sqrt(E+1);this._w=0.25/N,this._x=(U-Y)*N,this._y=(Z-X)*N,this._z=(K-W)*N}else if($>H&&$>G){let N=2*Math.sqrt(1+$-H-G);this._w=(U-Y)/N,this._x=0.25*N,this._y=(W+K)/N,this._z=(Z+X)/N}else if(H>G){let N=2*Math.sqrt(1+H-$-G);this._w=(Z-X)/N,this._x=(W+K)/N,this._y=0.25*N,this._z=(Y+U)/N}else{let N=2*Math.sqrt(1+G-$-H);this._w=(K-W)/N,this._x=(Z+X)/N,this._y=(Y+U)/N,this._z=0.25*N}return this._onChangeCallback(),this}setFromUnitVectors(J,Q){let $=J.dot(Q)+1;if($<0.00000001)if($=0,Math.abs(J.x)>Math.abs(J.z))this._x=-J.y,this._y=J.x,this._z=0,this._w=$;else this._x=0,this._y=-J.z,this._z=J.y,this._w=$;else this._x=J.y*Q.z-J.z*Q.y,this._y=J.z*Q.x-J.x*Q.z,this._z=J.x*Q.y-J.y*Q.x,this._w=$;return this.normalize()}angleTo(J){return 2*Math.acos(Math.abs(l0(this.dot(J),-1,1)))}rotateTowards(J,Q){let $=this.angleTo(J);if($===0)return this;let W=Math.min(1,Q/$);return this.slerp(J,W),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(J){return this._x*J._x+this._y*J._y+this._z*J._z+this._w*J._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let J=this.length();if(J===0)this._x=0,this._y=0,this._z=0,this._w=1;else J=1/J,this._x=this._x*J,this._y=this._y*J,this._z=this._z*J,this._w=this._w*J;return this._onChangeCallback(),this}multiply(J){return this.multiplyQuaternions(this,J)}premultiply(J){return this.multiplyQuaternions(J,this)}multiplyQuaternions(J,Q){let{_x:$,_y:W,_z:Z,_w:K}=J,H=Q._x,Y=Q._y,X=Q._z,U=Q._w;return this._x=$*U+K*H+W*X-Z*Y,this._y=W*U+K*Y+Z*H-$*X,this._z=Z*U+K*X+$*Y-W*H,this._w=K*U-$*H-W*Y-Z*X,this._onChangeCallback(),this}slerp(J,Q){let{_x:$,_y:W,_z:Z,_w:K}=J,H=this.dot(J);if(H<0)$=-$,W=-W,Z=-Z,K=-K,H=-H;let Y=1-Q;if(H<0.9995){let X=Math.acos(H),U=Math.sin(X);Y=Math.sin(Y*X)/U,Q=Math.sin(Q*X)/U,this._x=this._x*Y+$*Q,this._y=this._y*Y+W*Q,this._z=this._z*Y+Z*Q,this._w=this._w*Y+K*Q,this._onChangeCallback()}else this._x=this._x*Y+$*Q,this._y=this._y*Y+W*Q,this._z=this._z*Y+Z*Q,this._w=this._w*Y+K*Q,this.normalize();return this}slerpQuaternions(J,Q,$){return this.copy(J).slerp(Q,$)}random(){let J=2*Math.PI*Math.random(),Q=2*Math.PI*Math.random(),$=Math.random(),W=Math.sqrt(1-$),Z=Math.sqrt($);return this.set(W*Math.sin(J),W*Math.cos(J),Z*Math.sin(Q),Z*Math.cos(Q))}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._w===this._w}fromArray(J,Q=0){return this._x=J[Q],this._y=J[Q+1],this._z=J[Q+2],this._w=J[Q+3],this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._w,J}fromBufferAttribute(J,Q){return this._x=J.getX(Q),this._y=J.getY(Q),this._z=J.getZ(Q),this._w=J.getW(Q),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class y{static{this.prototype.isVector3=!0}constructor(J=0,Q=0,$=0){this.x=J,this.y=Q,this.z=$}set(J,Q,$){if($===void 0)$=this.z;return this.x=J,this.y=Q,this.z=$,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;default:throw new Error("THREE.Vector3: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this}multiplyVectors(J,Q){return this.x=J.x*Q.x,this.y=J.y*Q.y,this.z=J.z*Q.z,this}applyEuler(J){return this.applyQuaternion(wW.setFromEuler(J))}applyAxisAngle(J,Q){return this.applyQuaternion(wW.setFromAxisAngle(J,Q))}applyMatrix3(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements;return this.x=Z[0]*Q+Z[3]*$+Z[6]*W,this.y=Z[1]*Q+Z[4]*$+Z[7]*W,this.z=Z[2]*Q+Z[5]*$+Z[8]*W,this}applyNormalMatrix(J){return this.applyMatrix3(J).normalize()}applyMatrix4(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements,K=1/(Z[3]*Q+Z[7]*$+Z[11]*W+Z[15]);return this.x=(Z[0]*Q+Z[4]*$+Z[8]*W+Z[12])*K,this.y=(Z[1]*Q+Z[5]*$+Z[9]*W+Z[13])*K,this.z=(Z[2]*Q+Z[6]*$+Z[10]*W+Z[14])*K,this}applyQuaternion(J){let Q=this.x,$=this.y,W=this.z,Z=J.x,K=J.y,H=J.z,Y=J.w,X=2*(K*W-H*$),U=2*(H*Q-Z*W),G=2*(Z*$-K*Q);return this.x=Q+Y*X+K*G-H*U,this.y=$+Y*U+H*X-Z*G,this.z=W+Y*G+Z*U-K*X,this}project(J){return this.applyMatrix4(J.matrixWorldInverse).applyMatrix4(J.projectionMatrix)}unproject(J){return this.applyMatrix4(J.projectionMatrixInverse).applyMatrix4(J.matrixWorld)}transformDirection(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements;return this.x=Z[0]*Q+Z[4]*$+Z[8]*W,this.y=Z[1]*Q+Z[5]*$+Z[9]*W,this.z=Z[2]*Q+Z[6]*$+Z[10]*W,this.normalize()}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this}divideScalar(J){return this.multiplyScalar(1/J)}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this}clamp(J,Q){return this.x=l0(this.x,J.x,Q.x),this.y=l0(this.y,J.y,Q.y),this.z=l0(this.z,J.z,Q.z),this}clampScalar(J,Q){return this.x=l0(this.x,J,Q),this.y=l0(this.y,J,Q),this.z=l0(this.z,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(l0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this}cross(J){return this.crossVectors(this,J)}crossVectors(J,Q){let{x:$,y:W,z:Z}=J,K=Q.x,H=Q.y,Y=Q.z;return this.x=W*Y-Z*H,this.y=Z*K-$*Y,this.z=$*H-W*K,this}projectOnVector(J){let Q=J.lengthSq();if(Q===0)return this.set(0,0,0);let $=J.dot(this)/Q;return this.copy(J).multiplyScalar($)}projectOnPlane(J){return KQ.copy(this).projectOnVector(J),this.sub(KQ)}reflect(J){return this.sub(KQ.copy(J).multiplyScalar(2*this.dot(J)))}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(l0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y,W=this.z-J.z;return Q*Q+$*$+W*W}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)+Math.abs(this.z-J.z)}setFromSpherical(J){return this.setFromSphericalCoords(J.radius,J.phi,J.theta)}setFromSphericalCoords(J,Q,$){let W=Math.sin(Q)*J;return this.x=W*Math.sin($),this.y=Math.cos(Q)*J,this.z=W*Math.cos($),this}setFromCylindrical(J){return this.setFromCylindricalCoords(J.radius,J.theta,J.y)}setFromCylindricalCoords(J,Q,$){return this.x=J*Math.sin(Q),this.y=$,this.z=J*Math.cos(Q),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this}setFromMatrixScale(J){let Q=this.setFromMatrixColumn(J,0).length(),$=this.setFromMatrixColumn(J,1).length(),W=this.setFromMatrixColumn(J,2).length();return this.x=Q,this.y=$,this.z=W,this}setFromMatrixColumn(J,Q){return this.fromArray(J.elements,Q*4)}setFromMatrix3Column(J,Q){return this.fromArray(J.elements,Q*3)}setFromEuler(J){return this.x=J._x,this.y=J._y,this.z=J._z,this}setFromColor(J){return this.x=J.r,this.y=J.g,this.z=J.b,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let J=Math.random()*Math.PI*2,Q=Math.random()*2-1,$=Math.sqrt(1-Q*Q);return this.x=$*Math.cos(J),this.y=Q,this.z=$*Math.sin(J),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var KQ=new y,wW=new W9;class h0{static{this.prototype.isMatrix3=!0}constructor(J,Q,$,W,Z,K,H,Y,X){if(this.elements=[1,0,0,0,1,0,0,0,1],J!==void 0)this.set(J,Q,$,W,Z,K,H,Y,X)}set(J,Q,$,W,Z,K,H,Y,X){let U=this.elements;return U[0]=J,U[1]=W,U[2]=H,U[3]=Q,U[4]=Z,U[5]=Y,U[6]=$,U[7]=K,U[8]=X,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],this}extractBasis(J,Q,$){return J.setFromMatrix3Column(this,0),Q.setFromMatrix3Column(this,1),$.setFromMatrix3Column(this,2),this}setFromMatrix4(J){let Q=J.elements;return this.set(Q[0],Q[4],Q[8],Q[1],Q[5],Q[9],Q[2],Q[6],Q[10]),this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,W=Q.elements,Z=this.elements,K=$[0],H=$[3],Y=$[6],X=$[1],U=$[4],G=$[7],E=$[2],N=$[5],q=$[8],R=W[0],B=W[3],D=W[6],F=W[1],z=W[4],I=W[7],V=W[2],_=W[5],C=W[8];return Z[0]=K*R+H*F+Y*V,Z[3]=K*B+H*z+Y*_,Z[6]=K*D+H*I+Y*C,Z[1]=X*R+U*F+G*V,Z[4]=X*B+U*z+G*_,Z[7]=X*D+U*I+G*C,Z[2]=E*R+N*F+q*V,Z[5]=E*B+N*z+q*_,Z[8]=E*D+N*I+q*C,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[3]*=J,Q[6]*=J,Q[1]*=J,Q[4]*=J,Q[7]*=J,Q[2]*=J,Q[5]*=J,Q[8]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8];return Q*K*U-Q*H*X-$*Z*U+$*H*Y+W*Z*X-W*K*Y}invert(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8],G=U*K-H*X,E=H*Y-U*Z,N=X*Z-K*Y,q=Q*G+$*E+W*N;if(q===0)return this.set(0,0,0,0,0,0,0,0,0);let R=1/q;return J[0]=G*R,J[1]=(W*X-U*$)*R,J[2]=(H*$-W*K)*R,J[3]=E*R,J[4]=(U*Q-W*Y)*R,J[5]=(W*Z-H*Q)*R,J[6]=N*R,J[7]=($*Y-X*Q)*R,J[8]=(K*Q-$*Z)*R,this}transpose(){let J,Q=this.elements;return J=Q[1],Q[1]=Q[3],Q[3]=J,J=Q[2],Q[2]=Q[6],Q[6]=J,J=Q[5],Q[5]=Q[7],Q[7]=J,this}getNormalMatrix(J){return this.setFromMatrix4(J).invert().transpose()}transposeIntoArray(J){let Q=this.elements;return J[0]=Q[0],J[1]=Q[3],J[2]=Q[6],J[3]=Q[1],J[4]=Q[4],J[5]=Q[7],J[6]=Q[2],J[7]=Q[5],J[8]=Q[8],this}setUvTransform(J,Q,$,W,Z,K,H){let Y=Math.cos(Z),X=Math.sin(Z);return this.set($*Y,$*X,-$*(Y*K+X*H)+K+J,-W*X,W*Y,-W*(-X*K+Y*H)+H+Q,0,0,1),this}scale(J,Q){return r9("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(HQ.makeScale(J,Q)),this}rotate(J){return r9("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(HQ.makeRotation(-J)),this}translate(J,Q){return r9("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(HQ.makeTranslation(J,Q)),this}makeTranslation(J,Q){if(J.isVector2)this.set(1,0,J.x,0,1,J.y,0,0,1);else this.set(1,0,J,0,1,Q,0,0,1);return this}makeRotation(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,$,Q,0,0,0,1),this}makeScale(J,Q){return this.set(J,0,0,0,Q,0,0,0,1),this}equals(J){let Q=this.elements,$=J.elements;for(let W=0;W<9;W++)if(Q[W]!==$[W])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<9;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J}clone(){return new this.constructor().fromArray(this.elements)}}var HQ=new h0,SW=new h0().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),jW=new h0().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function yH(){let J={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(Z,K,H){if(this.enabled===!1||K===H||!K||!H)return Z;if(this.spaces[K].transfer==="srgb")Z.r=L9(Z.r),Z.g=L9(Z.g),Z.b=L9(Z.b);if(this.spaces[K].primaries!==this.spaces[H].primaries)Z.applyMatrix3(this.spaces[K].toXYZ),Z.applyMatrix3(this.spaces[H].fromXYZ);if(this.spaces[H].transfer==="srgb")Z.r=j8(Z.r),Z.g=j8(Z.g),Z.b=j8(Z.b);return Z},workingToColorSpace:function(Z,K){return this.convert(Z,this.workingColorSpace,K)},colorSpaceToWorking:function(Z,K){return this.convert(Z,K,this.workingColorSpace)},getPrimaries:function(Z){return this.spaces[Z].primaries},getTransfer:function(Z){if(Z==="")return"linear";return this.spaces[Z].transfer},getToneMappingMode:function(Z){return this.spaces[Z].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(Z,K=this.workingColorSpace){return Z.fromArray(this.spaces[K].luminanceCoefficients)},define:function(Z){Object.assign(this.spaces,Z)},_getMatrix:function(Z,K,H){return Z.copy(this.spaces[H].fromXYZ).multiply(this.spaces[K].toXYZ)},_getDrawingBufferColorSpace:function(Z){return this.spaces[Z].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(Z=this.workingColorSpace){return this.spaces[Z].workingColorSpaceConfig.unpackColorSpace}},Q=[0.64,0.33,0.3,0.6,0.15,0.06],$=[0.2126,0.7152,0.0722],W=[0.3127,0.329];return J.define({["srgb-linear"]:{primaries:Q,whitePoint:W,transfer:"linear",toXYZ:SW,fromXYZ:jW,luminanceCoefficients:$,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:Q,whitePoint:W,transfer:"srgb",toXYZ:SW,fromXYZ:jW,luminanceCoefficients:$,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),J}var s0=yH();function L9(J){return J<0.04045?J*0.0773993808:Math.pow(J*0.9478672986+0.0521327014,2.4)}function j8(J){return J<0.0031308?J*12.92:1.055*Math.pow(J,0.41666)-0.055}var F8;class j${static getDataURL(J,Q="image/png"){if(/^data:/i.test(J.src))return J.src;if(typeof HTMLCanvasElement==="undefined")return J.src;let $;if(J instanceof HTMLCanvasElement)$=J;else{if(F8===void 0)F8=X7("canvas");F8.width=J.width,F8.height=J.height;let W=F8.getContext("2d");if(J instanceof ImageData)W.putImageData(J,0,0);else W.drawImage(J,0,0,J.width,J.height);$=F8}return $.toDataURL(Q)}static sRGBToLinear(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap){let Q=X7("canvas");Q.width=J.width,Q.height=J.height;let $=Q.getContext("2d");$.drawImage(J,0,0,J.width,J.height);let W=$.getImageData(0,0,J.width,J.height),Z=W.data;for(let K=0;K<Z.length;K++)Z[K]=L9(Z[K]/255)*255;return $.putImageData(W,0,0),Q}else if(J.data){let Q=J.data.slice(0);for(let $=0;$<Q.length;$++)if(Q instanceof Uint8Array||Q instanceof Uint8ClampedArray)Q[$]=Math.floor(L9(Q[$]/255)*255);else Q[$]=L9(Q[$]);return{data:Q,width:J.width,height:J.height}}else return v0("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),J}}var fH=0;class V7{constructor(J=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:fH++}),this.uuid=h9(),this.data=J,this.dataReady=!0,this.version=0}getSize(J){let Q=this.data;if(typeof HTMLVideoElement!=="undefined"&&Q instanceof HTMLVideoElement)J.set(Q.videoWidth,Q.videoHeight,0);else if(typeof VideoFrame!=="undefined"&&Q instanceof VideoFrame)J.set(Q.displayWidth,Q.displayHeight,0);else if(Q!==null)J.set(Q.width||0,Q.height||0,Q.depth||0);else J.set(0,0,0);return J}set needsUpdate(J){if(J===!0)this.version++}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.images[this.uuid]!==void 0)return J.images[this.uuid];let $={uuid:this.uuid,url:""},W=this.data;if(W!==null){let Z;if(Array.isArray(W)){Z=[];for(let K=0,H=W.length;K<H;K++)if(W[K].isDataTexture)Z.push(YQ(W[K].image));else Z.push(YQ(W[K]))}else Z=YQ(W);$.url=Z}if(!Q)J.images[this.uuid]=$;return $}}function YQ(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap)return j$.getDataURL(J);else if(J.data)return{data:Array.from(J.data),width:J.width,height:J.height,type:J.data.constructor.name};else return v0("Texture: Unable to serialize Texture."),{}}var bH=0,XQ=new y;class _J extends B9{constructor(J=_J.DEFAULT_IMAGE,Q=_J.DEFAULT_MAPPING,$=1001,W=1001,Z=1006,K=1008,H=1023,Y=1009,X=_J.DEFAULT_ANISOTROPY,U=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:bH++}),this.uuid=h9(),this.name="",this.source=new V7(J),this.mipmaps=[],this.mapping=Q,this.channel=0,this.wrapS=$,this.wrapT=W,this.magFilter=Z,this.minFilter=K,this.anisotropy=X,this.format=H,this.internalFormat=null,this.type=Y,this.offset=new F0(0,0),this.repeat=new F0(1,1),this.center=new F0(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new h0,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=U,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=J&&J.depth&&J.depth>1?!0:!1,this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(XQ).x}get height(){return this.source.getSize(XQ).y}get depth(){return this.source.getSize(XQ).z}get image(){return this.source.data}set image(J){this.source.data=J}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(J){return this.name=J.name,this.source=J.source,this.mipmaps=J.mipmaps.slice(0),this.mapping=J.mapping,this.channel=J.channel,this.wrapS=J.wrapS,this.wrapT=J.wrapT,this.magFilter=J.magFilter,this.minFilter=J.minFilter,this.anisotropy=J.anisotropy,this.format=J.format,this.internalFormat=J.internalFormat,this.type=J.type,this.normalized=J.normalized,this.offset.copy(J.offset),this.repeat.copy(J.repeat),this.center.copy(J.center),this.rotation=J.rotation,this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrix.copy(J.matrix),this.generateMipmaps=J.generateMipmaps,this.mipmapsAutoUpdate=J.mipmapsAutoUpdate,this.premultiplyAlpha=J.premultiplyAlpha,this.flipY=J.flipY,this.unpackAlignment=J.unpackAlignment,this.colorSpace=J.colorSpace,this.renderTarget=J.renderTarget,this.isRenderTargetTexture=J.isRenderTargetTexture,this.isPMREMTexture=J.isPMREMTexture,this.isArrayTexture=J.isArrayTexture,this.userData=JSON.parse(JSON.stringify(J.userData)),this.needsUpdate=!0,this}setValues(J){for(let Q in J){let $=J[Q];if($===void 0){v0(`Texture.setValues(): parameter '${Q}' has value of undefined.`);continue}let W=this[Q];if(W===void 0){v0(`Texture.setValues(): property '${Q}' does not exist.`);continue}if(W&&$&&(W.isVector2&&$.isVector2))W.copy($);else if(W&&$&&(W.isVector3&&$.isVector3))W.copy($);else if(W&&$&&(W.isMatrix3&&$.isMatrix3))W.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.textures[this.uuid]!==void 0)return J.textures[this.uuid];let $={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(J).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)$.userData=this.userData;if(!Q)J.textures[this.uuid]=$;return $}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(J){if(this.mapping!==300)return J;if(J.applyMatrix3(this.matrix),J.x<0||J.x>1)switch(this.wrapS){case 1000:J.x=J.x-Math.floor(J.x);break;case 1001:J.x=J.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.x)%2)===1)J.x=Math.ceil(J.x)-J.x;else J.x=J.x-Math.floor(J.x);break}if(J.y<0||J.y>1)switch(this.wrapT){case 1000:J.y=J.y-Math.floor(J.y);break;case 1001:J.y=J.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.y)%2)===1)J.y=Math.ceil(J.y)-J.y;else J.y=J.y-Math.floor(J.y);break}if(this.flipY)J.y=1-J.y;return J}set needsUpdate(J){if(J===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(J){if(J===!0)this.pmremVersion++}}_J.DEFAULT_IMAGE=null;_J.DEFAULT_MAPPING=300;_J.DEFAULT_ANISOTROPY=1;class NJ{static{this.prototype.isVector4=!0}constructor(J=0,Q=0,$=0,W=1){this.x=J,this.y=Q,this.z=$,this.w=W}get width(){return this.z}set width(J){this.z=J}get height(){return this.w}set height(J){this.w=J}set(J,Q,$,W){return this.x=J,this.y=Q,this.z=$,this.w=W,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this.w=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setW(J){return this.w=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;case 3:this.w=Q;break;default:throw new Error("THREE.Vector4: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this.w=J.w!==void 0?J.w:1,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this.w+=J.w,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this.w+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this.w=J.w+Q.w,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this.w+=J.w*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this.w-=J.w,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this.w-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this.w=J.w-Q.w,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this.w*=J.w,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this.w*=J,this}applyMatrix4(J){let Q=this.x,$=this.y,W=this.z,Z=this.w,K=J.elements;return this.x=K[0]*Q+K[4]*$+K[8]*W+K[12]*Z,this.y=K[1]*Q+K[5]*$+K[9]*W+K[13]*Z,this.z=K[2]*Q+K[6]*$+K[10]*W+K[14]*Z,this.w=K[3]*Q+K[7]*$+K[11]*W+K[15]*Z,this}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this.w/=J.w,this}divideScalar(J){return this.multiplyScalar(1/J)}setAxisAngleFromQuaternion(J){this.w=2*Math.acos(J.w);let Q=Math.sqrt(1-J.w*J.w);if(Q<0.0001)this.x=1,this.y=0,this.z=0;else this.x=J.x/Q,this.y=J.y/Q,this.z=J.z/Q;return this}setAxisAngleFromRotationMatrix(J){let Q,$,W,Z,K=0.01,H=0.1,Y=J.elements,X=Y[0],U=Y[4],G=Y[8],E=Y[1],N=Y[5],q=Y[9],R=Y[2],B=Y[6],D=Y[10];if(Math.abs(U-E)<0.01&&Math.abs(G-R)<0.01&&Math.abs(q-B)<0.01){if(Math.abs(U+E)<0.1&&Math.abs(G+R)<0.1&&Math.abs(q+B)<0.1&&Math.abs(X+N+D-3)<0.1)return this.set(1,0,0,0),this;Q=Math.PI;let z=(X+1)/2,I=(N+1)/2,V=(D+1)/2,_=(U+E)/4,C=(G+R)/4,O=(q+B)/4;if(z>I&&z>V)if(z<0.01)$=0,W=0.707106781,Z=0.707106781;else $=Math.sqrt(z),W=_/$,Z=C/$;else if(I>V)if(I<0.01)$=0.707106781,W=0,Z=0.707106781;else W=Math.sqrt(I),$=_/W,Z=O/W;else if(V<0.01)$=0.707106781,W=0.707106781,Z=0;else Z=Math.sqrt(V),$=C/Z,W=O/Z;return this.set($,W,Z,Q),this}let F=Math.sqrt((B-q)*(B-q)+(G-R)*(G-R)+(E-U)*(E-U));if(Math.abs(F)<0.001)F=1;return this.x=(B-q)/F,this.y=(G-R)/F,this.z=(E-U)/F,this.w=Math.acos((X+N+D-1)/2),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this.w=Q[15],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this.w=Math.min(this.w,J.w),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this.w=Math.max(this.w,J.w),this}clamp(J,Q){return this.x=l0(this.x,J.x,Q.x),this.y=l0(this.y,J.y,Q.y),this.z=l0(this.z,J.z,Q.z),this.w=l0(this.w,J.w,Q.w),this}clampScalar(J,Q){return this.x=l0(this.x,J,Q),this.y=l0(this.y,J,Q),this.z=l0(this.z,J,Q),this.w=l0(this.w,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(l0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z+this.w*J.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this.w+=(J.w-this.w)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this.w=J.w+(Q.w-J.w)*$,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z&&J.w===this.w}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this.w=J[Q+3],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J[Q+3]=this.w,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this.w=J.getW(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class v$ extends B9{constructor(J=1,Q=1,$={}){super();$=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},$),this.isRenderTarget=!0,this.width=J,this.height=Q,this.depth=$.depth,this.scissor=new NJ(0,0,J,Q),this.scissorTest=!1,this.viewport=new NJ(0,0,J,Q),this.textures=[];let W=$.count;for(let Z=0;Z<W;Z++)this.textures[Z]=new _J({width:J,height:Q,depth:$.depth}),this.textures[Z].isRenderTargetTexture=!0,this.textures[Z].renderTarget=this;this._setTextureOptions($),this.depthBuffer=$.depthBuffer,this.stencilBuffer=$.stencilBuffer,this.resolveColorBuffer=$.resolveColorBuffer,this.resolveDepthBuffer=$.resolveDepthBuffer,this.resolveStencilBuffer=$.resolveStencilBuffer,this.storeMultisampledColorBuffer=$.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=$.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=$.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=$.depthTexture,this.samples=$.samples,this.multiview=$.multiview,this.useArrayDepthTexture=$.useArrayDepthTexture}_setTextureOptions(J={}){let Q={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(J.mapping!==void 0)Q.mapping=J.mapping;if(J.wrapS!==void 0)Q.wrapS=J.wrapS;if(J.wrapT!==void 0)Q.wrapT=J.wrapT;if(J.wrapR!==void 0)Q.wrapR=J.wrapR;if(J.magFilter!==void 0)Q.magFilter=J.magFilter;if(J.minFilter!==void 0)Q.minFilter=J.minFilter;if(J.format!==void 0)Q.format=J.format;if(J.type!==void 0)Q.type=J.type;if(J.anisotropy!==void 0)Q.anisotropy=J.anisotropy;if(J.colorSpace!==void 0)Q.colorSpace=J.colorSpace;if(J.flipY!==void 0)Q.flipY=J.flipY;if(J.generateMipmaps!==void 0)Q.generateMipmaps=J.generateMipmaps;if(J.mipmapsAutoUpdate!==void 0)Q.mipmapsAutoUpdate=J.mipmapsAutoUpdate;if(J.internalFormat!==void 0)Q.internalFormat=J.internalFormat;for(let $=0;$<this.textures.length;$++)this.textures[$].setValues(Q)}get texture(){return this.textures[0]}set texture(J){this.textures[0]=J}set depthTexture(J){if(this._depthTexture!==null&&this._depthTexture.renderTarget===this)this._depthTexture.renderTarget=null;if(J!==null&&J.renderTarget===null)J.renderTarget=this;this._depthTexture=J}get depthTexture(){return this._depthTexture}setSize(J,Q,$=1){if(this.width!==J||this.height!==Q||this.depth!==$){this.width=J,this.height=Q,this.depth=$;for(let W=0,Z=this.textures.length;W<Z;W++)if(this.textures[W].image.width=J,this.textures[W].image.height=Q,this.textures[W].image.depth=$,this.textures[W].isData3DTexture!==!0)this.textures[W].isArrayTexture=this.textures[W].image.depth>1;this.dispose()}this.viewport.set(0,0,J,Q),this.scissor.set(0,0,J,Q)}clone(){return new this.constructor().copy(this)}copy(J){this.width=J.width,this.height=J.height,this.depth=J.depth,this.scissor.copy(J.scissor),this.scissorTest=J.scissorTest,this.viewport.copy(J.viewport),this.textures.length=0;for(let Q=0,$=J.textures.length;Q<$;Q++){this.textures[Q]=J.textures[Q].clone(),this.textures[Q].isRenderTargetTexture=!0,this.textures[Q].renderTarget=this;let W=Object.assign({},J.textures[Q].image);this.textures[Q].source=new V7(W)}if(this.depthBuffer=J.depthBuffer,this.stencilBuffer=J.stencilBuffer,this.resolveColorBuffer=J.resolveColorBuffer,this.resolveDepthBuffer=J.resolveDepthBuffer,this.resolveStencilBuffer=J.resolveStencilBuffer,this.storeMultisampledColorBuffer=J.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=J.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=J.storeMultisampledStencilBuffer,J.depthTexture!==null)if(J.depthTexture.renderTarget===J){let Q=J.depthTexture.clone();Q.renderTarget=null,this.depthTexture=Q}else this.depthTexture=J.depthTexture;else this.depthTexture=null;return this.samples=J.samples,this.multiview=J.multiview,this.useArrayDepthTexture=J.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class nJ extends v${constructor(J=1,Q=1,$={}){super(J,Q,$);this.isWebGLRenderTarget=!0}}class _6 extends _J{constructor(J=null,Q=1,$=1,W=1){super(null);this.isDataArrayTexture=!0,this.image={data:J,width:Q,height:$,depth:W},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}addLayerUpdate(J){this.layerUpdates.add(J)}clearLayerUpdates(){this.layerUpdates.clear()}}class y$ extends _J{constructor(J=null,Q=1,$=1,W=1){super(null);this.isData3DTexture=!0,this.image={data:J,width:Q,height:$,depth:W},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}}class r0{static{this.prototype.isMatrix4=!0}constructor(J,Q,$,W,Z,K,H,Y,X,U,G,E,N,q,R,B){if(this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],J!==void 0)this.set(J,Q,$,W,Z,K,H,Y,X,U,G,E,N,q,R,B)}set(J,Q,$,W,Z,K,H,Y,X,U,G,E,N,q,R,B){let D=this.elements;return D[0]=J,D[4]=Q,D[8]=$,D[12]=W,D[1]=Z,D[5]=K,D[9]=H,D[13]=Y,D[2]=X,D[6]=U,D[10]=G,D[14]=E,D[3]=N,D[7]=q,D[11]=R,D[15]=B,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r0().fromArray(this.elements)}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],Q[9]=$[9],Q[10]=$[10],Q[11]=$[11],Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],Q[15]=$[15],this}copyPosition(J){let Q=this.elements,$=J.elements;return Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],this}setFromMatrix3(J){let Q=J.elements;return this.set(Q[0],Q[3],Q[6],0,Q[1],Q[4],Q[7],0,Q[2],Q[5],Q[8],0,0,0,0,1),this}extractBasis(J,Q,$){if(this.determinantAffine()===0)return J.set(1,0,0),Q.set(0,1,0),$.set(0,0,1),this;return J.setFromMatrixColumn(this,0),Q.setFromMatrixColumn(this,1),$.setFromMatrixColumn(this,2),this}makeBasis(J,Q,$){return this.set(J.x,Q.x,$.x,0,J.y,Q.y,$.y,0,J.z,Q.z,$.z,0,0,0,0,1),this}extractRotation(J){if(J.determinantAffine()===0)return this.identity();let Q=this.elements,$=J.elements,W=1/D8.setFromMatrixColumn(J,0).length(),Z=1/D8.setFromMatrixColumn(J,1).length(),K=1/D8.setFromMatrixColumn(J,2).length();return Q[0]=$[0]*W,Q[1]=$[1]*W,Q[2]=$[2]*W,Q[3]=0,Q[4]=$[4]*Z,Q[5]=$[5]*Z,Q[6]=$[6]*Z,Q[7]=0,Q[8]=$[8]*K,Q[9]=$[9]*K,Q[10]=$[10]*K,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromEuler(J){let Q=this.elements,$=J.x,W=J.y,Z=J.z,K=Math.cos($),H=Math.sin($),Y=Math.cos(W),X=Math.sin(W),U=Math.cos(Z),G=Math.sin(Z);if(J.order==="XYZ"){let E=K*U,N=K*G,q=H*U,R=H*G;Q[0]=Y*U,Q[4]=-Y*G,Q[8]=X,Q[1]=N+q*X,Q[5]=E-R*X,Q[9]=-H*Y,Q[2]=R-E*X,Q[6]=q+N*X,Q[10]=K*Y}else if(J.order==="YXZ"){let E=Y*U,N=Y*G,q=X*U,R=X*G;Q[0]=E+R*H,Q[4]=q*H-N,Q[8]=K*X,Q[1]=K*G,Q[5]=K*U,Q[9]=-H,Q[2]=N*H-q,Q[6]=R+E*H,Q[10]=K*Y}else if(J.order==="ZXY"){let E=Y*U,N=Y*G,q=X*U,R=X*G;Q[0]=E-R*H,Q[4]=-K*G,Q[8]=q+N*H,Q[1]=N+q*H,Q[5]=K*U,Q[9]=R-E*H,Q[2]=-K*X,Q[6]=H,Q[10]=K*Y}else if(J.order==="ZYX"){let E=K*U,N=K*G,q=H*U,R=H*G;Q[0]=Y*U,Q[4]=q*X-N,Q[8]=E*X+R,Q[1]=Y*G,Q[5]=R*X+E,Q[9]=N*X-q,Q[2]=-X,Q[6]=H*Y,Q[10]=K*Y}else if(J.order==="YZX"){let E=K*Y,N=K*X,q=H*Y,R=H*X;Q[0]=Y*U,Q[4]=R-E*G,Q[8]=q*G+N,Q[1]=G,Q[5]=K*U,Q[9]=-H*U,Q[2]=-X*U,Q[6]=N*G+q,Q[10]=E-R*G}else if(J.order==="XZY"){let E=K*Y,N=K*X,q=H*Y,R=H*X;Q[0]=Y*U,Q[4]=-G,Q[8]=X*U,Q[1]=E*G+R,Q[5]=K*U,Q[9]=N*G-q,Q[2]=q*G-N,Q[6]=H*U,Q[10]=R*G+E}return Q[3]=0,Q[7]=0,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromQuaternion(J){return this.compose(hH,J,xH)}lookAt(J,Q,$){let W=this.elements;if(gJ.subVectors(J,Q),gJ.lengthSq()===0)gJ.z=1;if(gJ.normalize(),C9.crossVectors($,gJ),C9.lengthSq()===0){if(Math.abs($.z)===1)gJ.x+=0.0001;else gJ.z+=0.0001;gJ.normalize(),C9.crossVectors($,gJ)}return C9.normalize(),g7.crossVectors(gJ,C9),W[0]=C9.x,W[4]=g7.x,W[8]=gJ.x,W[1]=C9.y,W[5]=g7.y,W[9]=gJ.y,W[2]=C9.z,W[6]=g7.z,W[10]=gJ.z,this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,W=Q.elements,Z=this.elements,K=$[0],H=$[4],Y=$[8],X=$[12],U=$[1],G=$[5],E=$[9],N=$[13],q=$[2],R=$[6],B=$[10],D=$[14],F=$[3],z=$[7],I=$[11],V=$[15],_=W[0],C=W[4],O=W[8],k=W[12],w=W[1],d=W[5],S=W[9],T=W[13],m=W[2],P=W[6],x=W[10],u=W[14],b=W[3],$0=W[7],c=W[11],r=W[15];return Z[0]=K*_+H*w+Y*m+X*b,Z[4]=K*C+H*d+Y*P+X*$0,Z[8]=K*O+H*S+Y*x+X*c,Z[12]=K*k+H*T+Y*u+X*r,Z[1]=U*_+G*w+E*m+N*b,Z[5]=U*C+G*d+E*P+N*$0,Z[9]=U*O+G*S+E*x+N*c,Z[13]=U*k+G*T+E*u+N*r,Z[2]=q*_+R*w+B*m+D*b,Z[6]=q*C+R*d+B*P+D*$0,Z[10]=q*O+R*S+B*x+D*c,Z[14]=q*k+R*T+B*u+D*r,Z[3]=F*_+z*w+I*m+V*b,Z[7]=F*C+z*d+I*P+V*$0,Z[11]=F*O+z*S+I*x+V*c,Z[15]=F*k+z*T+I*u+V*r,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[4]*=J,Q[8]*=J,Q[12]*=J,Q[1]*=J,Q[5]*=J,Q[9]*=J,Q[13]*=J,Q[2]*=J,Q[6]*=J,Q[10]*=J,Q[14]*=J,Q[3]*=J,Q[7]*=J,Q[11]*=J,Q[15]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[4],W=J[8],Z=J[12],K=J[1],H=J[5],Y=J[9],X=J[13],U=J[2],G=J[6],E=J[10],N=J[14],q=J[3],R=J[7],B=J[11],D=J[15],F=Y*N-X*E,z=H*N-X*G,I=H*E-Y*G,V=K*N-X*U,_=K*E-Y*U,C=K*G-H*U;return Q*(R*F-B*z+D*I)-$*(q*F-B*V+D*_)+W*(q*z-R*V+D*C)-Z*(q*I-R*_+B*C)}determinantAffine(){let J=this.elements,Q=J[0],$=J[4],W=J[8],Z=J[1],K=J[5],H=J[9],Y=J[2],X=J[6],U=J[10];return Q*(K*U-H*X)-$*(Z*U-H*Y)+W*(Z*X-K*Y)}transpose(){let J=this.elements,Q;return Q=J[1],J[1]=J[4],J[4]=Q,Q=J[2],J[2]=J[8],J[8]=Q,Q=J[6],J[6]=J[9],J[9]=Q,Q=J[3],J[3]=J[12],J[12]=Q,Q=J[7],J[7]=J[13],J[13]=Q,Q=J[11],J[11]=J[14],J[14]=Q,this}setPosition(J,Q,$){let W=this.elements;if(J.isVector3)W[12]=J.x,W[13]=J.y,W[14]=J.z;else W[12]=J,W[13]=Q,W[14]=$;return this}invert(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8],G=J[9],E=J[10],N=J[11],q=J[12],R=J[13],B=J[14],D=J[15],F=Q*H-$*K,z=Q*Y-W*K,I=Q*X-Z*K,V=$*Y-W*H,_=$*X-Z*H,C=W*X-Z*Y,O=U*R-G*q,k=U*B-E*q,w=U*D-N*q,d=G*B-E*R,S=G*D-N*R,T=E*D-N*B,m=F*T-z*S+I*d+V*w-_*k+C*O;if(m===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let P=1/m;return J[0]=(H*T-Y*S+X*d)*P,J[1]=(W*S-$*T-Z*d)*P,J[2]=(R*C-B*_+D*V)*P,J[3]=(E*_-G*C-N*V)*P,J[4]=(Y*w-K*T-X*k)*P,J[5]=(Q*T-W*w+Z*k)*P,J[6]=(B*I-q*C-D*z)*P,J[7]=(U*C-E*I+N*z)*P,J[8]=(K*S-H*w+X*O)*P,J[9]=($*w-Q*S-Z*O)*P,J[10]=(q*_-R*I+D*F)*P,J[11]=(G*I-U*_-N*F)*P,J[12]=(H*k-K*d-Y*O)*P,J[13]=(Q*d-$*k+W*O)*P,J[14]=(R*z-q*V-B*F)*P,J[15]=(U*V-G*z+E*F)*P,this}scale(J){let Q=this.elements,$=J.x,W=J.y,Z=J.z;return Q[0]*=$,Q[4]*=W,Q[8]*=Z,Q[1]*=$,Q[5]*=W,Q[9]*=Z,Q[2]*=$,Q[6]*=W,Q[10]*=Z,Q[3]*=$,Q[7]*=W,Q[11]*=Z,this}getMaxScaleOnAxis(){let J=this.elements,Q=J[0]*J[0]+J[1]*J[1]+J[2]*J[2],$=J[4]*J[4]+J[5]*J[5]+J[6]*J[6],W=J[8]*J[8]+J[9]*J[9]+J[10]*J[10];return Math.sqrt(Math.max(Q,$,W))}makeTranslation(J,Q,$){if(J.isVector3)this.set(1,0,0,J.x,0,1,0,J.y,0,0,1,J.z,0,0,0,1);else this.set(1,0,0,J,0,1,0,Q,0,0,1,$,0,0,0,1);return this}makeRotationX(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(1,0,0,0,0,Q,-$,0,0,$,Q,0,0,0,0,1),this}makeRotationY(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,0,$,0,0,1,0,0,-$,0,Q,0,0,0,0,1),this}makeRotationZ(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,0,$,Q,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(J,Q){let $=Math.cos(Q),W=Math.sin(Q),Z=1-$,K=J.x,H=J.y,Y=J.z,X=Z*K,U=Z*H;return this.set(X*K+$,X*H-W*Y,X*Y+W*H,0,X*H+W*Y,U*H+$,U*Y-W*K,0,X*Y-W*H,U*Y+W*K,Z*Y*Y+$,0,0,0,0,1),this}makeScale(J,Q,$){return this.set(J,0,0,0,0,Q,0,0,0,0,$,0,0,0,0,1),this}makeShear(J,Q,$,W,Z,K){return this.set(1,$,Z,0,J,1,K,0,Q,W,1,0,0,0,0,1),this}compose(J,Q,$){let W=this.elements,Z=Q._x,K=Q._y,H=Q._z,Y=Q._w,X=Z+Z,U=K+K,G=H+H,E=Z*X,N=Z*U,q=Z*G,R=K*U,B=K*G,D=H*G,F=Y*X,z=Y*U,I=Y*G,V=$.x,_=$.y,C=$.z;return W[0]=(1-(R+D))*V,W[1]=(N+I)*V,W[2]=(q-z)*V,W[3]=0,W[4]=(N-I)*_,W[5]=(1-(E+D))*_,W[6]=(B+F)*_,W[7]=0,W[8]=(q+z)*C,W[9]=(B-F)*C,W[10]=(1-(E+R))*C,W[11]=0,W[12]=J.x,W[13]=J.y,W[14]=J.z,W[15]=1,this}decompose(J,Q,$){let W=this.elements;J.x=W[12],J.y=W[13],J.z=W[14];let Z=this.determinantAffine();if(Z===0)return $.set(1,1,1),Q.identity(),this;let K=D8.set(W[0],W[1],W[2]).length(),H=D8.set(W[4],W[5],W[6]).length(),Y=D8.set(W[8],W[9],W[10]).length();if(Z<0)K=-K;tJ.copy(this);let X=1/K,U=1/H,G=1/Y;return tJ.elements[0]*=X,tJ.elements[1]*=X,tJ.elements[2]*=X,tJ.elements[4]*=U,tJ.elements[5]*=U,tJ.elements[6]*=U,tJ.elements[8]*=G,tJ.elements[9]*=G,tJ.elements[10]*=G,Q.setFromRotationMatrix(tJ),$.x=K,$.y=H,$.z=Y,this}makePerspective(J,Q,$,W,Z,K,H=2000,Y=!1){let X=this.elements,U=2*Z/(Q-J),G=2*Z/($-W),E=(Q+J)/(Q-J),N=($+W)/($-W),q,R;if(Y)q=Z/(K-Z),R=K*Z/(K-Z);else if(H===2000)q=-(K+Z)/(K-Z),R=-2*K*Z/(K-Z);else if(H===2001)q=-K/(K-Z),R=-K*Z/(K-Z);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+H);return X[0]=U,X[4]=0,X[8]=E,X[12]=0,X[1]=0,X[5]=G,X[9]=N,X[13]=0,X[2]=0,X[6]=0,X[10]=q,X[14]=R,X[3]=0,X[7]=0,X[11]=-1,X[15]=0,this}makeOrthographic(J,Q,$,W,Z,K,H=2000,Y=!1){let X=this.elements,U=2/(Q-J),G=2/($-W),E=-(Q+J)/(Q-J),N=-($+W)/($-W),q,R;if(Y)q=1/(K-Z),R=K/(K-Z);else if(H===2000)q=-2/(K-Z),R=-(K+Z)/(K-Z);else if(H===2001)q=-1/(K-Z),R=-Z/(K-Z);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+H);return X[0]=U,X[4]=0,X[8]=0,X[12]=E,X[1]=0,X[5]=G,X[9]=0,X[13]=N,X[2]=0,X[6]=0,X[10]=q,X[14]=R,X[3]=0,X[7]=0,X[11]=0,X[15]=1,this}equals(J){let Q=this.elements,$=J.elements;for(let W=0;W<16;W++)if(Q[W]!==$[W])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<16;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J[Q+9]=$[9],J[Q+10]=$[10],J[Q+11]=$[11],J[Q+12]=$[12],J[Q+13]=$[13],J[Q+14]=$[14],J[Q+15]=$[15],J}}var D8=new y,tJ=new r0,hH=new y(0,0,0),xH=new y(1,1,1),C9=new y,g7=new y,gJ=new y,vW=new r0,yW=new W9;class lJ{constructor(J=0,Q=0,$=0,W=lJ.DEFAULT_ORDER){this.isEuler=!0,this._x=J,this._y=Q,this._z=$,this._order=W}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get order(){return this._order}set order(J){this._order=J,this._onChangeCallback()}set(J,Q,$,W=this._order){return this._x=J,this._y=Q,this._z=$,this._order=W,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(J){return this._x=J._x,this._y=J._y,this._z=J._z,this._order=J._order,this._onChangeCallback(),this}setFromRotationMatrix(J,Q=this._order,$=!0){let W=J.elements,Z=W[0],K=W[4],H=W[8],Y=W[1],X=W[5],U=W[9],G=W[2],E=W[6],N=W[10];switch(Q){case"XYZ":if(this._y=Math.asin(l0(H,-1,1)),Math.abs(H)<0.9999999)this._x=Math.atan2(-U,N),this._z=Math.atan2(-K,Z);else this._x=Math.atan2(E,X),this._z=0;break;case"YXZ":if(this._x=Math.asin(-l0(U,-1,1)),Math.abs(U)<0.9999999)this._y=Math.atan2(H,N),this._z=Math.atan2(Y,X);else this._y=Math.atan2(-G,Z),this._z=0;break;case"ZXY":if(this._x=Math.asin(l0(E,-1,1)),Math.abs(E)<0.9999999)this._y=Math.atan2(-G,N),this._z=Math.atan2(-K,X);else this._y=0,this._z=Math.atan2(Y,Z);break;case"ZYX":if(this._y=Math.asin(-l0(G,-1,1)),Math.abs(G)<0.9999999)this._x=Math.atan2(E,N),this._z=Math.atan2(Y,Z);else this._x=0,this._z=Math.atan2(-K,X);break;case"YZX":if(this._z=Math.asin(l0(Y,-1,1)),Math.abs(Y)<0.9999999)this._x=Math.atan2(-U,X),this._y=Math.atan2(-G,Z);else this._x=0,this._y=Math.atan2(H,N);break;case"XZY":if(this._z=Math.asin(-l0(K,-1,1)),Math.abs(K)<0.9999999)this._x=Math.atan2(E,X),this._y=Math.atan2(H,Z);else this._x=Math.atan2(-U,N),this._y=0;break;default:v0("Euler: .setFromRotationMatrix() encountered an unknown order: "+Q)}if(this._order=Q,$===!0)this._onChangeCallback();return this}setFromQuaternion(J,Q,$){return vW.makeRotationFromQuaternion(J),this.setFromRotationMatrix(vW,Q,$)}setFromVector3(J,Q=this._order){return this.set(J.x,J.y,J.z,Q)}reorder(J){return yW.setFromEuler(this),this.setFromQuaternion(yW,J)}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._order===this._order}fromArray(J){if(this._x=J[0],this._y=J[1],this._z=J[2],J[3]!==void 0)this._order=J[3];return this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._order,J}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}lJ.DEFAULT_ORDER="XYZ";class P6{constructor(){this.mask=1}set(J){this.mask=(1<<J|0)>>>0}enable(J){this.mask|=1<<J|0}enableAll(){this.mask=-1}toggle(J){this.mask^=1<<J|0}disable(J){this.mask&=~(1<<J|0)}disableAll(){this.mask=0}test(J){return(this.mask&J.mask)!==0}isEnabled(J){return(this.mask&(1<<J|0))!==0}}var gH=0,fW=new y,O8=new W9,F9=new r0,p7=new y,a8=new y,pH=new y,mH=new W9,bW=new y(1,0,0),hW=new y(0,1,0),xW=new y(0,0,1),gW={type:"added"},lH={type:"removed"},R8={type:"childadded",child:null},UQ={type:"childremoved",child:null};class qJ extends B9{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:gH++}),this.uuid=h9(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=qJ.DEFAULT_UP.clone();let J=new y,Q=new lJ,$=new W9,W=new y(1,1,1);function Z(){$.setFromEuler(Q,!1)}function K(){Q.setFromQuaternion($,void 0,!1)}Q._onChange(Z),$._onChange(K),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:J},rotation:{configurable:!0,enumerable:!0,value:Q},quaternion:{configurable:!0,enumerable:!0,value:$},scale:{configurable:!0,enumerable:!0,value:W},modelViewMatrix:{value:new r0},normalMatrix:{value:new h0}}),this.matrix=new r0,this.matrixWorld=new r0,this.matrixAutoUpdate=qJ.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=qJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new P6,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrix.premultiply(J),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null)this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(J){return this.quaternion.premultiply(J),this}setRotationFromAxisAngle(J,Q){this.quaternion.setFromAxisAngle(J,Q)}setRotationFromEuler(J){this.quaternion.setFromEuler(J,!0)}setRotationFromMatrix(J){this.quaternion.setFromRotationMatrix(J)}setRotationFromQuaternion(J){this.quaternion.copy(J)}rotateOnAxis(J,Q){return O8.setFromAxisAngle(J,Q),this.quaternion.multiply(O8),this}rotateOnWorldAxis(J,Q){return O8.setFromAxisAngle(J,Q),this.quaternion.premultiply(O8),this}rotateX(J){return this.rotateOnAxis(bW,J)}rotateY(J){return this.rotateOnAxis(hW,J)}rotateZ(J){return this.rotateOnAxis(xW,J)}translateOnAxis(J,Q){return fW.copy(J).applyQuaternion(this.quaternion),this.position.add(fW.multiplyScalar(Q)),this}translateX(J){return this.translateOnAxis(bW,J)}translateY(J){return this.translateOnAxis(hW,J)}translateZ(J){return this.translateOnAxis(xW,J)}localToWorld(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(this.matrixWorld)}worldToLocal(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(F9.copy(this.matrixWorld).invert())}lookAt(J,Q,$){if(J.isVector3)p7.copy(J);else p7.set(J,Q,$);let W=this.parent;if(this.updateWorldMatrix(!0,!1),a8.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)F9.lookAt(a8,p7,this.up);else F9.lookAt(p7,a8,this.up);if(this.quaternion.setFromRotationMatrix(F9),W)F9.extractRotation(W.matrixWorld),O8.setFromRotationMatrix(F9),this.quaternion.premultiply(O8.invert())}add(J){if(arguments.length>1){for(let Q=0;Q<arguments.length;Q++)this.add(arguments[Q]);return this}if(J===this)return f0("Object3D.add: object can't be added as a child of itself.",J),this;if(J&&J.isObject3D)J.removeFromParent(),J.parent=this,this.children.push(J),J.dispatchEvent(gW),R8.child=J,this.dispatchEvent(R8),R8.child=null;else f0("Object3D.add: object not an instance of THREE.Object3D.",J);return this}remove(J){if(arguments.length>1){for(let $=0;$<arguments.length;$++)this.remove(arguments[$]);return this}let Q=this.children.indexOf(J);if(Q!==-1)J.parent=null,this.children.splice(Q,1),J.dispatchEvent(lH),UQ.child=J,this.dispatchEvent(UQ),UQ.child=null;return this}removeFromParent(){let J=this.parent;if(J!==null)J.remove(this);return this}clear(){return this.remove(...this.children)}attach(J){if(this.updateWorldMatrix(!0,!1),F9.copy(this.matrixWorld).invert(),J.parent!==null)J.parent.updateWorldMatrix(!0,!1),F9.multiply(J.parent.matrixWorld);return J.applyMatrix4(F9),J.removeFromParent(),J.parent=this,this.children.push(J),J.updateWorldMatrix(!1,!0),J.dispatchEvent(gW),R8.child=J,this.dispatchEvent(R8),R8.child=null,this}getObjectById(J){return this.getObjectByProperty("id",J)}getObjectByName(J){return this.getObjectByProperty("name",J)}getObjectByProperty(J,Q){if(this[J]===Q)return this;for(let $=0,W=this.children.length;$<W;$++){let K=this.children[$].getObjectByProperty(J,Q);if(K!==void 0)return K}return}getObjectsByProperty(J,Q,$=[]){if(this[J]===Q)$.push(this);let W=this.children;for(let Z=0,K=W.length;Z<K;Z++)W[Z].getObjectsByProperty(J,Q,$);return $}getWorldPosition(J){return this.updateWorldMatrix(!0,!1),J.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(a8,J,pH),J}getWorldScale(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(a8,mH,J),J}getWorldDirection(J){this.updateWorldMatrix(!0,!1);let Q=this.matrixWorld.elements;return J.set(Q[8],Q[9],Q[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(J){J(this);let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].traverse(J)}traverseVisible(J){if(this.visible===!1)return;J(this);let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].traverseVisible(J)}traverseAncestors(J){let Q=this.parent;if(Q!==null)J(Q),Q.traverseAncestors(J)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let J=this.pivot;if(J!==null){let{x:Q,y:$,z:W}=J,Z=this.matrix.elements;Z[12]+=Q-Z[0]*Q-Z[4]*$-Z[8]*W,Z[13]+=$-Z[1]*Q-Z[5]*$-Z[9]*W,Z[14]+=W-Z[2]*Q-Z[6]*$-Z[10]*W}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||J){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,J=!0}let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].updateMatrixWorld(J)}updateWorldMatrix(J,Q,$=!1){let W=this.parent;if(J===!0&&W!==null)W.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||$){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,$=!0}if(Q===!0){let Z=this.children;for(let K=0,H=Z.length;K<H;K++)Z[K].updateWorldMatrix(!1,!0,$)}}toJSON(J){let Q=J===void 0||typeof J==="string",$={};if(Q)J={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},$.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let W={};if(W.uuid=this.uuid,W.type=this.type,W.name=this.name,W.castShadow=this.castShadow,W.receiveShadow=this.receiveShadow,W.visible=this.visible,W.frustumCulled=this.frustumCulled,W.renderOrder=this.renderOrder,W.static=this.static,W.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0)W.userData=this.userData;if(W.layers=this.layers.mask,W.matrix=this.matrix.toArray(),W.up=this.up.toArray(),this.pivot!==null)W.pivot=this.pivot.toArray();if(this.morphTargetDictionary!==void 0)W.morphTargetDictionary=Object.assign({},this.morphTargetDictionary);if(this.morphTargetInfluences!==void 0)W.morphTargetInfluences=this.morphTargetInfluences.slice();if(this.isInstancedMesh){if(W.type="InstancedMesh",W.count=this.count,W.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)W.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(W.type="BatchedMesh",W.perObjectFrustumCulled=this.perObjectFrustumCulled,W.sortObjects=this.sortObjects,W.drawRanges=this._drawRanges,W.reservedRanges=this._reservedRanges,W.geometryInfo=this._geometryInfo.map((H)=>({...H,boundingBox:H.boundingBox?H.boundingBox.toJSON():void 0,boundingSphere:H.boundingSphere?H.boundingSphere.toJSON():void 0})),W.instanceInfo=this._instanceInfo.map((H)=>({...H})),W.availableInstanceIds=this._availableInstanceIds.slice(),W.availableGeometryIds=this._availableGeometryIds.slice(),W.nextIndexStart=this._nextIndexStart,W.nextVertexStart=this._nextVertexStart,W.geometryCount=this._geometryCount,W.maxInstanceCount=this._maxInstanceCount,W.maxVertexCount=this._maxVertexCount,W.maxIndexCount=this._maxIndexCount,W.geometryInitialized=this._geometryInitialized,W.matricesTexture=this._matricesTexture.toJSON(J),W.indirectTexture=this._indirectTexture.toJSON(J),this._colorsTexture!==null)W.colorsTexture=this._colorsTexture.toJSON(J);if(this.boundingSphere!==null)W.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)W.boundingBox=this.boundingBox.toJSON()}function Z(H,Y){if(H[Y.uuid]===void 0)H[Y.uuid]=Y.toJSON(J);return Y.uuid}if(this.isScene){if(this.background){if(this.background.isColor)W.background=this.background.toJSON();else if(this.background.isTexture)W.background=this.background.toJSON(J).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)W.environment=this.environment.toJSON(J).uuid}else if(this.isMesh||this.isLine||this.isPoints){W.geometry=Z(J.geometries,this.geometry);let H=this.geometry.parameters;if(H!==void 0&&H.shapes!==void 0){let Y=H.shapes;if(Array.isArray(Y))for(let X=0,U=Y.length;X<U;X++){let G=Y[X];Z(J.shapes,G)}else Z(J.shapes,Y)}}if(this.isSkinnedMesh){if(W.bindMode=this.bindMode,W.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)Z(J.skeletons,this.skeleton),W.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let H=[];for(let Y=0,X=this.material.length;Y<X;Y++)H.push(Z(J.materials,this.material[Y]));W.material=H}else W.material=Z(J.materials,this.material);if(this.children.length>0){W.children=[];for(let H=0;H<this.children.length;H++)W.children.push(this.children[H].toJSON(J).object)}if(this.animations.length>0){W.animations=[];for(let H=0;H<this.animations.length;H++){let Y=this.animations[H];W.animations.push(Z(J.animations,Y))}}if(Q){let H=K(J.geometries),Y=K(J.materials),X=K(J.textures),U=K(J.images),G=K(J.shapes),E=K(J.skeletons),N=K(J.animations),q=K(J.nodes);if(H.length>0)$.geometries=H;if(Y.length>0)$.materials=Y;if(X.length>0)$.textures=X;if(U.length>0)$.images=U;if(G.length>0)$.shapes=G;if(E.length>0)$.skeletons=E;if(N.length>0)$.animations=N;if(q.length>0)$.nodes=q}return $.object=W,$;function K(H){let Y=[];for(let X in H){let U=H[X];delete U.metadata,Y.push(U)}return Y}}clone(J){return new this.constructor().copy(this,J)}copy(J,Q=!0){if(this.name=J.name,this.up.copy(J.up),this.position.copy(J.position),this.rotation.order=J.rotation.order,this.quaternion.copy(J.quaternion),this.scale.copy(J.scale),this.pivot=J.pivot!==null?J.pivot.clone():null,this.matrix.copy(J.matrix),this.matrixWorld.copy(J.matrixWorld),this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrixWorldAutoUpdate=J.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=J.matrixWorldNeedsUpdate,this.layers.mask=J.layers.mask,this.visible=J.visible,this.castShadow=J.castShadow,this.receiveShadow=J.receiveShadow,this.frustumCulled=J.frustumCulled,this.renderOrder=J.renderOrder,this.static=J.static,this.animations=J.animations.slice(),this.userData=JSON.parse(JSON.stringify(J.userData)),Q===!0)for(let $=0;$<J.children.length;$++){let W=J.children[$];this.add(W.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}qJ.DEFAULT_UP=new y(0,1,0);qJ.DEFAULT_MATRIX_AUTO_UPDATE=!0;qJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class jJ extends qJ{constructor(){super();this.isGroup=!0,this.type="Group"}}var dH={type:"move"};class k7{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new jJ,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new jJ,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new y;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new jJ,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new y,this._grip.eventsEnabled=!1;return this._grip}dispatchEvent(J){if(this._targetRay!==null)this._targetRay.dispatchEvent(J);if(this._grip!==null)this._grip.dispatchEvent(J);if(this._hand!==null)this._hand.dispatchEvent(J);return this}connect(J){if(J&&J.hand){let Q=this._hand;if(Q)for(let $ of J.hand.values())this._getHandJoint(Q,$)}return this.dispatchEvent({type:"connected",data:J}),this}disconnect(J){if(this.dispatchEvent({type:"disconnected",data:J}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(J,Q,$){let W=null,Z=null,K=null,H=this._targetRay,Y=this._grip,X=this._hand;if(J&&Q.session.visibilityState!=="visible-blurred"){if(X&&J.hand){K=!0;for(let R of J.hand.values()){let B=Q.getJointPose(R,$),D=this._getHandJoint(X,R);if(B!==null)D.matrix.fromArray(B.transform.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale),D.matrixWorldNeedsUpdate=!0,D.jointRadius=B.radius;D.visible=B!==null}let U=X.joints["index-finger-tip"],G=X.joints["thumb-tip"],E=U.position.distanceTo(G.position),N=0.02,q=0.005;if(X.inputState.pinching&&E>N+q)X.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:J.handedness,target:this});else if(!X.inputState.pinching&&E<=N-q)X.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:J.handedness,target:this})}else if(Y!==null&&J.gripSpace){if(Z=Q.getPose(J.gripSpace,$),Z!==null){if(Y.matrix.fromArray(Z.transform.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldNeedsUpdate=!0,Z.linearVelocity)Y.hasLinearVelocity=!0,Y.linearVelocity.copy(Z.linearVelocity);else Y.hasLinearVelocity=!1;if(Z.angularVelocity)Y.hasAngularVelocity=!0,Y.angularVelocity.copy(Z.angularVelocity);else Y.hasAngularVelocity=!1;if(Y.eventsEnabled)Y.dispatchEvent({type:"gripUpdated",data:J,target:this})}}if(H!==null){if(W=Q.getPose(J.targetRaySpace,$),W===null&&Z!==null)W=Z;if(W!==null){if(H.matrix.fromArray(W.transform.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale),H.matrixWorldNeedsUpdate=!0,W.linearVelocity)H.hasLinearVelocity=!0,H.linearVelocity.copy(W.linearVelocity);else H.hasLinearVelocity=!1;if(W.angularVelocity)H.hasAngularVelocity=!0,H.angularVelocity.copy(W.angularVelocity);else H.hasAngularVelocity=!1;this.dispatchEvent(dH)}}}if(H!==null)H.visible=W!==null;if(Y!==null)Y.visible=Z!==null;if(X!==null)X.visible=K!==null;return this}_getHandJoint(J,Q){if(J.joints[Q.jointName]===void 0){let $=new jJ;$.matrixAutoUpdate=!1,$.visible=!1,J.joints[Q.jointName]=$,J.add($)}return J.joints[Q.jointName]}}var EK={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},T9={h:0,s:0,l:0},m7={h:0,s:0,l:0};function NQ(J,Q,$){if($<0)$+=1;if($>1)$-=1;if($<0.16666666666666666)return J+(Q-J)*6*$;if($<0.5)return Q;if($<0.6666666666666666)return J+(Q-J)*6*(0.6666666666666666-$);return J}class b0{constructor(J,Q,$){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(J,Q,$)}set(J,Q,$){if(Q===void 0&&$===void 0){let W=J;if(W&&W.isColor)this.copy(W);else if(typeof W==="number")this.setHex(W);else if(typeof W==="string")this.setStyle(W)}else this.setRGB(J,Q,$);return this}setScalar(J){return this.r=J,this.g=J,this.b=J,this}setHex(J,Q="srgb"){return J=Math.floor(J),this.r=(J>>16&255)/255,this.g=(J>>8&255)/255,this.b=(J&255)/255,s0.colorSpaceToWorking(this,Q),this}setRGB(J,Q,$,W=s0.workingColorSpace){return this.r=J,this.g=Q,this.b=$,s0.colorSpaceToWorking(this,W),this}setHSL(J,Q,$,W=s0.workingColorSpace){if(J=vH(J,1),Q=l0(Q,0,1),$=l0($,0,1),Q===0)this.r=this.g=this.b=$;else{let Z=$<=0.5?$*(1+Q):$+Q-$*Q,K=2*$-Z;this.r=NQ(K,Z,J+0.3333333333333333),this.g=NQ(K,Z,J),this.b=NQ(K,Z,J-0.3333333333333333)}return s0.colorSpaceToWorking(this,W),this}setStyle(J,Q="srgb"){function $(Z){if(Z===void 0)return;if(parseFloat(Z)<1)v0("Color: Alpha component of "+J+" will be ignored.")}let W;if(W=/^(\w+)\(([^\)]*)\)/.exec(J)){let Z,K=W[1],H=W[2];switch(K){case"rgb":case"rgba":if(Z=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setRGB(Math.min(255,parseInt(Z[1],10))/255,Math.min(255,parseInt(Z[2],10))/255,Math.min(255,parseInt(Z[3],10))/255,Q);if(Z=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setRGB(Math.min(100,parseFloat(Z[1]))/100,Math.min(100,parseFloat(Z[2]))/100,Math.min(100,parseFloat(Z[3]))/100,Q);break;case"hsl":case"hsla":if(Z=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setHSL(parseFloat(Z[1])/360,parseFloat(Z[2])/100,parseFloat(Z[3])/100,Q);break;default:v0("Color: Unknown color model "+J)}}else if(W=/^\#([A-Fa-f\d]+)$/.exec(J)){let Z=W[1],K=Z.length;if(K===3)return this.setRGB(parseInt(Z.charAt(0),16)/15,parseInt(Z.charAt(1),16)/15,parseInt(Z.charAt(2),16)/15,Q);else if(K===6)return this.setHex(parseInt(Z,16),Q);else v0("Color: Invalid hex color "+J)}else if(J&&J.length>0)return this.setColorName(J,Q);return this}setColorName(J,Q="srgb"){let $=EK[J.toLowerCase()];if($!==void 0)this.setHex($,Q);else v0("Color: Unknown color "+J);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(J){return this.r=J.r,this.g=J.g,this.b=J.b,this}copySRGBToLinear(J){return this.r=L9(J.r),this.g=L9(J.g),this.b=L9(J.b),this}copyLinearToSRGB(J){return this.r=j8(J.r),this.g=j8(J.g),this.b=j8(J.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(J="srgb"){return s0.workingToColorSpace(SJ.copy(this),J),Math.round(l0(SJ.r*255,0,255))*65536+Math.round(l0(SJ.g*255,0,255))*256+Math.round(l0(SJ.b*255,0,255))}getHexString(J="srgb"){return("000000"+this.getHex(J).toString(16)).slice(-6)}getHSL(J,Q=s0.workingColorSpace){s0.workingToColorSpace(SJ.copy(this),Q);let{r:$,g:W,b:Z}=SJ,K=Math.max($,W,Z),H=Math.min($,W,Z),Y,X,U=(H+K)/2;if(H===K)Y=0,X=0;else{let G=K-H;switch(X=U<=0.5?G/(K+H):G/(2-K-H),K){case $:Y=(W-Z)/G+(W<Z?6:0);break;case W:Y=(Z-$)/G+2;break;case Z:Y=($-W)/G+4;break}Y/=6}return J.h=Y,J.s=X,J.l=U,J}getRGB(J,Q=s0.workingColorSpace){return s0.workingToColorSpace(SJ.copy(this),Q),J.r=SJ.r,J.g=SJ.g,J.b=SJ.b,J}getStyle(J="srgb"){s0.workingToColorSpace(SJ.copy(this),J);let{r:Q,g:$,b:W}=SJ;if(J!=="srgb")return`color(${J} ${Q.toFixed(3)} ${$.toFixed(3)} ${W.toFixed(3)})`;return`rgb(${Math.round(Q*255)},${Math.round($*255)},${Math.round(W*255)})`}offsetHSL(J,Q,$){return this.getHSL(T9),this.setHSL(T9.h+J,T9.s+Q,T9.l+$)}add(J){return this.r+=J.r,this.g+=J.g,this.b+=J.b,this}addColors(J,Q){return this.r=J.r+Q.r,this.g=J.g+Q.g,this.b=J.b+Q.b,this}addScalar(J){return this.r+=J,this.g+=J,this.b+=J,this}sub(J){return this.r=Math.max(0,this.r-J.r),this.g=Math.max(0,this.g-J.g),this.b=Math.max(0,this.b-J.b),this}multiply(J){return this.r*=J.r,this.g*=J.g,this.b*=J.b,this}multiplyScalar(J){return this.r*=J,this.g*=J,this.b*=J,this}lerp(J,Q){return this.r+=(J.r-this.r)*Q,this.g+=(J.g-this.g)*Q,this.b+=(J.b-this.b)*Q,this}lerpColors(J,Q,$){return this.r=J.r+(Q.r-J.r)*$,this.g=J.g+(Q.g-J.g)*$,this.b=J.b+(Q.b-J.b)*$,this}lerpHSL(J,Q){this.getHSL(T9),J.getHSL(m7);let $=ZQ(T9.h,m7.h,Q),W=ZQ(T9.s,m7.s,Q),Z=ZQ(T9.l,m7.l,Q);return this.setHSL($,W,Z),this}setFromVector3(J){return this.r=J.x,this.g=J.y,this.b=J.z,this}applyMatrix3(J){let Q=this.r,$=this.g,W=this.b,Z=J.elements;return this.r=Z[0]*Q+Z[3]*$+Z[6]*W,this.g=Z[1]*Q+Z[4]*$+Z[7]*W,this.b=Z[2]*Q+Z[5]*$+Z[8]*W,this}equals(J){return J.r===this.r&&J.g===this.g&&J.b===this.b}fromArray(J,Q=0){return this.r=J[Q],this.g=J[Q+1],this.b=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.r,J[Q+1]=this.g,J[Q+2]=this.b,J}fromBufferAttribute(J,Q){return this.r=J.getX(Q),this.g=J.getY(Q),this.b=J.getZ(Q),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var SJ=new b0;b0.NAMES=EK;class m8 extends qJ{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new lJ,this.environmentIntensity=1,this.environmentRotation=new lJ,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(J,Q){return super.copy(J,Q),this.background=J.background!==null?J.background.clone():null,this.environment=J.environment!==null?J.environment.clone():null,this.fog=J.fog!==null?J.fog.clone():null,this.backgroundBlurriness=J.backgroundBlurriness,this.backgroundIntensity=J.backgroundIntensity,this.backgroundRotation.copy(J.backgroundRotation),this.environmentIntensity=J.environmentIntensity,this.environmentRotation.copy(J.environmentRotation),this.overrideMaterial=J.overrideMaterial!==null?J.overrideMaterial.clone():null,this.matrixAutoUpdate=J.matrixAutoUpdate,this}toJSON(J){let Q=super.toJSON(J);if(this.fog!==null)Q.object.fog=this.fog.toJSON();return Q.object.backgroundBlurriness=this.backgroundBlurriness,Q.object.backgroundIntensity=this.backgroundIntensity,Q.object.backgroundRotation=this.backgroundRotation.toArray(),Q.object.environmentIntensity=this.environmentIntensity,Q.object.environmentRotation=this.environmentRotation.toArray(),Q}}var eJ=new y,D9=new y,GQ=new y,O9=new y,M8=new y,L8=new y,pW=new y,EQ=new y,qQ=new y,FQ=new y,DQ=new NJ,OQ=new NJ,RQ=new NJ;class mJ{constructor(J=new y,Q=new y,$=new y){this.a=J,this.b=Q,this.c=$}static getNormal(J,Q,$,W){W.subVectors($,Q),eJ.subVectors(J,Q),W.cross(eJ);let Z=W.lengthSq();if(Z>0)return W.multiplyScalar(1/Math.sqrt(Z));return W.set(0,0,0)}static getBarycoord(J,Q,$,W,Z){eJ.subVectors(W,Q),D9.subVectors($,Q),GQ.subVectors(J,Q);let K=eJ.dot(eJ),H=eJ.dot(D9),Y=eJ.dot(GQ),X=D9.dot(D9),U=D9.dot(GQ),G=K*X-H*H;if(G===0)return Z.set(0,0,0),null;let E=1/G,N=(X*Y-H*U)*E,q=(K*U-H*Y)*E;return Z.set(1-N-q,q,N)}static containsPoint(J,Q,$,W){if(this.getBarycoord(J,Q,$,W,O9)===null)return!1;return O9.x>=0&&O9.y>=0&&O9.x+O9.y<=1}static getInterpolation(J,Q,$,W,Z,K,H,Y){if(this.getBarycoord(J,Q,$,W,O9)===null){if(Y.x=0,Y.y=0,"z"in Y)Y.z=0;if("w"in Y)Y.w=0;return null}return Y.setScalar(0),Y.addScaledVector(Z,O9.x),Y.addScaledVector(K,O9.y),Y.addScaledVector(H,O9.z),Y}static getInterpolatedAttribute(J,Q,$,W,Z,K){return DQ.setScalar(0),OQ.setScalar(0),RQ.setScalar(0),DQ.fromBufferAttribute(J,Q),OQ.fromBufferAttribute(J,$),RQ.fromBufferAttribute(J,W),K.setScalar(0),K.addScaledVector(DQ,Z.x),K.addScaledVector(OQ,Z.y),K.addScaledVector(RQ,Z.z),K}static isFrontFacing(J,Q,$,W){return eJ.subVectors($,Q),D9.subVectors(J,Q),eJ.cross(D9).dot(W)<0}set(J,Q,$){return this.a.copy(J),this.b.copy(Q),this.c.copy($),this}setFromPointsAndIndices(J,Q,$,W){return this.a.copy(J[Q]),this.b.copy(J[$]),this.c.copy(J[W]),this}setFromAttributeAndIndices(J,Q,$,W){return this.a.fromBufferAttribute(J,Q),this.b.fromBufferAttribute(J,$),this.c.fromBufferAttribute(J,W),this}clone(){return new this.constructor().copy(this)}copy(J){return this.a.copy(J.a),this.b.copy(J.b),this.c.copy(J.c),this}getArea(){return eJ.subVectors(this.c,this.b),D9.subVectors(this.a,this.b),eJ.cross(D9).length()*0.5}getMidpoint(J){return J.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(J){return mJ.getNormal(this.a,this.b,this.c,J)}getPlane(J){return J.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(J,Q){return mJ.getBarycoord(J,this.a,this.b,this.c,Q)}getInterpolation(J,Q,$,W,Z){return mJ.getInterpolation(J,this.a,this.b,this.c,Q,$,W,Z)}containsPoint(J){return mJ.containsPoint(J,this.a,this.b,this.c)}isFrontFacing(J){return mJ.isFrontFacing(this.a,this.b,this.c,J)}intersectsBox(J){return J.intersectsTriangle(this)}closestPointToPoint(J,Q){let $=this.a,W=this.b,Z=this.c,K,H;M8.subVectors(W,$),L8.subVectors(Z,$),EQ.subVectors(J,$);let Y=M8.dot(EQ),X=L8.dot(EQ);if(Y<=0&&X<=0)return Q.copy($);qQ.subVectors(J,W);let U=M8.dot(qQ),G=L8.dot(qQ);if(U>=0&&G<=U)return Q.copy(W);let E=Y*G-U*X;if(E<=0&&Y>=0&&U<=0&&Y-U>0)return K=Y/(Y-U),Q.copy($).addScaledVector(M8,K);FQ.subVectors(J,Z);let N=M8.dot(FQ),q=L8.dot(FQ);if(q>=0&&N<=q)return Q.copy(Z);let R=N*X-Y*q;if(R<=0&&X>=0&&q<=0)return H=X/(X-q),Q.copy($).addScaledVector(L8,H);let B=U*q-N*G;if(B<=0&&G-U>=0&&N-q>=0)return pW.subVectors(Z,W),H=(G-U)/(G-U+(N-q)),Q.copy(W).addScaledVector(pW,H);let D=1/(B+R+E);return K=R*D,H=E*D,Q.copy($).addScaledVector(M8,K).addScaledVector(L8,H)}equals(J){return J.a.equals(this.a)&&J.b.equals(this.b)&&J.c.equals(this.c)}}class z9{constructor(J=new y(1/0,1/0,1/0),Q=new y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=J,this.max=Q}set(J,Q){return this.min.copy(J),this.max.copy(Q),this}setFromArray(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q+=3)this.expandByPoint(J9.fromArray(J,Q));return this}setFromBufferAttribute(J){this.makeEmpty();for(let Q=0,$=J.count;Q<$;Q++)this.expandByPoint(J9.fromBufferAttribute(J,Q));return this}setFromPoints(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q++)this.expandByPoint(J[Q]);return this}setFromCenterAndSize(J,Q){let $=J9.copy(Q).multiplyScalar(0.5);return this.min.copy(J).sub($),this.max.copy(J).add($),this}setFromObject(J,Q=!1){return this.makeEmpty(),this.expandByObject(J,Q)}clone(){return new this.constructor().copy(this)}copy(J){return this.min.copy(J.min),this.max.copy(J.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(J){return this.isEmpty()?J.set(0,0,0):J.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(J){return this.isEmpty()?J.set(0,0,0):J.subVectors(this.max,this.min)}expandByPoint(J){return this.min.min(J),this.max.max(J),this}expandByVector(J){return this.min.sub(J),this.max.add(J),this}expandByScalar(J){return this.min.addScalar(-J),this.max.addScalar(J),this}expandByObject(J,Q=!1){J.updateWorldMatrix(!1,!1);let $=J.geometry;if($!==void 0){let Z=$.getAttribute("position");if(Q===!0&&Z!==void 0&&J.isInstancedMesh!==!0&&J.isBatchedMesh!==!0)for(let K=0,H=Z.count;K<H;K++){if(J.isMesh===!0)J.getVertexPosition(K,J9);else J9.fromBufferAttribute(Z,K);J9.applyMatrix4(J.matrixWorld),this.expandByPoint(J9)}else{if(J.boundingBox!==void 0){if(J.boundingBox===null)J.computeBoundingBox();l7.copy(J.boundingBox)}else{if($.boundingBox===null)$.computeBoundingBox();l7.copy($.boundingBox)}l7.applyMatrix4(J.matrixWorld),this.union(l7)}}let W=J.children;for(let Z=0,K=W.length;Z<K;Z++)this.expandByObject(W[Z],Q);return this}containsPoint(J){return J.x>=this.min.x&&J.x<=this.max.x&&J.y>=this.min.y&&J.y<=this.max.y&&J.z>=this.min.z&&J.z<=this.max.z}containsBox(J){return this.min.x<=J.min.x&&J.max.x<=this.max.x&&this.min.y<=J.min.y&&J.max.y<=this.max.y&&this.min.z<=J.min.z&&J.max.z<=this.max.z}getParameter(J,Q){return Q.set((J.x-this.min.x)/(this.max.x-this.min.x),(J.y-this.min.y)/(this.max.y-this.min.y),(J.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(J){return J.max.x>=this.min.x&&J.min.x<=this.max.x&&J.max.y>=this.min.y&&J.min.y<=this.max.y&&J.max.z>=this.min.z&&J.min.z<=this.max.z}intersectsSphere(J){return this.clampPoint(J.center,J9),J9.distanceToSquared(J.center)<=J.radius*J.radius}intersectsPlane(J){let Q,$;if(J.normal.x>0)Q=J.normal.x*this.min.x,$=J.normal.x*this.max.x;else Q=J.normal.x*this.max.x,$=J.normal.x*this.min.x;if(J.normal.y>0)Q+=J.normal.y*this.min.y,$+=J.normal.y*this.max.y;else Q+=J.normal.y*this.max.y,$+=J.normal.y*this.min.y;if(J.normal.z>0)Q+=J.normal.z*this.min.z,$+=J.normal.z*this.max.z;else Q+=J.normal.z*this.max.z,$+=J.normal.z*this.min.z;return Q<=-J.constant&&$>=-J.constant}intersectsTriangle(J){if(this.isEmpty())return!1;this.getCenter(r8),d7.subVectors(this.max,r8),V8.subVectors(J.a,r8),k8.subVectors(J.b,r8),B8.subVectors(J.c,r8),w9.subVectors(k8,V8),S9.subVectors(B8,k8),s9.subVectors(V8,B8);let Q=[0,-w9.z,w9.y,0,-S9.z,S9.y,0,-s9.z,s9.y,w9.z,0,-w9.x,S9.z,0,-S9.x,s9.z,0,-s9.x,-w9.y,w9.x,0,-S9.y,S9.x,0,-s9.y,s9.x,0];if(!MQ(Q,V8,k8,B8,d7))return!1;if(Q=[1,0,0,0,1,0,0,0,1],!MQ(Q,V8,k8,B8,d7))return!1;return u7.crossVectors(w9,S9),Q=[u7.x,u7.y,u7.z],MQ(Q,V8,k8,B8,d7)}clampPoint(J,Q){return Q.copy(J).clamp(this.min,this.max)}distanceToPoint(J){return this.clampPoint(J,J9).distanceTo(J)}getBoundingSphere(J){if(this.isEmpty())J.makeEmpty();else this.getCenter(J.center),J.radius=this.getSize(J9).length()*0.5;return J}intersect(J){if(this.min.max(J.min),this.max.min(J.max),this.isEmpty())this.makeEmpty();return this}union(J){return this.min.min(J.min),this.max.max(J.max),this}applyMatrix4(J){if(this.isEmpty())return this;return R9[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(J),R9[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(J),R9[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(J),R9[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(J),R9[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(J),R9[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(J),R9[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(J),R9[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(J),this.setFromPoints(R9),this}translate(J){return this.min.add(J),this.max.add(J),this}equals(J){return J.min.equals(this.min)&&J.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(J){return this.min.fromArray(J.min),this.max.fromArray(J.max),this}}var R9=[new y,new y,new y,new y,new y,new y,new y,new y],J9=new y,l7=new z9,V8=new y,k8=new y,B8=new y,w9=new y,S9=new y,s9=new y,r8=new y,d7=new y,u7=new y,i9=new y;function MQ(J,Q,$,W,Z){for(let K=0,H=J.length-3;K<=H;K+=3){i9.fromArray(J,K);let Y=Z.x*Math.abs(i9.x)+Z.y*Math.abs(i9.y)+Z.z*Math.abs(i9.z),X=Q.dot(i9),U=$.dot(i9),G=W.dot(i9);if(Math.max(-Math.max(X,U,G),Math.min(X,U,G))>Y)return!1}return!0}var DJ=new y,c7=new F0,uH=0;class Q9 extends B9{constructor(J,Q,$=!1){super();if(Array.isArray(J))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:uH++}),this.name="",this.array=J,this.itemSize=Q,this.count=J!==void 0?J.length/Q:0,this.normalized=$,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=J!==void 0?A6(J):void 0}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.name=J.name,this.array=new J.array.constructor(J.array),this.itemSize=J.itemSize,this.count=J.count,this.normalized=J.normalized,this.usage=J.usage,this.gpuType=J.gpuType,this._normalizationScale=J._normalizationScale,this}copyAt(J,Q,$){J*=this.itemSize,$*=Q.itemSize;for(let W=0,Z=this.itemSize;W<Z;W++)this.array[J+W]=Q.array[$+W];return this}copyArray(J){return this.array.set(J),this}applyMatrix3(J){if(this.itemSize===2)for(let Q=0,$=this.count;Q<$;Q++)c7.fromBufferAttribute(this,Q),c7.applyMatrix3(J),this.setXY(Q,c7.x,c7.y);else if(this.itemSize===3)for(let Q=0,$=this.count;Q<$;Q++)DJ.fromBufferAttribute(this,Q),DJ.applyMatrix3(J),this.setXYZ(Q,DJ.x,DJ.y,DJ.z);return this}applyMatrix4(J){for(let Q=0,$=this.count;Q<$;Q++)DJ.fromBufferAttribute(this,Q),DJ.applyMatrix4(J),this.setXYZ(Q,DJ.x,DJ.y,DJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)DJ.fromBufferAttribute(this,Q),DJ.applyNormalMatrix(J),this.setXYZ(Q,DJ.x,DJ.y,DJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)DJ.fromBufferAttribute(this,Q),DJ.transformDirection(J),this.setXYZ(Q,DJ.x,DJ.y,DJ.z);return this}set(J,Q=0){return this.array.set(J,Q),this}getComponent(J,Q){let $=this.array[J*this.itemSize+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.array[J*this.itemSize+Q]=$,this}getX(J){let Q=this.array[J*this.itemSize];if(this.normalized)Q=this._denormalize(Q);return Q}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize]=Q,this}getY(J){let Q=this.array[J*this.itemSize+1];if(this.normalized)Q=this._denormalize(Q);return Q}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+1]=Q,this}getZ(J){let Q=this.array[J*this.itemSize+2];if(this.normalized)Q=this._denormalize(Q);return Q}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+2]=Q,this}getW(J){let Q=this.array[J*this.itemSize+3];if(this.normalized)Q=this._denormalize(Q);return Q}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+3]=Q,this}setXY(J,Q,$){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.array[J+0]=Q,this.array[J+1]=$,this}setXYZ(J,Q,$,W){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=W,this}setXYZW(J,Q,$,W,Z){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W),Z=this._normalize(Z);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=W,this.array[J+3]=Z,this}onUpload(J){return this.onUploadCallback=J,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let J={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return J.name=this.name,J.usage=this.usage,J.gpuType=this.gpuType,J}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):NK(J,this.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):GK(J,this.array)}}class C6 extends Q9{constructor(J,Q,$){super(new Uint16Array(J),Q,$)}}class T6 extends Q9{constructor(J,Q,$){super(new Uint32Array(J),Q,$)}}class d0 extends Q9{constructor(J,Q,$){super(new Float32Array(J),Q,$)}}var cH=new z9,t8=new y,LQ=new y;class K8{constructor(J=new y,Q=-1){this.isSphere=!0,this.center=J,this.radius=Q}set(J,Q){return this.center.copy(J),this.radius=Q,this}setFromPoints(J,Q){let $=this.center;if(Q!==void 0)$.copy(Q);else cH.setFromPoints(J).getCenter($);let W=0;for(let Z=0,K=J.length;Z<K;Z++)W=Math.max(W,$.distanceToSquared(J[Z]));return this.radius=Math.sqrt(W),this}copy(J){return this.center.copy(J.center),this.radius=J.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(J){return J.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(J){return J.distanceTo(this.center)-this.radius}intersectsSphere(J){let Q=this.radius+J.radius;return J.center.distanceToSquared(this.center)<=Q*Q}intersectsBox(J){return J.intersectsSphere(this)}intersectsPlane(J){return Math.abs(J.distanceToPoint(this.center))<=this.radius}clampPoint(J,Q){let $=this.center.distanceToSquared(J);if(Q.copy(J),$>this.radius*this.radius)Q.sub(this.center).normalize(),Q.multiplyScalar(this.radius).add(this.center);return Q}getBoundingBox(J){if(this.isEmpty())return J.makeEmpty(),J;return J.set(this.center,this.center),J.expandByScalar(this.radius),J}applyMatrix4(J){return this.center.applyMatrix4(J),this.radius=this.radius*J.getMaxScaleOnAxis(),this}translate(J){return this.center.add(J),this}expandByPoint(J){if(this.isEmpty())return this.center.copy(J),this.radius=0,this;t8.subVectors(J,this.center);let Q=t8.lengthSq();if(Q>this.radius*this.radius){let $=Math.sqrt(Q),W=($-this.radius)*0.5;this.center.addScaledVector(t8,W/$),this.radius+=W}return this}union(J){if(J.isEmpty())return this;if(this.isEmpty())return this.copy(J),this;if(this.center.equals(J.center)===!0)this.radius=Math.max(this.radius,J.radius);else LQ.subVectors(J.center,this.center).setLength(J.radius),this.expandByPoint(t8.copy(J.center).add(LQ)),this.expandByPoint(t8.copy(J.center).sub(LQ));return this}equals(J){return J.center.equals(this.center)&&J.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(J){return this.radius=J.radius,this.center.fromArray(J.center),this}}var nH=0,uJ=new r0,VQ=new qJ,z8=new y,pJ=new z9,e8=new z9,IJ=new y;class OJ extends B9{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:nH++}),this.uuid=h9(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(J){if(Array.isArray(J))this.index=new((SH(J))?T6:C6)(J,1);else this.index=J;return this}setIndirect(J,Q=0){return this.indirect=J,this.indirectOffset=Q,this}getIndirect(){return this.indirect}getAttribute(J){return this.attributes[J]}setAttribute(J,Q){return this.attributes[J]=Q,this}deleteAttribute(J){return delete this.attributes[J],this}hasAttribute(J){return this.attributes[J]!==void 0}addGroup(J,Q,$=0){this.groups.push({start:J,count:Q,materialIndex:$})}clearGroups(){this.groups=[]}setDrawRange(J,Q){this.drawRange.start=J,this.drawRange.count=Q}applyMatrix4(J){let Q=this.attributes.position;if(Q!==void 0)Q.applyMatrix4(J),Q.needsUpdate=!0;let $=this.attributes.normal;if($!==void 0){let Z=new h0().getNormalMatrix(J);$.applyNormalMatrix(Z),$.needsUpdate=!0}let W=this.attributes.tangent;if(W!==void 0)W.transformDirection(J),W.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this._transformed=!0,this}applyQuaternion(J){return uJ.makeRotationFromQuaternion(J),this.applyMatrix4(uJ),this}rotateX(J){return uJ.makeRotationX(J),this.applyMatrix4(uJ),this}rotateY(J){return uJ.makeRotationY(J),this.applyMatrix4(uJ),this}rotateZ(J){return uJ.makeRotationZ(J),this.applyMatrix4(uJ),this}translate(J,Q,$){return uJ.makeTranslation(J,Q,$),this.applyMatrix4(uJ),this}scale(J,Q,$){return uJ.makeScale(J,Q,$),this.applyMatrix4(uJ),this}lookAt(J){return VQ.lookAt(J),VQ.updateMatrix(),this.applyMatrix4(VQ.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(z8).negate(),this.translate(z8.x,z8.y,z8.z),this}setFromPoints(J){let Q=this.getAttribute("position");if(Q===void 0){let $=[];for(let W=0,Z=J.length;W<Z;W++){let K=J[W];$.push(K.x,K.y,K.z||0)}this.setAttribute("position",new d0($,3))}else{let $=Math.min(J.length,Q.count);for(let W=0;W<$;W++){let Z=J[W];Q.setXYZ(W,Z.x,Z.y,Z.z||0)}if(J.length>Q.count)v0("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");Q.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new z9;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){f0("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new y(-1/0,-1/0,-1/0),new y(1/0,1/0,1/0));return}if(J!==void 0){if(this.boundingBox.setFromBufferAttribute(J),Q)for(let $=0,W=Q.length;$<W;$++){let Z=Q[$];if(pJ.setFromBufferAttribute(Z),this.morphTargetsRelative)IJ.addVectors(this.boundingBox.min,pJ.min),this.boundingBox.expandByPoint(IJ),IJ.addVectors(this.boundingBox.max,pJ.max),this.boundingBox.expandByPoint(IJ);else this.boundingBox.expandByPoint(pJ.min),this.boundingBox.expandByPoint(pJ.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))f0('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new K8;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){f0("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new y,1/0);return}if(J){let $=this.boundingSphere.center;if(pJ.setFromBufferAttribute(J),Q)for(let Z=0,K=Q.length;Z<K;Z++){let H=Q[Z];if(e8.setFromBufferAttribute(H),this.morphTargetsRelative)IJ.addVectors(pJ.min,e8.min),pJ.expandByPoint(IJ),IJ.addVectors(pJ.max,e8.max),pJ.expandByPoint(IJ);else pJ.expandByPoint(e8.min),pJ.expandByPoint(e8.max)}pJ.getCenter($);let W=0;for(let Z=0,K=J.count;Z<K;Z++)IJ.fromBufferAttribute(J,Z),W=Math.max(W,$.distanceToSquared(IJ));if(Q)for(let Z=0,K=Q.length;Z<K;Z++){let H=Q[Z],Y=this.morphTargetsRelative;for(let X=0,U=H.count;X<U;X++){if(IJ.fromBufferAttribute(H,X),Y)z8.fromBufferAttribute(J,X),IJ.add(z8);W=Math.max(W,$.distanceToSquared(IJ))}}if(this.boundingSphere.radius=Math.sqrt(W),isNaN(this.boundingSphere.radius))f0('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let J=this.index,Q=this.attributes;if(J===null||Q.position===void 0||Q.normal===void 0||Q.uv===void 0){f0("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:$,normal:W,uv:Z}=Q,K=this.getAttribute("tangent");if(K===void 0||K.count!==$.count)K=new Q9(new Float32Array(4*$.count),4),this.setAttribute("tangent",K);let H=[],Y=[],X=new Uint8Array($.count);for(let k=0;k<$.count;k++)H[k]=new y,Y[k]=new y;let U=new y,G=new y,E=new y,N=new F0,q=new F0,R=new F0,B=new y,D=new y;function F(k,w,d){X[k]=X[w]=X[d]=1,U.fromBufferAttribute($,k),G.fromBufferAttribute($,w),E.fromBufferAttribute($,d),N.fromBufferAttribute(Z,k),q.fromBufferAttribute(Z,w),R.fromBufferAttribute(Z,d),G.sub(U),E.sub(U),q.sub(N),R.sub(N);let S=1/(q.x*R.y-R.x*q.y);if(!isFinite(S))return;B.copy(G).multiplyScalar(R.y).addScaledVector(E,-q.y).multiplyScalar(S),D.copy(E).multiplyScalar(q.x).addScaledVector(G,-R.x).multiplyScalar(S),H[k].add(B),H[w].add(B),H[d].add(B),Y[k].add(D),Y[w].add(D),Y[d].add(D)}let z=this.groups;if(z.length===0)z=[{start:0,count:J.count}];for(let k=0,w=z.length;k<w;++k){let d=z[k],S=d.start,T=d.count;for(let m=S,P=S+T;m<P;m+=3)F(J.getX(m+0),J.getX(m+1),J.getX(m+2))}let I=new y,V=new y,_=new y,C=new y;function O(k){_.fromBufferAttribute(W,k),C.copy(_);let w=H[k];I.copy(w),I.sub(_.multiplyScalar(_.dot(w))).normalize(),V.crossVectors(C,w);let S=V.dot(Y[k])<0?-1:1;K.setXYZW(k,I.x,I.y,I.z,S)}for(let k=0,w=$.count;k<w;++k)if(X[k])O(k);this._transformed=!0}computeVertexNormals(){let J=this.index,Q=this.getAttribute("position");if(Q!==void 0){let $=this.getAttribute("normal");if($===void 0||$.count!==Q.count)$=new Q9(new Float32Array(Q.count*3),3),this.setAttribute("normal",$);else for(let E=0,N=$.count;E<N;E++)$.setXYZ(E,0,0,0);let W=new y,Z=new y,K=new y,H=new y,Y=new y,X=new y,U=new y,G=new y;if(J)for(let E=0,N=J.count;E<N;E+=3){let q=J.getX(E+0),R=J.getX(E+1),B=J.getX(E+2);W.fromBufferAttribute(Q,q),Z.fromBufferAttribute(Q,R),K.fromBufferAttribute(Q,B),U.subVectors(K,Z),G.subVectors(W,Z),U.cross(G),H.fromBufferAttribute($,q),Y.fromBufferAttribute($,R),X.fromBufferAttribute($,B),H.add(U),Y.add(U),X.add(U),$.setXYZ(q,H.x,H.y,H.z),$.setXYZ(R,Y.x,Y.y,Y.z),$.setXYZ(B,X.x,X.y,X.z)}else for(let E=0,N=Q.count;E<N;E+=3)W.fromBufferAttribute(Q,E+0),Z.fromBufferAttribute(Q,E+1),K.fromBufferAttribute(Q,E+2),U.subVectors(K,Z),G.subVectors(W,Z),U.cross(G),$.setXYZ(E+0,U.x,U.y,U.z),$.setXYZ(E+1,U.x,U.y,U.z),$.setXYZ(E+2,U.x,U.y,U.z);this.normalizeNormals(),$.needsUpdate=!0}}normalizeNormals(){let J=this.attributes.normal;for(let Q=0,$=J.count;Q<$;Q++)IJ.fromBufferAttribute(J,Q),IJ.normalize(),J.setXYZ(Q,IJ.x,IJ.y,IJ.z)}toNonIndexed(){function J(H,Y){let{array:X,itemSize:U,normalized:G}=H,E=new X.constructor(Y.length*U),N=0,q=0;for(let R=0,B=Y.length;R<B;R++){if(H.isInterleavedBufferAttribute)N=Y[R]*H.data.stride+H.offset;else N=Y[R]*U;for(let D=0;D<U;D++)E[q++]=X[N++]}return new Q9(E,U,G)}if(this.index===null)return v0("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let Q=new OJ,$=this.index.array,W=this.attributes;for(let H in W){let Y=W[H],X=J(Y,$);Q.setAttribute(H,X)}let Z=this.morphAttributes;for(let H in Z){let Y=[],X=Z[H];for(let U=0,G=X.length;U<G;U++){let E=X[U],N=J(E,$);Y.push(N)}Q.morphAttributes[H]=Y}Q.morphTargetsRelative=this.morphTargetsRelative;let K=this.groups;for(let H=0,Y=K.length;H<Y;H++){let X=K[H];Q.addGroup(X.start,X.count,X.materialIndex)}return Q}toJSON(){let J={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(J.uuid=this.uuid,J.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,J.name=this.name,Object.keys(this.userData).length>0)J.userData=this.userData;if(this.parameters!==void 0&&this._transformed!==!0){let Y=this.parameters;for(let X in Y)if(Y[X]!==void 0)J[X]=Y[X];return J}J.data={attributes:{}};let Q=this.index;if(Q!==null)J.data.index={type:Q.array.constructor.name,array:Array.prototype.slice.call(Q.array)};let $=this.attributes;for(let Y in $){let X=$[Y];J.data.attributes[Y]=X.toJSON(J.data)}let W={},Z=!1;for(let Y in this.morphAttributes){let X=this.morphAttributes[Y],U=[];for(let G=0,E=X.length;G<E;G++){let N=X[G];U.push(N.toJSON(J.data))}if(U.length>0)W[Y]=U,Z=!0}if(Z)J.data.morphAttributes=W,J.data.morphTargetsRelative=this.morphTargetsRelative;let K=this.groups;if(K.length>0)J.data.groups=JSON.parse(JSON.stringify(K));let H=this.boundingSphere;if(H!==null)J.data.boundingSphere=H.toJSON();return J}clone(){return new this.constructor().copy(this)}copy(J){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let Q={};this.name=J.name;let $=J.index;if($!==null)this.setIndex($.clone());let W=J.attributes;for(let X in W){let U=W[X];this.setAttribute(X,U.clone(Q))}let Z=J.morphAttributes;for(let X in Z){let U=[],G=Z[X];for(let E=0,N=G.length;E<N;E++)U.push(G[E].clone(Q));this.morphAttributes[X]=U}this.morphTargetsRelative=J.morphTargetsRelative;let K=J.groups;for(let X=0,U=K.length;X<U;X++){let G=K[X];this.addGroup(G.start,G.count,G.materialIndex)}let H=J.boundingBox;if(H!==null)this.boundingBox=H.clone();let Y=J.boundingSphere;if(Y!==null)this.boundingSphere=Y.clone();return this.drawRange.start=J.drawRange.start,this.drawRange.count=J.drawRange.count,this.userData=J.userData,this._transformed=J._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class f${constructor(J,Q){this.isInterleavedBuffer=!0,this.array=J,this.stride=Q,this.count=J!==void 0?J.length/Q:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=h9()}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.array=new J.array.constructor(J.array),this.count=J.count,this.stride=J.stride,this.usage=J.usage,this}copyAt(J,Q,$){J*=this.stride,$*=Q.stride;for(let W=0,Z=this.stride;W<Z;W++)this.array[J+W]=Q.array[$+W];return this}set(J,Q=0){return this.array.set(J,Q),this}clone(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=mW(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=this.array.slice(0).buffer;let $=new this.array.constructor(J.arrayBuffers[Q]),W=new this.constructor($,this.stride);return W.setUsage(this.usage),W}onUpload(J){return this.onUploadCallback=J,this}toJSON(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=mW(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=Array.from(new Uint32Array(this.array.slice(0).buffer));let $={uuid:this.uuid,buffer:Q,type:this.array.constructor.name,stride:this.stride};return $.usage=this.usage,$}}function mW(J){if(J.buffer._uuid===void 0)J.buffer._uuid=h9();if(J.byteOffset===0&&J.byteLength===J.buffer.byteLength)return J.buffer._uuid;return J.buffer._uuid+":"+J.byteOffset+":"+J.byteLength}var bJ=new y;class N7{constructor(J,Q,$,W=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=J,this.itemSize=Q,this.offset=$,this.normalized=W,this._normalizationScale=J!==void 0?A6(J.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(J){this.data.needsUpdate=J}applyMatrix4(J){for(let Q=0,$=this.data.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.applyMatrix4(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.applyNormalMatrix(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.transformDirection(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}getComponent(J,Q){let $=this.array[J*this.data.stride+this.offset+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.data.array[J*this.data.stride+this.offset+Q]=$,this}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset]=Q,this}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+1]=Q,this}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+2]=Q,this}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+3]=Q,this}getX(J){let Q=this.data.array[J*this.data.stride+this.offset];if(this.normalized)Q=this._denormalize(Q);return Q}getY(J){let Q=this.data.array[J*this.data.stride+this.offset+1];if(this.normalized)Q=this._denormalize(Q);return Q}getZ(J){let Q=this.data.array[J*this.data.stride+this.offset+2];if(this.normalized)Q=this._denormalize(Q);return Q}getW(J){let Q=this.data.array[J*this.data.stride+this.offset+3];if(this.normalized)Q=this._denormalize(Q);return Q}setXY(J,Q,$){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this}setXYZ(J,Q,$,W){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=W,this}setXYZW(J,Q,$,W,Z){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W),Z=this._normalize(Z);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=W,this.data.array[J+3]=Z,this}clone(J){if(J===void 0){U7("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let W=$*this.data.stride+this.offset;for(let Z=0;Z<this.itemSize;Z++)Q.push(this.data.array[W+Z])}return new Q9(new this.array.constructor(Q),this.itemSize,this.normalized)}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.clone(J);return new N7(J.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(J){if(J===void 0){U7("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let W=$*this.data.stride+this.offset;for(let Z=0;Z<this.itemSize;Z++)Q.push(this.data.array[W+Z])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:Q,normalized:this.normalized}}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.toJSON(J);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):NK(J,this.data.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):GK(J,this.data.array)}}var kQ=new y,sH=new y,iH=new h0;class Y9{constructor(J=new y(1,0,0),Q=0){this.isPlane=!0,this.normal=J,this.constant=Q}set(J,Q){return this.normal.copy(J),this.constant=Q,this}setComponents(J,Q,$,W){return this.normal.set(J,Q,$),this.constant=W,this}setFromNormalAndCoplanarPoint(J,Q){return this.normal.copy(J),this.constant=-Q.dot(this.normal),this}setFromCoplanarPoints(J,Q,$){let W=kQ.subVectors($,Q).cross(sH.subVectors(J,Q)).normalize();return this.setFromNormalAndCoplanarPoint(W,J),this}copy(J){return this.normal.copy(J.normal),this.constant=J.constant,this}normalize(){let J=1/this.normal.length();return this.normal.multiplyScalar(J),this.constant*=J,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(J){return this.normal.dot(J)+this.constant}distanceToSphere(J){return this.distanceToPoint(J.center)-J.radius}projectPoint(J,Q){return Q.copy(J).addScaledVector(this.normal,-this.distanceToPoint(J))}intersectLine(J,Q,$=!0){let W=J.delta(kQ),Z=this.normal.dot(W);if(Z===0){if(this.distanceToPoint(J.start)===0)return Q.copy(J.start);return null}let K=-(J.start.dot(this.normal)+this.constant)/Z;if($===!0&&(K<0||K>1))return null;return Q.copy(J.start).addScaledVector(W,K)}intersectsLine(J){let Q=this.distanceToPoint(J.start),$=this.distanceToPoint(J.end);return Q<0&&$>0||$<0&&Q>0}intersectsBox(J){return J.intersectsPlane(this)}intersectsSphere(J){return J.intersectsPlane(this)}coplanarPoint(J){return J.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(J,Q){let $=Q||iH.getNormalMatrix(J),W=this.coplanarPoint(kQ).applyMatrix4(J),Z=this.normal.applyMatrix3($).normalize();return this.constant=-W.dot(Z),this}translate(J){return this.constant-=J.dot(this.normal),this}equals(J){return J.normal.equals(this.normal)&&J.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(J){return this.normal.fromArray(J.normal),this.constant=J.constant,this}}var oH=0;class I9 extends B9{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:oH++}),this.uuid=h9(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new b0(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(J){if(this._alphaTest>0!==J>0)this.version++;this._alphaTest=J}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(J){if(J===void 0)return;for(let Q in J){let $=J[Q];if($===void 0){v0(`Material: parameter '${Q}' has value of undefined.`);continue}let W=this[Q];if(W===void 0){v0(`Material: '${Q}' is not a property of THREE.${this.type}.`);continue}if(W&&W.isColor)W.set($);else if(W&&W.isVector2&&($&&$.isVector2)||W&&W.isEuler&&($&&$.isEuler)||W&&W.isVector3&&($&&$.isVector3))W.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(Q)J={textures:{},images:{}};let $={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if($.uuid=this.uuid,$.type=this.type,$.blending=this.blending,$.side=this.side,$.shadowSide=this.shadowSide,$.vertexColors=this.vertexColors,$.opacity=this.opacity,$.transparent=this.transparent,$.blendSrc=this.blendSrc,$.blendDst=this.blendDst,$.blendEquation=this.blendEquation,$.blendSrcAlpha=this.blendSrcAlpha,$.blendDstAlpha=this.blendDstAlpha,$.blendEquationAlpha=this.blendEquationAlpha,$.blendColor=this.blendColor.getHex(),$.blendAlpha=this.blendAlpha,$.depthFunc=this.depthFunc,$.depthTest=this.depthTest,$.depthWrite=this.depthWrite,$.colorWrite=this.colorWrite,$.clipIntersection=this.clipIntersection,$.clipShadows=this.clipShadows,$.stencilWriteMask=this.stencilWriteMask,$.stencilFunc=this.stencilFunc,$.stencilRef=this.stencilRef,$.stencilFuncMask=this.stencilFuncMask,$.stencilFail=this.stencilFail,$.stencilZFail=this.stencilZFail,$.stencilZPass=this.stencilZPass,$.stencilWrite=this.stencilWrite,$.polygonOffset=this.polygonOffset,$.polygonOffsetFactor=this.polygonOffsetFactor,$.polygonOffsetUnits=this.polygonOffsetUnits,$.dithering=this.dithering,$.alphaTest=this.alphaTest,$.alphaHash=this.alphaHash,$.alphaToCoverage=this.alphaToCoverage,$.premultipliedAlpha=this.premultipliedAlpha,$.forceSinglePass=this.forceSinglePass,$.allowOverride=this.allowOverride,$.visible=this.visible,$.toneMapped=this.toneMapped,$.name=this.name,this.color&&this.color.isColor)$.color=this.color.getHex();if(this.roughness!==void 0)$.roughness=this.roughness;if(this.metalness!==void 0)$.metalness=this.metalness;if(this.sheen!==void 0)$.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)$.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)$.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)$.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0)$.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)$.specular=this.specular.getHex();if(this.specularIntensity!==void 0)$.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)$.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)$.shininess=this.shininess;if(this.clearcoat!==void 0)$.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)$.clearcoatRoughness=this.clearcoatRoughness;if(this.diffuseRoughness!==void 0)$.diffuseRoughness=this.diffuseRoughness;if(this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture)$.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(J).uuid;if(this.clearcoatMap&&this.clearcoatMap.isTexture)$.clearcoatMap=this.clearcoatMap.toJSON(J).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)$.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(J).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)$.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(J).uuid,$.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)$.sheenColorMap=this.sheenColorMap.toJSON(J).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)$.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(J).uuid;if(this.dispersion!==void 0)$.dispersion=this.dispersion;if(this.retroreflectivity!==void 0)$.retroreflectivity=this.retroreflectivity;if(this.iridescence!==void 0)$.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)$.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessMinimum!==void 0)$.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum;if(this.iridescenceThicknessMaximum!==void 0)$.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum;if(this.iridescenceMap&&this.iridescenceMap.isTexture)$.iridescenceMap=this.iridescenceMap.toJSON(J).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)$.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(J).uuid;if(this.anisotropy!==void 0)$.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)$.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)$.anisotropyMap=this.anisotropyMap.toJSON(J).uuid;if(this.map&&this.map.isTexture)$.map=this.map.toJSON(J).uuid;if(this.matcap&&this.matcap.isTexture)$.matcap=this.matcap.toJSON(J).uuid;if(this.alphaMap&&this.alphaMap.isTexture)$.alphaMap=this.alphaMap.toJSON(J).uuid;if(this.lightMap&&this.lightMap.isTexture)$.lightMap=this.lightMap.toJSON(J).uuid,$.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)$.aoMap=this.aoMap.toJSON(J).uuid,$.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)$.bumpMap=this.bumpMap.toJSON(J).uuid,$.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)$.normalMap=this.normalMap.toJSON(J).uuid,$.normalMapType=this.normalMapType,$.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)$.displacementMap=this.displacementMap.toJSON(J).uuid,$.displacementScale=this.displacementScale,$.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)$.roughnessMap=this.roughnessMap.toJSON(J).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)$.metalnessMap=this.metalnessMap.toJSON(J).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)$.emissiveMap=this.emissiveMap.toJSON(J).uuid;if(this.specularMap&&this.specularMap.isTexture)$.specularMap=this.specularMap.toJSON(J).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)$.specularIntensityMap=this.specularIntensityMap.toJSON(J).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)$.specularColorMap=this.specularColorMap.toJSON(J).uuid;if(this.envMap&&this.envMap.isTexture){if($.envMap=this.envMap.toJSON(J).uuid,this.combine!==void 0)$.combine=this.combine}if(this.envMapRotation!==void 0)$.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)$.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)$.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)$.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)$.gradientMap=this.gradientMap.toJSON(J).uuid;if(this.transmission!==void 0)$.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)$.transmissionMap=this.transmissionMap.toJSON(J).uuid;if(this.thickness!==void 0)$.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)$.thicknessMap=this.thicknessMap.toJSON(J).uuid;if(this.attenuationDistance!==void 0)$.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)$.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)$.size=this.size;if(this.sizeAttenuation!==void 0)$.sizeAttenuation=this.sizeAttenuation;if(Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0)$.clippingPlanes=this.clippingPlanes.map((Z)=>Z.toJSON());if(this.rotation!==void 0)$.rotation=this.rotation;if(this.depthPacking!==void 0)$.depthPacking=this.depthPacking;if(this.linewidth!==void 0)$.linewidth=this.linewidth;if(this.linecap!==void 0)$.linecap=this.linecap;if(this.linejoin!==void 0)$.linejoin=this.linejoin;if(this.dashSize!==void 0)$.dashSize=this.dashSize;if(this.gapSize!==void 0)$.gapSize=this.gapSize;if(this.scale!==void 0)$.scale=this.scale;if(this.wireframe!==void 0)$.wireframe=this.wireframe;if(this.wireframeLinewidth!==void 0)$.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!==void 0)$.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!==void 0)$.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading!==void 0)$.flatShading=this.flatShading;if(this.fog!==void 0)$.fog=this.fog;if(Object.keys(this.userData).length>0)$.userData=this.userData;function W(Z){let K=[];for(let H in Z){let Y=Z[H];delete Y.metadata,K.push(Y)}return K}if(Q){let Z=W(J.textures),K=W(J.images);if(Z.length>0)$.textures=Z;if(K.length>0)$.images=K}return $}fromJSON(J,Q){if(J.uuid!==void 0)this.uuid=J.uuid;if(J.name!==void 0)this.name=J.name;if(J.color!==void 0&&this.color!==void 0)this.color.setHex(J.color);if(J.roughness!==void 0)this.roughness=J.roughness;if(J.metalness!==void 0)this.metalness=J.metalness;if(J.sheen!==void 0)this.sheen=J.sheen;if(J.sheenColor!==void 0)this.sheenColor=new b0().setHex(J.sheenColor);if(J.sheenRoughness!==void 0)this.sheenRoughness=J.sheenRoughness;if(J.emissive!==void 0&&this.emissive!==void 0)this.emissive.setHex(J.emissive);if(J.specular!==void 0&&this.specular!==void 0)this.specular.setHex(J.specular);if(J.specularIntensity!==void 0)this.specularIntensity=J.specularIntensity;if(J.specularColor!==void 0&&this.specularColor!==void 0)this.specularColor.setHex(J.specularColor);if(J.shininess!==void 0)this.shininess=J.shininess;if(J.clearcoat!==void 0)this.clearcoat=J.clearcoat;if(J.clearcoatRoughness!==void 0)this.clearcoatRoughness=J.clearcoatRoughness;if(J.diffuseRoughness!==void 0)this.diffuseRoughness=J.diffuseRoughness;if(J.dispersion!==void 0)this.dispersion=J.dispersion;if(J.retroreflectivity!==void 0)this.retroreflectivity=J.retroreflectivity;if(J.iridescence!==void 0)this.iridescence=J.iridescence;if(J.iridescenceIOR!==void 0)this.iridescenceIOR=J.iridescenceIOR;if(J.iridescenceThicknessMinimum!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum;if(J.iridescenceThicknessMaximum!==void 0)this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum;if(J.iridescenceThicknessRange!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=J.iridescenceThicknessRange[1];if(J.transmission!==void 0)this.transmission=J.transmission;if(J.thickness!==void 0)this.thickness=J.thickness;if(J.attenuationDistance!==void 0)this.attenuationDistance=J.attenuationDistance;if(J.attenuationColor!==void 0&&this.attenuationColor!==void 0)this.attenuationColor.setHex(J.attenuationColor);if(J.anisotropy!==void 0)this.anisotropy=J.anisotropy;if(J.anisotropyRotation!==void 0)this.anisotropyRotation=J.anisotropyRotation;if(J.fog!==void 0)this.fog=J.fog;if(J.flatShading!==void 0)this.flatShading=J.flatShading;if(J.blending!==void 0)this.blending=J.blending;if(J.combine!==void 0)this.combine=J.combine;if(J.side!==void 0)this.side=J.side;if(J.shadowSide!==void 0)this.shadowSide=J.shadowSide;if(J.opacity!==void 0)this.opacity=J.opacity;if(J.transparent!==void 0)this.transparent=J.transparent;if(J.alphaTest!==void 0)this.alphaTest=J.alphaTest;if(J.alphaHash!==void 0)this.alphaHash=J.alphaHash;if(J.depthFunc!==void 0)this.depthFunc=J.depthFunc;if(J.depthTest!==void 0)this.depthTest=J.depthTest;if(J.depthWrite!==void 0)this.depthWrite=J.depthWrite;if(J.colorWrite!==void 0)this.colorWrite=J.colorWrite;if(J.clippingPlanes!==void 0)this.clippingPlanes=J.clippingPlanes.map(($)=>new Y9().fromJSON($));if(J.clipIntersection!==void 0)this.clipIntersection=J.clipIntersection;if(J.clipShadows!==void 0)this.clipShadows=J.clipShadows;if(J.depthPacking!==void 0)this.depthPacking=J.depthPacking;if(J.blendSrc!==void 0)this.blendSrc=J.blendSrc;if(J.blendDst!==void 0)this.blendDst=J.blendDst;if(J.blendEquation!==void 0)this.blendEquation=J.blendEquation;if(J.blendSrcAlpha!==void 0)this.blendSrcAlpha=J.blendSrcAlpha;if(J.blendDstAlpha!==void 0)this.blendDstAlpha=J.blendDstAlpha;if(J.blendEquationAlpha!==void 0)this.blendEquationAlpha=J.blendEquationAlpha;if(J.blendColor!==void 0&&this.blendColor!==void 0)this.blendColor.setHex(J.blendColor);if(J.blendAlpha!==void 0)this.blendAlpha=J.blendAlpha;if(J.stencilWriteMask!==void 0)this.stencilWriteMask=J.stencilWriteMask;if(J.stencilFunc!==void 0)this.stencilFunc=J.stencilFunc;if(J.stencilRef!==void 0)this.stencilRef=J.stencilRef;if(J.stencilFuncMask!==void 0)this.stencilFuncMask=J.stencilFuncMask;if(J.stencilFail!==void 0)this.stencilFail=J.stencilFail;if(J.stencilZFail!==void 0)this.stencilZFail=J.stencilZFail;if(J.stencilZPass!==void 0)this.stencilZPass=J.stencilZPass;if(J.stencilWrite!==void 0)this.stencilWrite=J.stencilWrite;if(J.wireframe!==void 0)this.wireframe=J.wireframe;if(J.wireframeLinewidth!==void 0)this.wireframeLinewidth=J.wireframeLinewidth;if(J.wireframeLinecap!==void 0)this.wireframeLinecap=J.wireframeLinecap;if(J.wireframeLinejoin!==void 0)this.wireframeLinejoin=J.wireframeLinejoin;if(J.rotation!==void 0)this.rotation=J.rotation;if(J.linewidth!==void 0)this.linewidth=J.linewidth;if(J.linecap!==void 0)this.linecap=J.linecap;if(J.linejoin!==void 0)this.linejoin=J.linejoin;if(J.dashSize!==void 0)this.dashSize=J.dashSize;if(J.gapSize!==void 0)this.gapSize=J.gapSize;if(J.scale!==void 0)this.scale=J.scale;if(J.polygonOffset!==void 0)this.polygonOffset=J.polygonOffset;if(J.polygonOffsetFactor!==void 0)this.polygonOffsetFactor=J.polygonOffsetFactor;if(J.polygonOffsetUnits!==void 0)this.polygonOffsetUnits=J.polygonOffsetUnits;if(J.dithering!==void 0)this.dithering=J.dithering;if(J.alphaToCoverage!==void 0)this.alphaToCoverage=J.alphaToCoverage;if(J.premultipliedAlpha!==void 0)this.premultipliedAlpha=J.premultipliedAlpha;if(J.forceSinglePass!==void 0)this.forceSinglePass=J.forceSinglePass;if(J.allowOverride!==void 0)this.allowOverride=J.allowOverride;if(J.visible!==void 0)this.visible=J.visible;if(J.toneMapped!==void 0)this.toneMapped=J.toneMapped;if(J.userData!==void 0)this.userData=J.userData;if(J.vertexColors!==void 0)if(typeof J.vertexColors==="number")this.vertexColors=J.vertexColors>0;else this.vertexColors=J.vertexColors;if(J.size!==void 0)this.size=J.size;if(J.sizeAttenuation!==void 0)this.sizeAttenuation=J.sizeAttenuation;if(J.map!==void 0)this.map=Q[J.map]||null;if(J.matcap!==void 0)this.matcap=Q[J.matcap]||null;if(J.alphaMap!==void 0)this.alphaMap=Q[J.alphaMap]||null;if(J.bumpMap!==void 0)this.bumpMap=Q[J.bumpMap]||null;if(J.bumpScale!==void 0)this.bumpScale=J.bumpScale;if(J.normalMap!==void 0)this.normalMap=Q[J.normalMap]||null;if(J.normalMapType!==void 0)this.normalMapType=J.normalMapType;if(J.normalScale!==void 0){let $=J.normalScale;if(Array.isArray($)===!1)$=[$,$];this.normalScale=new F0().fromArray($)}if(J.displacementMap!==void 0)this.displacementMap=Q[J.displacementMap]||null;if(J.displacementScale!==void 0)this.displacementScale=J.displacementScale;if(J.displacementBias!==void 0)this.displacementBias=J.displacementBias;if(J.roughnessMap!==void 0)this.roughnessMap=Q[J.roughnessMap]||null;if(J.metalnessMap!==void 0)this.metalnessMap=Q[J.metalnessMap]||null;if(J.emissiveMap!==void 0)this.emissiveMap=Q[J.emissiveMap]||null;if(J.emissiveIntensity!==void 0)this.emissiveIntensity=J.emissiveIntensity;if(J.specularMap!==void 0)this.specularMap=Q[J.specularMap]||null;if(J.specularIntensityMap!==void 0)this.specularIntensityMap=Q[J.specularIntensityMap]||null;if(J.specularColorMap!==void 0)this.specularColorMap=Q[J.specularColorMap]||null;if(J.envMap!==void 0)this.envMap=Q[J.envMap]||null;if(J.envMapRotation!==void 0)this.envMapRotation.fromArray(J.envMapRotation);if(J.envMapIntensity!==void 0)this.envMapIntensity=J.envMapIntensity;if(J.reflectivity!==void 0)this.reflectivity=J.reflectivity;if(J.refractionRatio!==void 0)this.refractionRatio=J.refractionRatio;if(J.lightMap!==void 0)this.lightMap=Q[J.lightMap]||null;if(J.lightMapIntensity!==void 0)this.lightMapIntensity=J.lightMapIntensity;if(J.aoMap!==void 0)this.aoMap=Q[J.aoMap]||null;if(J.aoMapIntensity!==void 0)this.aoMapIntensity=J.aoMapIntensity;if(J.gradientMap!==void 0)this.gradientMap=Q[J.gradientMap]||null;if(J.clearcoatMap!==void 0)this.clearcoatMap=Q[J.clearcoatMap]||null;if(J.clearcoatRoughnessMap!==void 0)this.clearcoatRoughnessMap=Q[J.clearcoatRoughnessMap]||null;if(J.clearcoatNormalMap!==void 0)this.clearcoatNormalMap=Q[J.clearcoatNormalMap]||null;if(J.clearcoatNormalScale!==void 0)this.clearcoatNormalScale=new F0().fromArray(J.clearcoatNormalScale);if(J.diffuseRoughnessMap!==void 0)this.diffuseRoughnessMap=Q[J.diffuseRoughnessMap]||null;if(J.iridescenceMap!==void 0)this.iridescenceMap=Q[J.iridescenceMap]||null;if(J.iridescenceThicknessMap!==void 0)this.iridescenceThicknessMap=Q[J.iridescenceThicknessMap]||null;if(J.transmissionMap!==void 0)this.transmissionMap=Q[J.transmissionMap]||null;if(J.thicknessMap!==void 0)this.thicknessMap=Q[J.thicknessMap]||null;if(J.anisotropyMap!==void 0)this.anisotropyMap=Q[J.anisotropyMap]||null;if(J.sheenColorMap!==void 0)this.sheenColorMap=Q[J.sheenColorMap]||null;if(J.sheenRoughnessMap!==void 0)this.sheenRoughnessMap=Q[J.sheenRoughnessMap]||null;return this}clone(){return new this.constructor().copy(this)}copy(J){this.name=J.name,this.blending=J.blending,this.side=J.side,this.vertexColors=J.vertexColors,this.opacity=J.opacity,this.transparent=J.transparent,this.blendSrc=J.blendSrc,this.blendDst=J.blendDst,this.blendEquation=J.blendEquation,this.blendSrcAlpha=J.blendSrcAlpha,this.blendDstAlpha=J.blendDstAlpha,this.blendEquationAlpha=J.blendEquationAlpha,this.blendColor.copy(J.blendColor),this.blendAlpha=J.blendAlpha,this.depthFunc=J.depthFunc,this.depthTest=J.depthTest,this.depthWrite=J.depthWrite,this.stencilWriteMask=J.stencilWriteMask,this.stencilFunc=J.stencilFunc,this.stencilRef=J.stencilRef,this.stencilFuncMask=J.stencilFuncMask,this.stencilFail=J.stencilFail,this.stencilZFail=J.stencilZFail,this.stencilZPass=J.stencilZPass,this.stencilWrite=J.stencilWrite;let Q=J.clippingPlanes,$=null;if(Q!==null){let W=Q.length;$=new Array(W);for(let Z=0;Z!==W;++Z)$[Z]=Q[Z].clone()}return this.clippingPlanes=$,this.clipIntersection=J.clipIntersection,this.clipShadows=J.clipShadows,this.shadowSide=J.shadowSide,this.colorWrite=J.colorWrite,this.precision=J.precision,this.polygonOffset=J.polygonOffset,this.polygonOffsetFactor=J.polygonOffsetFactor,this.polygonOffsetUnits=J.polygonOffsetUnits,this.dithering=J.dithering,this.alphaTest=J.alphaTest,this.alphaHash=J.alphaHash,this.alphaToCoverage=J.alphaToCoverage,this.premultipliedAlpha=J.premultipliedAlpha,this.forceSinglePass=J.forceSinglePass,this.allowOverride=J.allowOverride,this.visible=J.visible,this.toneMapped=J.toneMapped,this.userData=JSON.parse(JSON.stringify(J.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(J){if(J===!0)this.version++}}class B7 extends I9{constructor(J){super();this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new b0(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.alphaMap=J.alphaMap,this.rotation=J.rotation,this.sizeAttenuation=J.sizeAttenuation,this.fog=J.fog,this}}var I8,J7=new y,A8=new y,_8=new y,P8=new F0,Q7=new F0,qK=new r0,n7=new y,$7=new y,s7=new y,lW=new F0,BQ=new F0,dW=new F0;class w6 extends qJ{constructor(J=new B7){super();if(this.isSprite=!0,this.type="Sprite",I8===void 0){I8=new OJ;let Q=new Float32Array([-0.5,-0.5,0,0,0,0.5,-0.5,0,1,0,0.5,0.5,0,1,1,-0.5,0.5,0,0,1]),$=new f$(Q,5);I8.setIndex([0,1,2,0,2,3]),I8.setAttribute("position",new N7($,3,0,!1)),I8.setAttribute("uv",new N7($,2,3,!1))}this.geometry=I8,this.material=J,this.center=new F0(0.5,0.5),this.count=1}intersectsFrustum(J){return J.intersectsSprite(this)}raycast(J,Q){if(J.camera===null)f0('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.');if(A8.setFromMatrixScale(this.matrixWorld),qK.copy(J.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(J.camera.matrixWorldInverse,this.matrixWorld),_8.setFromMatrixPosition(this.modelViewMatrix),J.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1)A8.multiplyScalar(-_8.z);let $=this.material.rotation,W,Z;if($!==0)Z=Math.cos($),W=Math.sin($);let K=this.center;i7(n7.set(-0.5,-0.5,0),_8,K,A8,W,Z),i7($7.set(0.5,-0.5,0),_8,K,A8,W,Z),i7(s7.set(0.5,0.5,0),_8,K,A8,W,Z),lW.set(0,0),BQ.set(1,0),dW.set(1,1);let H=J.ray.intersectTriangle(n7,$7,s7,!1,J7);if(H===null){if(i7($7.set(-0.5,0.5,0),_8,K,A8,W,Z),BQ.set(0,1),H=J.ray.intersectTriangle(n7,s7,$7,!1,J7),H===null)return}let Y=J.ray.origin.distanceTo(J7);if(Y<J.near||Y>J.far)return;Q.push({distance:Y,point:J7.clone(),uv:mJ.getInterpolation(J7,n7,$7,s7,lW,BQ,dW,new F0),face:null,object:this})}copy(J,Q){if(super.copy(J,Q),J.center!==void 0)this.center.copy(J.center);return this.material=J.material,this}toJSON(J){let Q=super.toJSON(J);return Q.object.center=this.center.toArray(),Q}}function i7(J,Q,$,W,Z,K){if(P8.subVectors(J,$).addScalar(0.5).multiply(W),Z!==void 0)Q7.x=K*P8.x-Z*P8.y,Q7.y=Z*P8.x+K*P8.y;else Q7.copy(P8);J.copy(Q),J.x+=Q7.x,J.y+=Q7.y,J.applyMatrix4(qK)}var M9=new y,zQ=new y,o7=new y,a7=new y;class b${constructor(J=new y,Q=new y(0,0,-1)){this.origin=J,this.direction=Q}set(J,Q){return this.origin.copy(J),this.direction.copy(Q),this}copy(J){return this.origin.copy(J.origin),this.direction.copy(J.direction),this}at(J,Q){return Q.copy(this.origin).addScaledVector(this.direction,J)}lookAt(J){return this.direction.copy(J).sub(this.origin).normalize(),this}recast(J){return this.origin.copy(this.at(J,M9)),this}closestPointToPoint(J,Q){Q.subVectors(J,this.origin);let $=Q.dot(this.direction);if($<0)return Q.copy(this.origin);return Q.copy(this.origin).addScaledVector(this.direction,$)}distanceToPoint(J){return Math.sqrt(this.distanceSqToPoint(J))}distanceSqToPoint(J){let Q=M9.subVectors(J,this.origin).dot(this.direction);if(Q<0)return this.origin.distanceToSquared(J);return M9.copy(this.origin).addScaledVector(this.direction,Q),M9.distanceToSquared(J)}distanceSqToSegment(J,Q,$,W){zQ.copy(J).add(Q).multiplyScalar(0.5),o7.copy(Q).sub(J).normalize(),a7.copy(this.origin).sub(zQ);let Z=J.distanceTo(Q)*0.5,K=-this.direction.dot(o7),H=a7.dot(this.direction),Y=-a7.dot(o7),X=a7.lengthSq(),U=Math.abs(1-K*K),G,E,N,q;if(U>0)if(G=K*Y-H,E=K*H-Y,q=Z*U,G>=0)if(E>=-q)if(E<=q){let R=1/U;G*=R,E*=R,N=G*(G+K*E+2*H)+E*(K*G+E+2*Y)+X}else E=Z,G=Math.max(0,-(K*E+H)),N=-G*G+E*(E+2*Y)+X;else E=-Z,G=Math.max(0,-(K*E+H)),N=-G*G+E*(E+2*Y)+X;else if(E<=-q)G=Math.max(0,-(-K*Z+H)),E=G>0?-Z:Math.min(Math.max(-Z,-Y),Z),N=-G*G+E*(E+2*Y)+X;else if(E<=q)G=0,E=Math.min(Math.max(-Z,-Y),Z),N=E*(E+2*Y)+X;else G=Math.max(0,-(K*Z+H)),E=G>0?Z:Math.min(Math.max(-Z,-Y),Z),N=-G*G+E*(E+2*Y)+X;else E=K>0?-Z:Z,G=Math.max(0,-(K*E+H)),N=-G*G+E*(E+2*Y)+X;if($)$.copy(this.origin).addScaledVector(this.direction,G);if(W)W.copy(zQ).addScaledVector(o7,E);return N}intersectSphere(J,Q){if(J.radius<0)return null;M9.subVectors(J.center,this.origin);let $=M9.dot(this.direction),W=M9.dot(M9)-$*$,Z=J.radius*J.radius;if(W>Z)return null;let K=Math.sqrt(Z-W),H=$-K,Y=$+K;if(Y<0)return null;if(H<0)return this.at(Y,Q);return this.at(H,Q)}intersectsSphere(J){if(J.radius<0)return!1;return this.distanceSqToPoint(J.center)<=J.radius*J.radius}distanceToPlane(J){let Q=J.normal.dot(this.direction);if(Q===0){if(J.distanceToPoint(this.origin)===0)return 0;return null}let $=-(this.origin.dot(J.normal)+J.constant)/Q;return $>=0?$:null}intersectPlane(J,Q){let $=this.distanceToPlane(J);if($===null)return null;return this.at($,Q)}intersectsPlane(J){let Q=J.distanceToPoint(this.origin);if(Q===0)return!0;if(J.normal.dot(this.direction)*Q<0)return!0;return!1}intersectBox(J,Q){let $,W,Z,K,H,Y,X=1/this.direction.x,U=1/this.direction.y,G=1/this.direction.z,E=this.origin;if(X>=0)$=(J.min.x-E.x)*X,W=(J.max.x-E.x)*X;else $=(J.max.x-E.x)*X,W=(J.min.x-E.x)*X;if(U>=0)Z=(J.min.y-E.y)*U,K=(J.max.y-E.y)*U;else Z=(J.max.y-E.y)*U,K=(J.min.y-E.y)*U;if($>K||Z>W)return null;if(Z>$||isNaN($))$=Z;if(K<W||isNaN(W))W=K;if(G>=0)H=(J.min.z-E.z)*G,Y=(J.max.z-E.z)*G;else H=(J.max.z-E.z)*G,Y=(J.min.z-E.z)*G;if($>Y||H>W)return null;if(H>$||$!==$)$=H;if(Y<W||W!==W)W=Y;if(W<0)return null;return this.at($>=0?$:W,Q)}intersectsBox(J){return this.intersectBox(J,M9)!==null}intersectTriangle(J,Q,$,W,Z){let K=this.origin,H=this.direction,Y=H.x,X=H.y,U=H.z,G=J.x-K.x,E=J.y-K.y,N=J.z-K.z,q=Q.x-K.x,R=Q.y-K.y,B=Q.z-K.z,D=$.x-K.x,F=$.y-K.y,z=$.z-K.z,I=Math.abs(Y),V=Math.abs(X),_=Math.abs(U),C,O,k,w,d,S,T,m,P,x,u,b;if(I>=V&&I>=_)if(k=Y,S=G,P=q,b=D,Y>=0)C=X,O=U,w=E,d=N,T=R,m=B,x=F,u=z;else C=U,O=X,w=N,d=E,T=B,m=R,x=z,u=F;else if(V>=_)if(k=X,S=E,P=R,b=F,X>=0)C=U,O=Y,w=N,d=G,T=B,m=q,x=z,u=D;else C=Y,O=U,w=G,d=N,T=q,m=B,x=D,u=z;else if(k=U,S=N,P=B,b=z,U>=0)C=Y,O=X,w=G,d=E,T=q,m=R,x=D,u=F;else C=X,O=Y,w=E,d=G,T=R,m=q,x=F,u=D;if(k===0)return null;let $0=C/k,c=O/k,r=1/k,a=w-$0*S,s=d-c*S,h=T-$0*P,J0=m-c*P,X0=x-$0*b,V0=u-c*b,k0=X0*J0-V0*h,E0=a*V0-s*X0,S0=h*s-J0*a;if(W){if(k0<0||E0<0||S0<0)return null}else if((k0<0||E0<0||S0<0)&&(k0>0||E0>0||S0>0))return null;let y0=k0+E0+S0;if(y0===0)return null;let T0=r*(k0*S+E0*P+S0*b);if(y0>0?T0<0:T0>0)return null;return this.at(T0/y0,Z)}applyMatrix4(J){return this.origin.applyMatrix4(J),this.direction.transformDirection(J),this}equals(J){return J.origin.equals(this.origin)&&J.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class l8 extends I9{constructor(J){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new b0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new lJ,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.fog=J.fog,this}}var uW=new r0,o9=new b$,r7=new K8,cW=new y,t7=new y,e7=new y,J6=new y,IQ=new y,Q6=new y,nW=new y,$6=new y;class GJ extends qJ{constructor(J=new OJ,Q=new l8){super();this.isMesh=!0,this.type="Mesh",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(J,Q){if(super.copy(J,Q),J.morphTargetInfluences!==void 0)this.morphTargetInfluences=J.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(J.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},J.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let W=Q[$[0]];if(W!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let Z=0,K=W.length;Z<K;Z++){let H=W[Z].name||String(Z);this.morphTargetInfluences.push(0),this.morphTargetDictionary[H]=Z}}}}getVertexPosition(J,Q){let $=this.geometry,W=$.attributes.position,Z=$.morphAttributes.position,K=$.morphTargetsRelative;Q.fromBufferAttribute(W,J);let H=this.morphTargetInfluences;if(Z&&H){Q6.set(0,0,0);for(let Y=0,X=Z.length;Y<X;Y++){let U=H[Y],G=Z[Y];if(U===0)continue;if(IQ.fromBufferAttribute(G,J),K)Q6.addScaledVector(IQ,U);else Q6.addScaledVector(IQ.sub(Q),U)}Q.add(Q6)}return Q}intersectsFrustum(J){return J.intersectsObject(this)}raycast(J,Q){let $=this.geometry,W=this.material,Z=this.matrixWorld;if(W===void 0)return;if($.boundingSphere===null)$.computeBoundingSphere();if(r7.copy($.boundingSphere),r7.applyMatrix4(Z),o9.copy(J.ray).recast(J.near),r7.containsPoint(o9.origin)===!1){if(o9.intersectSphere(r7,cW)===null)return;if(o9.origin.distanceToSquared(cW)>(J.far-J.near)**2)return}if(uW.copy(Z).invert(),o9.copy(J.ray).applyMatrix4(uW),$.boundingBox!==null){if(o9.intersectsBox($.boundingBox)===!1)return}this._computeIntersections(J,Q,o9)}_computeIntersections(J,Q,$){let W,Z=this.geometry,K=this.material,H=Z.index,Y=Z.attributes.position,X=Z.attributes.uv,U=Z.attributes.uv1,G=Z.attributes.normal,E=Z.groups,N=Z.drawRange;if(H!==null)if(Array.isArray(K))for(let q=0,R=E.length;q<R;q++){let B=E[q],D=K[B.materialIndex],F=Math.max(B.start,N.start),z=Math.min(H.count,Math.min(B.start+B.count,N.start+N.count));for(let I=F,V=z;I<V;I+=3){let _=H.getX(I),C=H.getX(I+1),O=H.getX(I+2);if(W=W6(this,D,J,$,X,U,G,_,C,O),W)W.faceIndex=Math.floor(I/3),W.face.materialIndex=B.materialIndex,Q.push(W)}}else{let q=Math.max(0,N.start),R=Math.min(H.count,N.start+N.count);for(let B=q,D=R;B<D;B+=3){let F=H.getX(B),z=H.getX(B+1),I=H.getX(B+2);if(W=W6(this,K,J,$,X,U,G,F,z,I),W)W.faceIndex=Math.floor(B/3),Q.push(W)}}else if(Y!==void 0)if(Array.isArray(K))for(let q=0,R=E.length;q<R;q++){let B=E[q],D=K[B.materialIndex],F=Math.max(B.start,N.start),z=Math.min(Y.count,Math.min(B.start+B.count,N.start+N.count));for(let I=F,V=z;I<V;I+=3){let _=I,C=I+1,O=I+2;if(W=W6(this,D,J,$,X,U,G,_,C,O),W)W.faceIndex=Math.floor(I/3),W.face.materialIndex=B.materialIndex,Q.push(W)}}else{let q=Math.max(0,N.start),R=Math.min(Y.count,N.start+N.count);for(let B=q,D=R;B<D;B+=3){let F=B,z=B+1,I=B+2;if(W=W6(this,K,J,$,X,U,G,F,z,I),W)W.faceIndex=Math.floor(B/3),Q.push(W)}}}}function aH(J,Q,$,W,Z,K,H,Y){let X;if(Q.side===1)X=W.intersectTriangle(H,K,Z,!0,Y);else X=W.intersectTriangle(Z,K,H,Q.side===0,Y);if(X===null)return null;$6.copy(Y),$6.applyMatrix4(J.matrixWorld);let U=$.ray.origin.distanceTo($6);if(U<$.near||U>$.far)return null;return{distance:U,point:$6.clone(),object:J}}function W6(J,Q,$,W,Z,K,H,Y,X,U){J.getVertexPosition(Y,t7),J.getVertexPosition(X,e7),J.getVertexPosition(U,J6);let G=aH(J,Q,$,W,t7,e7,J6,nW);if(G){let E=new y;if(mJ.getBarycoord(nW,t7,e7,J6,E),Z)G.uv=mJ.getInterpolatedAttribute(Z,Y,X,U,E,new F0);if(K)G.uv1=mJ.getInterpolatedAttribute(K,Y,X,U,E,new F0);if(H){if(G.normal=mJ.getInterpolatedAttribute(H,Y,X,U,E,new y),G.normal.dot(W.direction)>0)G.normal.multiplyScalar(-1)}let N={a:Y,b:X,c:U,normal:new y,materialIndex:0};mJ.getNormal(t7,e7,J6,N.normal),G.face=N,G.barycoord=E}return G}class S6 extends _J{constructor(J=null,Q=1,$=1,W,Z,K,H,Y,X=1003,U=1003,G,E){super(null,K,H,Y,X,U,W,Z,G,E);this.isDataTexture=!0,this.image={data:J,width:Q,height:$},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class E6 extends Q9{constructor(J,Q,$,W=1){super(J,Q,$);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=W}copy(J){return super.copy(J),this.meshPerAttribute=J.meshPerAttribute,this}toJSON(){let J=super.toJSON();return J.meshPerAttribute=this.meshPerAttribute,J.isInstancedBufferAttribute=!0,J}}var C8=new r0,sW=new r0,Z6=[],iW=new z9,rH=new r0,W7=new GJ,Z7=new K8;class d8 extends GJ{constructor(J,Q,$){super(J,Q);this.isInstancedMesh=!0,this.instanceMatrix=new E6(new Float32Array($*16),16),this.instanceColor=null,this.morphTexture=null,this.count=$,this.boundingBox=null,this.boundingSphere=null;for(let W=0;W<$;W++)this.setMatrixAt(W,rH)}computeBoundingBox(){let J=this.geometry,Q=this.count;if(this.boundingBox===null)this.boundingBox=new z9;if(J.boundingBox===null)J.computeBoundingBox();this.boundingBox.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,C8),iW.copy(J.boundingBox).applyMatrix4(C8),this.boundingBox.union(iW)}computeBoundingSphere(){let J=this.geometry,Q=this.count;if(this.boundingSphere===null)this.boundingSphere=new K8;if(J.boundingSphere===null)J.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,C8),Z7.copy(J.boundingSphere).applyMatrix4(C8),this.boundingSphere.union(Z7)}copy(J,Q){return super.copy(J,Q),this.instanceMatrix.copy(J.instanceMatrix),this.morphTexture=J.morphTexture!==null?J.morphTexture.clone():null,this.instanceColor=J.instanceColor!==null?J.instanceColor.clone():null,this.count=J.count,this.boundingBox=J.boundingBox!==null?J.boundingBox.clone():null,this.boundingSphere=J.boundingSphere!==null?J.boundingSphere.clone():null,this}getColorAt(J,Q){if(this.instanceColor===null)return Q.setRGB(1,1,1);else return Q.fromArray(this.instanceColor.array,J*3)}getMatrixAt(J,Q){return Q.fromArray(this.instanceMatrix.array,J*16)}getMorphAt(J,Q){let $=Q.morphTargetInfluences,W=this.morphTexture.source.data.data,Z=$.length+1,K=J*Z+1;for(let H=0;H<$.length;H++)$[H]=W[K+H]}raycast(J,Q){let $=this.matrixWorld,W=this.count;if(W7.geometry=this.geometry,W7.material=this.material,W7.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(Z7.copy(this.boundingSphere),Z7.applyMatrix4($),J.ray.intersectsSphere(Z7)===!1)return;for(let Z=0;Z<W;Z++){this.getMatrixAt(Z,C8),sW.multiplyMatrices($,C8),W7.matrixWorld=sW,W7.raycast(J,Z6);for(let K=0,H=Z6.length;K<H;K++){let Y=Z6[K];Y.instanceId=Z,Y.object=this,Q.push(Y)}Z6.length=0}}setColorAt(J,Q){if(this.instanceColor===null)this.instanceColor=new E6(new Float32Array(this.instanceMatrix.count*3).fill(1),3);return Q.toArray(this.instanceColor.array,J*3),this}setMatrixAt(J,Q){return Q.toArray(this.instanceMatrix.array,J*16),this}setMorphAt(J,Q){let $=Q.morphTargetInfluences,W=$.length+1;if(this.morphTexture===null)this.morphTexture=new S6(new Float32Array(W*this.count),W,this.count,1028,1015);let Z=this.morphTexture.source.data.data,K=0;for(let X=0;X<$.length;X++)K+=$[X];let H=this.geometry.morphTargetsRelative?1:1-K,Y=W*J;return Z[Y]=H,Z.set($,Y+1),this}updateMorphTargets(){}dispose(){if(super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null)this.instanceColor.dispose();if(this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null}}var a9=new K8,tH=new F0(0.5,0.5),K6=new y;class t9{constructor(J=new Y9,Q=new Y9,$=new Y9,W=new Y9,Z=new Y9,K=new Y9){this.planes=[J,Q,$,W,Z,K]}set(J,Q,$,W,Z,K){let H=this.planes;return H[0].copy(J),H[1].copy(Q),H[2].copy($),H[3].copy(W),H[4].copy(Z),H[5].copy(K),this}copy(J){let Q=this.planes;for(let $=0;$<6;$++)Q[$].copy(J.planes[$]);return this}setFromProjectionMatrix(J,Q=2000,$=!1){let W=this.planes,Z=J.elements,K=Z[0],H=Z[1],Y=Z[2],X=Z[3],U=Z[4],G=Z[5],E=Z[6],N=Z[7],q=Z[8],R=Z[9],B=Z[10],D=Z[11],F=Z[12],z=Z[13],I=Z[14],V=Z[15];if(W[0].setComponents(X-K,N-U,D-q,V-F).normalize(),W[1].setComponents(X+K,N+U,D+q,V+F).normalize(),W[2].setComponents(X+H,N+G,D+R,V+z).normalize(),W[3].setComponents(X-H,N-G,D-R,V-z).normalize(),$)W[4].setComponents(Y,E,B,I).normalize(),W[5].setComponents(X-Y,N-E,D-B,V-I).normalize();else if(W[4].setComponents(X-Y,N-E,D-B,V-I).normalize(),Q===2000)W[5].setComponents(X+Y,N+E,D+B,V+I).normalize();else if(Q===2001)W[5].setComponents(Y,E,B,I).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+Q);return this}intersectsObject(J){if(J.boundingSphere!==void 0){if(J.boundingSphere===null)J.computeBoundingSphere();a9.copy(J.boundingSphere).applyMatrix4(J.matrixWorld)}else{let Q=J.geometry;if(Q.boundingSphere===null)Q.computeBoundingSphere();a9.copy(Q.boundingSphere).applyMatrix4(J.matrixWorld)}return this.intersectsSphere(a9)}intersectsSprite(J){a9.center.set(0,0,0);let Q=tH.distanceTo(J.center);return a9.radius=0.7071067811865476+Q,a9.applyMatrix4(J.matrixWorld),this.intersectsSphere(a9)}intersectsSphere(J){let Q=this.planes,$=J.center,W=-J.radius;for(let Z=0;Z<6;Z++)if(Q[Z].distanceToPoint($)<W)return!1;return!0}intersectsBox(J){let Q=this.planes;for(let $=0;$<6;$++){let W=Q[$];if(K6.x=W.normal.x>0?J.max.x:J.min.x,K6.y=W.normal.y>0?J.max.y:J.min.y,K6.z=W.normal.z>0?J.max.z:J.min.z,W.distanceToPoint(K6)<0)return!1}return!0}containsPoint(J){let Q=this.planes;for(let $=0;$<6;$++)if(Q[$].distanceToPoint(J)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}var oW=new r0;class j6{constructor(){this.coordinateSystem=2000,this._frustums=[],this._count=0}setFromArrayCamera(J){let Q=J.cameras,$=this._frustums;for(let W=0;W<Q.length;W++){let Z=Q[W];if(oW.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),$[W]===void 0)$[W]=new t9;$[W].setFromProjectionMatrix(oW,Z.coordinateSystem,Z.reversedDepth)}return this._count=Q.length,this}getFrustum(J){return this._frustums[J]}intersectsObject(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsObject(J))return!0;return!1}intersectsSprite(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSprite(J))return!0;return!1}intersectsSphere(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSphere(J))return!0;return!1}intersectsBox(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsBox(J))return!0;return!1}containsPoint(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].containsPoint(J))return!0;return!1}copy(J){this.coordinateSystem=J.coordinateSystem;let Q=this._frustums,$=J._frustums;for(let W=0;W<J._count;W++){if(Q[W]===void 0)Q[W]=new t9;Q[W].copy($[W])}return this._count=J._count,this}clone(){return new j6().copy(this)}}class v6 extends _J{constructor(J=[],Q=301,$,W,Z,K,H,Y,X,U){super(J,Q,$,W,Z,K,H,Y,X,U);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(J){this.image=J}}class y6 extends _J{constructor(J,Q,$,W,Z,K,H,Y,X){super(J,Q,$,W,Z,K,H,Y,X);this.isCanvasTexture=!0,this.needsUpdate=!0}}class x9 extends _J{constructor(J,Q,$=1014,W,Z,K,H=1003,Y=1003,X,U=1026,G=1){if(U!==1026&&U!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let E={width:J,height:Q,depth:G};super(E,W,Z,K,H,Y,U,$,X);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(J){return super.copy(J),this.source=new V7(Object.assign({},J.image)),this.compareFunction=J.compareFunction,this}toJSON(J){let Q=super.toJSON(J);return Q.compareFunction=this.compareFunction,Q}}class f6 extends x9{constructor(J,Q=1014,$=301,W,Z,K=1003,H=1003,Y,X=1026){let U={width:J,height:J,depth:1},G=[U,U,U,U,U,U];super(J,J,Q,$,W,Z,K,H,Y,X);this.image=G,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(J){this.image=J}}class b6 extends _J{constructor(J=null){super();this.sourceTexture=J,this.isExternalTexture=!0}copy(J){return super.copy(J),this.sourceTexture=J.sourceTexture,this}}class g9 extends OJ{constructor(J=1,Q=1,$=1,W=1,Z=1,K=1){super();this.type="BoxGeometry",this.parameters={width:J,height:Q,depth:$,widthSegments:W,heightSegments:Z,depthSegments:K};let H=this;W=Math.floor(W),Z=Math.floor(Z),K=Math.floor(K);let Y=[],X=[],U=[],G=[],E=0,N=0;q("z","y","x",-1,-1,$,Q,J,K,Z,0),q("z","y","x",1,-1,$,Q,-J,K,Z,1),q("x","z","y",1,1,J,$,Q,W,K,2),q("x","z","y",1,-1,J,$,-Q,W,K,3),q("x","y","z",1,-1,J,Q,$,W,Z,4),q("x","y","z",-1,-1,J,Q,-$,W,Z,5),this.setIndex(Y),this.setAttribute("position",new d0(X,3)),this.setAttribute("normal",new d0(U,3)),this.setAttribute("uv",new d0(G,2));function q(R,B,D,F,z,I,V,_,C,O,k){let w=I/C,d=V/O,S=I/2,T=V/2,m=_/2,P=C+1,x=O+1,u=0,b=0,$0=new y;for(let c=0;c<x;c++){let r=c*d-T;for(let a=0;a<P;a++){let s=a*w-S;$0[R]=s*F,$0[B]=r*z,$0[D]=m,X.push($0.x,$0.y,$0.z),$0[R]=0,$0[B]=0,$0[D]=_>0?1:-1,U.push($0.x,$0.y,$0.z),G.push(a/C),G.push(1-c/O),u+=1}}for(let c=0;c<O;c++)for(let r=0;r<C;r++){let a=E+r+P*c,s=E+r+P*(c+1),h=E+(r+1)+P*(c+1),J0=E+(r+1)+P*c;Y.push(a,s,J0),Y.push(s,h,J0),b+=6}H.addGroup(N,b,k),N+=b,E+=u}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new g9(J.width,J.height,J.depth,J.widthSegments,J.heightSegments,J.depthSegments)}}class z7 extends OJ{constructor(J=1,Q=1,$=4,W=8,Z=1){super();this.type="CapsuleGeometry",this.parameters={radius:J,height:Q,capSegments:$,radialSegments:W,heightSegments:Z},Q=Math.max(0,Q),$=Math.max(1,Math.floor($)),W=Math.max(3,Math.floor(W)),Z=Math.max(1,Math.floor(Z));let K=[],H=[],Y=[],X=[],U=Q/2,G=Math.PI/2*J,E=Q,N=2*G+E,q=$*2+Z,R=W+1,B=new y,D=new y;for(let F=0;F<=q;F++){let z=0,I=0,V=0,_=0;if(F<=$){let k=F/$,w=k*Math.PI/2;I=-U-J*Math.cos(w),V=J*Math.sin(w),_=-J*Math.cos(w),z=k*G}else if(F<=$+Z){let k=(F-$)/Z;I=-U+k*Q,V=J,_=0,z=G+k*E}else{let k=(F-$-Z)/$,w=k*Math.PI/2;I=U+J*Math.sin(w),V=J*Math.cos(w),_=J*Math.sin(w),z=G+E+k*G}let C=Math.max(0,Math.min(1,z/N)),O=0;if(F===0)O=0.5/W;else if(F===q)O=-0.5/W;for(let k=0;k<=W;k++){let w=k/W,d=w*Math.PI*2,S=Math.sin(d),T=Math.cos(d);D.x=-V*T,D.y=I,D.z=V*S,H.push(D.x,D.y,D.z),B.set(-V*T,_,V*S),B.normalize(),Y.push(B.x,B.y,B.z),X.push(w+O,C)}if(F>0){let k=(F-1)*R;for(let w=0;w<W;w++){let d=k+w,S=k+w+1,T=F*R+w,m=F*R+w+1;K.push(d,S,T),K.push(S,m,T)}}}this.setIndex(K),this.setAttribute("position",new d0(H,3)),this.setAttribute("normal",new d0(Y,3)),this.setAttribute("uv",new d0(X,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new z7(J.radius,J.height,J.capSegments,J.radialSegments,J.heightSegments)}}class I7 extends OJ{constructor(J=1,Q=32,$=0,W=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:J,segments:Q,thetaStart:$,thetaLength:W},Q=Math.max(3,Q);let Z=[],K=[],H=[],Y=[],X=new y,U=new F0;K.push(0,0,0),H.push(0,0,1),Y.push(0.5,0.5);for(let G=0,E=3;G<=Q;G++,E+=3){let N=$+G/Q*W;X.x=J*Math.cos(N),X.y=J*Math.sin(N),K.push(X.x,X.y,X.z),H.push(0,0,1),U.x=(K[E]/J+1)/2,U.y=(K[E+1]/J+1)/2,Y.push(U.x,U.y)}for(let G=1;G<=Q;G++)Z.push(G,G+1,0);this.setIndex(Z),this.setAttribute("position",new d0(K,3)),this.setAttribute("normal",new d0(H,3)),this.setAttribute("uv",new d0(Y,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new I7(J.radius,J.segments,J.thetaStart,J.thetaLength)}}class H8 extends OJ{constructor(J=1,Q=1,$=1,W=32,Z=1,K=!1,H=0,Y=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:J,radiusBottom:Q,height:$,radialSegments:W,heightSegments:Z,openEnded:K,thetaStart:H,thetaLength:Y};let X=this;W=Math.floor(W),Z=Math.floor(Z);let U=[],G=[],E=[],N=[],q=0,R=[],B=$/2,D=0;if(F(),K===!1){if(J>0)z(!0);if(Q>0)z(!1)}this.setIndex(U),this.setAttribute("position",new d0(G,3)),this.setAttribute("normal",new d0(E,3)),this.setAttribute("uv",new d0(N,2));function F(){let I=new y,V=new y,_=0,C=(Q-J)/$;for(let O=0;O<=Z;O++){let k=[],w=O/Z,d=w*(Q-J)+J;for(let S=0;S<=W;S++){let T=S/W,m=T*Y+H,P=Math.sin(m),x=Math.cos(m);V.x=d*P,V.y=-w*$+B,V.z=d*x,G.push(V.x,V.y,V.z),I.set(P,C,x).normalize(),E.push(I.x,I.y,I.z),N.push(T,1-w),k.push(q++)}R.push(k)}for(let O=0;O<W;O++)for(let k=0;k<Z;k++){let w=R[k][O],d=R[k+1][O],S=R[k+1][O+1],T=R[k][O+1];if(J>0||k!==0)U.push(w,d,T),_+=3;if(Q>0||k!==Z-1)U.push(d,S,T),_+=3}X.addGroup(D,_,0),D+=_}function z(I){let V=q,_=new F0,C=new y,O=0,k=I===!0?J:Q,w=I===!0?1:-1;for(let S=1;S<=W;S++)G.push(0,B*w,0),E.push(0,w,0),N.push(0.5,0.5),q++;let d=q;for(let S=0;S<=W;S++){let m=S/W*Y+H,P=Math.cos(m),x=Math.sin(m);C.x=k*x,C.y=B*w,C.z=k*P,G.push(C.x,C.y,C.z),E.push(0,w,0),_.x=P*0.5+0.5,_.y=x*0.5*w+0.5,N.push(_.x,_.y),q++}for(let S=0;S<W;S++){let T=V+S,m=d+S;if(I===!0)U.push(m,m+1,T);else U.push(m+1,m,T);O+=3}X.addGroup(D,O,I===!0?1:2),D+=O}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new H8(J.radiusTop,J.radiusBottom,J.height,J.radialSegments,J.heightSegments,J.openEnded,J.thetaStart,J.thetaLength)}}class sJ{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){v0("Curve: .getPoint() not implemented.")}getPointAt(J,Q){let $=this.getUtoTmapping(J);return this.getPoint($,Q)}getPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));return Q}getSpacedPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPointAt($/J));return Q}getLength(){let J=this.getLengths();return J[J.length-1]}getLengths(J=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===J+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let Q=[],$,W=this.getPoint(0),Z=0;Q.push(0);for(let K=1;K<=J;K++)$=this.getPoint(K/J),Z+=$.distanceTo(W),Q.push(Z),W=$;return this.cacheArcLengths=Q,Q}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(J,Q=null){let $=this.getLengths(),W=0,Z=$.length,K;if(Q)K=Q;else K=J*$[Z-1];let H=0,Y=Z-1,X;while(H<=Y)if(W=Math.floor(H+(Y-H)/2),X=$[W]-K,X<0)H=W+1;else if(X>0)Y=W-1;else{Y=W;break}if(W=Y,$[W]===K)return W/(Z-1);let U=$[W],E=$[W+1]-U,N=(K-U)/E;return(W+N)/(Z-1)}getTangent(J,Q){let W=J-0.0001,Z=J+0.0001;if(W<0)W=0;if(Z>1)Z=1;let K=this.getPoint(W),H=this.getPoint(Z),Y=Q||(K.isVector2?new F0:new y);return Y.copy(H).sub(K).normalize(),Y}getTangentAt(J,Q){let $=this.getUtoTmapping(J);return this.getTangent($,Q)}computeFrenetFrames(J,Q=!1){let $=new y,W=[],Z=[],K=[],H=new y,Y=new r0;for(let N=0;N<=J;N++){let q=N/J;W[N]=this.getTangentAt(q,new y)}Z[0]=new y,K[0]=new y;let X=Number.MAX_VALUE,U=Math.abs(W[0].x),G=Math.abs(W[0].y),E=Math.abs(W[0].z);if(U<=X)X=U,$.set(1,0,0);if(G<=X)X=G,$.set(0,1,0);if(E<=X)$.set(0,0,1);H.crossVectors(W[0],$).normalize(),Z[0].crossVectors(W[0],H),K[0].crossVectors(W[0],Z[0]);for(let N=1;N<=J;N++){if(Z[N]=Z[N-1].clone(),K[N]=K[N-1].clone(),H.crossVectors(W[N-1],W[N]),H.length()>Number.EPSILON){H.normalize();let q=Math.acos(l0(W[N-1].dot(W[N]),-1,1));Z[N].applyMatrix4(Y.makeRotationAxis(H,q))}K[N].crossVectors(W[N],Z[N])}if(Q===!0){let N=Math.acos(l0(Z[0].dot(Z[J]),-1,1));if(N/=J,W[0].dot(H.crossVectors(Z[0],Z[J]))>0)N=-N;for(let q=1;q<=J;q++)Z[q].applyMatrix4(Y.makeRotationAxis(W[q],N*q)),K[q].crossVectors(W[q],Z[q])}return{tangents:W,normals:Z,binormals:K}}clone(){return new this.constructor().copy(this)}copy(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let J={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return J.arcLengthDivisions=this.arcLengthDivisions,J.type=this.type,J}fromJSON(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}}class A7 extends sJ{constructor(J=0,Q=0,$=1,W=1,Z=0,K=Math.PI*2,H=!1,Y=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=J,this.aY=Q,this.xRadius=$,this.yRadius=W,this.aStartAngle=Z,this.aEndAngle=K,this.aClockwise=H,this.aRotation=Y}getPoint(J,Q=new F0){let $=Q,W=Math.PI*2,Z=this.aEndAngle-this.aStartAngle,K=Math.abs(Z)<Number.EPSILON;while(Z<0)Z+=W;while(Z>W)Z-=W;if(Z<Number.EPSILON)if(K)Z=0;else Z=W;if(this.aClockwise===!0&&!K)if(Z===W)Z=-W;else Z=Z-W;let H=this.aStartAngle+J*Z,Y=this.aX+this.xRadius*Math.cos(H),X=this.aY+this.yRadius*Math.sin(H);if(this.aRotation!==0){let U=Math.cos(this.aRotation),G=Math.sin(this.aRotation),E=Y-this.aX,N=X-this.aY;Y=E*U-N*G+this.aX,X=E*G+N*U+this.aY}return $.set(Y,X)}copy(J){return super.copy(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}toJSON(){let J=super.toJSON();return J.aX=this.aX,J.aY=this.aY,J.xRadius=this.xRadius,J.yRadius=this.yRadius,J.aStartAngle=this.aStartAngle,J.aEndAngle=this.aEndAngle,J.aClockwise=this.aClockwise,J.aRotation=this.aRotation,J}fromJSON(J){return super.fromJSON(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}}class h$ extends A7{constructor(J,Q,$,W,Z,K){super(J,Q,$,$,W,Z,K);this.isArcCurve=!0,this.type="ArcCurve"}}function x$(){let J=0,Q=0,$=0,W=0;function Z(K,H,Y,X){J=K,Q=Y,$=-3*K+3*H-2*Y-X,W=2*K-2*H+Y+X}return{initCatmullRom:function(K,H,Y,X,U){Z(H,Y,U*(Y-K),U*(X-H))},initNonuniformCatmullRom:function(K,H,Y,X,U,G,E){let N=(H-K)/U-(Y-K)/(U+G)+(Y-H)/G,q=(Y-H)/G-(X-H)/(G+E)+(X-Y)/E;N*=G,q*=G,Z(H,Y,N,q)},calc:function(K){let H=K*K,Y=H*K;return J+Q*K+$*H+W*Y}}}var aW=new y,rW=new y,AQ=new x$,_Q=new x$,PQ=new x$;class g$ extends sJ{constructor(J=[],Q=!1,$="centripetal",W=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=J,this.closed=Q,this.curveType=$,this.tension=W}getPoint(J,Q=new y){let $=Q,W=this.points,Z=W.length,K=(Z-(this.closed?0:1))*J,H=Math.floor(K),Y=K-H;if(this.closed)H+=H>0?0:(Math.floor(Math.abs(H)/Z)+1)*Z;else if(Y===0&&H===Z-1)H=Z-2,Y=1;let X,U;if(this.closed||H>0)X=W[(H-1)%Z];else rW.subVectors(W[0],W[1]).add(W[0]),X=rW;let G=W[H%Z],E=W[(H+1)%Z];if(this.closed||H+2<Z)U=W[(H+2)%Z];else aW.subVectors(W[Z-1],W[Z-2]).add(W[Z-1]),U=aW;if(this.curveType==="centripetal"||this.curveType==="chordal"){let N=this.curveType==="chordal"?0.5:0.25,q=Math.pow(X.distanceToSquared(G),N),R=Math.pow(G.distanceToSquared(E),N),B=Math.pow(E.distanceToSquared(U),N);if(R<0.0001)R=1;if(q<0.0001)q=R;if(B<0.0001)B=R;AQ.initNonuniformCatmullRom(X.x,G.x,E.x,U.x,q,R,B),_Q.initNonuniformCatmullRom(X.y,G.y,E.y,U.y,q,R,B),PQ.initNonuniformCatmullRom(X.z,G.z,E.z,U.z,q,R,B)}else if(this.curveType==="catmullrom")AQ.initCatmullRom(X.x,G.x,E.x,U.x,this.tension),_Q.initCatmullRom(X.y,G.y,E.y,U.y,this.tension),PQ.initCatmullRom(X.z,G.z,E.z,U.z,this.tension);return $.set(AQ.calc(Y),_Q.calc(Y),PQ.calc(Y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(W.clone())}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let W=this.points[Q];J.points.push(W.toArray())}return J.closed=this.closed,J.curveType=this.curveType,J.tension=this.tension,J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(new y().fromArray(W))}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}}function tW(J,Q,$,W,Z){let K=(W-Q)*0.5,H=(Z-$)*0.5,Y=J*J,X=J*Y;return(2*$-2*W+K+H)*X+(-3*$+3*W-2*K-H)*Y+K*J+$}function eH(J,Q){let $=1-J;return $*$*Q}function JY(J,Q){return 2*(1-J)*J*Q}function QY(J,Q){return J*J*Q}function H7(J,Q,$,W){return eH(J,Q)+JY(J,$)+QY(J,W)}function $Y(J,Q){let $=1-J;return $*$*$*Q}function WY(J,Q){let $=1-J;return 3*$*$*J*Q}function ZY(J,Q){return 3*(1-J)*J*J*Q}function KY(J,Q){return J*J*J*Q}function Y7(J,Q,$,W,Z){return $Y(J,Q)+WY(J,$)+ZY(J,W)+KY(J,Z)}class h6 extends sJ{constructor(J=new F0,Q=new F0,$=new F0,W=new F0){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=J,this.v1=Q,this.v2=$,this.v3=W}getPoint(J,Q=new F0){let $=Q,W=this.v0,Z=this.v1,K=this.v2,H=this.v3;return $.set(Y7(J,W.x,Z.x,K.x,H.x),Y7(J,W.y,Z.y,K.y,H.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class p$ extends sJ{constructor(J=new y,Q=new y,$=new y,W=new y){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=J,this.v1=Q,this.v2=$,this.v3=W}getPoint(J,Q=new y){let $=Q,W=this.v0,Z=this.v1,K=this.v2,H=this.v3;return $.set(Y7(J,W.x,Z.x,K.x,H.x),Y7(J,W.y,Z.y,K.y,H.y),Y7(J,W.z,Z.z,K.z,H.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class x6 extends sJ{constructor(J=new F0,Q=new F0){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=J,this.v2=Q}getPoint(J,Q=new F0){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new F0){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class m$ extends sJ{constructor(J=new y,Q=new y){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=J,this.v2=Q}getPoint(J,Q=new y){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new y){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class g6 extends sJ{constructor(J=new F0,Q=new F0,$=new F0){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new F0){let $=Q,W=this.v0,Z=this.v1,K=this.v2;return $.set(H7(J,W.x,Z.x,K.x),H7(J,W.y,Z.y,K.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class l$ extends sJ{constructor(J=new y,Q=new y,$=new y){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new y){let $=Q,W=this.v0,Z=this.v1,K=this.v2;return $.set(H7(J,W.x,Z.x,K.x),H7(J,W.y,Z.y,K.y),H7(J,W.z,Z.z,K.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class p6 extends sJ{constructor(J=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=J}getPoint(J,Q=new F0){let $=Q,W=this.points,Z=(W.length-1)*J,K=Math.floor(Z),H=Z-K,Y=W[K===0?K:K-1],X=W[K],U=W[K>W.length-2?W.length-1:K+1],G=W[K>W.length-3?W.length-1:K+2];return $.set(tW(H,Y.x,X.x,U.x,G.x),tW(H,Y.y,X.y,U.y,G.y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(W.clone())}return this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let W=this.points[Q];J.points.push(W.toArray())}return J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(new F0().fromArray(W))}return this}}var eW=Object.freeze({__proto__:null,ArcCurve:h$,CatmullRomCurve3:g$,CubicBezierCurve:h6,CubicBezierCurve3:p$,EllipseCurve:A7,LineCurve:x6,LineCurve3:m$,QuadraticBezierCurve:g6,QuadraticBezierCurve3:l$,SplineCurve:p6});class d$ extends sJ{constructor(){super();this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(J){this.curves.push(J)}closePath(){let J=this.curves[0].getPoint(0),Q=this.curves[this.curves.length-1].getPoint(1);if(!J.equals(Q)){let $=J.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new eW[$](Q,J))}return this}getPoint(J,Q){let $=J*this.getLength(),W=this.getCurveLengths(),Z=0;while(Z<W.length){if(W[Z]>=$){let K=W[Z]-$,H=this.curves[Z],Y=H.getLength(),X=Y===0?0:1-K/Y;return H.getPointAt(X,Q)}Z++}return null}getLength(){let J=this.getCurveLengths();return J[J.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let J=[],Q=0;for(let $=0,W=this.curves.length;$<W;$++)Q+=this.curves[$].getLength(),J.push(Q);return this.cacheLengths=J,J}getSpacedPoints(J=40){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));if(this.autoClose)Q.push(Q[0]);return Q}getPoints(J=12){let Q=[],$;for(let W=0,Z=this.curves;W<Z.length;W++){let K=Z[W],H=K.isEllipseCurve?J*2:K.isLineCurve||K.isLineCurve3?1:K.isSplineCurve?J*K.points.length:J,Y=K.getPoints(H);for(let X=0;X<Y.length;X++){let U=Y[X];if($&&$.equals(U))continue;Q.push(U),$=U}}if(this.autoClose&&Q.length>1&&!Q[Q.length-1].equals(Q[0]))Q.push(Q[0]);return Q}copy(J){super.copy(J),this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let W=J.curves[Q];this.curves.push(W.clone())}return this.autoClose=J.autoClose,this.cacheLengths=null,this}toJSON(){let J=super.toJSON();J.autoClose=this.autoClose,J.curves=[];for(let Q=0,$=this.curves.length;Q<$;Q++){let W=this.curves[Q];J.curves.push(W.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.autoClose=J.autoClose,this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let W=J.curves[Q];this.curves.push(new eW[W.type]().fromJSON(W))}return this.cacheLengths=null,this}}class q6 extends d${constructor(J){super();if(this.type="Path",this.currentPoint=new F0,J)this.setFromPoints(J)}setFromPoints(J){this.moveTo(J[0].x,J[0].y);for(let Q=1,$=J.length;Q<$;Q++)this.lineTo(J[Q].x,J[Q].y);return this}moveTo(J,Q){return this.currentPoint.set(J,Q),this}lineTo(J,Q){let $=new x6(this.currentPoint.clone(),new F0(J,Q));return this.curves.push($),this.currentPoint.set(J,Q),this}quadraticCurveTo(J,Q,$,W){let Z=new g6(this.currentPoint.clone(),new F0(J,Q),new F0($,W));return this.curves.push(Z),this.currentPoint.set($,W),this}bezierCurveTo(J,Q,$,W,Z,K){let H=new h6(this.currentPoint.clone(),new F0(J,Q),new F0($,W),new F0(Z,K));return this.curves.push(H),this.currentPoint.set(Z,K),this}splineThru(J){let Q=[this.currentPoint.clone()].concat(J),$=new p6(Q);return this.curves.push($),this.currentPoint.copy(J[J.length-1]),this}arc(J,Q,$,W,Z,K){let H=this.currentPoint.x,Y=this.currentPoint.y;return this.absarc(J+H,Q+Y,$,W,Z,K),this}absarc(J,Q,$,W,Z,K){return this.absellipse(J,Q,$,$,W,Z,K),this}ellipse(J,Q,$,W,Z,K,H,Y){let X=this.currentPoint.x,U=this.currentPoint.y;return this.absellipse(J+X,Q+U,$,W,Z,K,H,Y),this}absellipse(J,Q,$,W,Z,K,H,Y){let X=new A7(J,Q,$,W,Z,K,H,Y);if(this.curves.length>0){let G=X.getPoint(0);if(!G.equals(this.currentPoint))this.lineTo(G.x,G.y)}this.curves.push(X);let U=X.getPoint(1);return this.currentPoint.copy(U),this}copy(J){return super.copy(J),this.currentPoint.copy(J.currentPoint),this}toJSON(){let J=super.toJSON();return J.currentPoint=this.currentPoint.toArray(),J}fromJSON(J){return super.fromJSON(J),this.currentPoint.fromArray(J.currentPoint),this}}class _7 extends q6{constructor(J){super(J);this.uuid=h9(),this.type="Shape",this.holes=[]}getPointsHoles(J){let Q=[];for(let $=0,W=this.holes.length;$<W;$++)Q[$]=this.holes[$].getPoints(J);return Q}extractPoints(J){return{shape:this.getPoints(J),holes:this.getPointsHoles(J)}}copy(J){super.copy(J),this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let W=J.holes[Q];this.holes.push(W.clone())}return this}toJSON(){let J=super.toJSON();J.uuid=this.uuid,J.holes=[];for(let Q=0,$=this.holes.length;Q<$;Q++){let W=this.holes[Q];J.holes.push(W.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.uuid=J.uuid,this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let W=J.holes[Q];this.holes.push(new q6().fromJSON(W))}return this}}function HY(J,Q,$=2){let W=Q&&Q.length,Z=W?Q[0]*$:J.length,K=FK(J,0,Z,$,!0),H=[];if(!K||K.next===K.prev)return H;let Y,X,U;if(W)K=GY(J,Q,K,$);if(J.length>80*$){Y=J[0],X=J[1];let G=Y,E=X;for(let N=$;N<Z;N+=$){let q=J[N],R=J[N+1];if(q<Y)Y=q;if(R<X)X=R;if(q>G)G=q;if(R>E)E=R}U=Math.max(G-Y,E-X),U=U!==0?32767/U:0}return G7(K,H,$,Y,X,U,0),H}function FK(J,Q,$,W,Z){let K;if(Z===BY(J,Q,$,W)>0)for(let H=Q;H<$;H+=W)K=JZ(H/W|0,J[H],J[H+1],K);else for(let H=$-W;H>=Q;H-=W)K=JZ(H/W|0,J[H],J[H+1],K);if(K&&f8(K,K.next))q7(K),K=K.next;return K}function e9(J,Q){if(!J)return J;if(!Q)Q=J;let $=J,W;do if(W=!1,!$.steiner&&(f8($,$.next)||UJ($.prev,$,$.next)===0)){if(q7($),$=Q=$.prev,$===$.next)break;W=!0}else $=$.next;while(W||$!==Q);return Q}function G7(J,Q,$,W,Z,K,H){if(!J)return;if(!H&&K)OY(J,W,Z,K);let Y=J;while(J.prev!==J.next){let{prev:X,next:U}=J;if(K?XY(J,W,Z,K):YY(J)){Q.push(X.i,J.i,U.i),q7(J),J=U.next,Y=U.next;continue}if(J=U,J===Y){if(!H)G7(e9(J),Q,$,W,Z,K,1);else if(H===1)J=UY(e9(J),Q),G7(J,Q,$,W,Z,K,2);else if(H===2)NY(J,Q,$,W,Z,K);break}}}function YY(J){let Q=J.prev,$=J,W=J.next;if(UJ(Q,$,W)>=0)return!1;let Z=Q.x,K=$.x,H=W.x,Y=Q.y,X=$.y,U=W.y,G=Math.min(Z,K,H),E=Math.min(Y,X,U),N=Math.max(Z,K,H),q=Math.max(Y,X,U),R=W.next;while(R!==Q){if(R.x>=G&&R.x<=N&&R.y>=E&&R.y<=q&&K7(Z,Y,K,X,H,U,R.x,R.y)&&UJ(R.prev,R,R.next)>=0)return!1;R=R.next}return!0}function XY(J,Q,$,W){let Z=J.prev,K=J,H=J.next;if(UJ(Z,K,H)>=0)return!1;let Y=Z.x,X=K.x,U=H.x,G=Z.y,E=K.y,N=H.y,q=Math.min(Y,X,U),R=Math.min(G,E,N),B=Math.max(Y,X,U),D=Math.max(G,E,N),F=TQ(q,R,Q,$,W),z=TQ(B,D,Q,$,W),I=J.prevZ,V=J.nextZ;while(I&&I.z>=F&&V&&V.z<=z){if(I.x>=q&&I.x<=B&&I.y>=R&&I.y<=D&&I!==Z&&I!==H&&K7(Y,G,X,E,U,N,I.x,I.y)&&UJ(I.prev,I,I.next)>=0)return!1;if(I=I.prevZ,V.x>=q&&V.x<=B&&V.y>=R&&V.y<=D&&V!==Z&&V!==H&&K7(Y,G,X,E,U,N,V.x,V.y)&&UJ(V.prev,V,V.next)>=0)return!1;V=V.nextZ}while(I&&I.z>=F){if(I.x>=q&&I.x<=B&&I.y>=R&&I.y<=D&&I!==Z&&I!==H&&K7(Y,G,X,E,U,N,I.x,I.y)&&UJ(I.prev,I,I.next)>=0)return!1;I=I.prevZ}while(V&&V.z<=z){if(V.x>=q&&V.x<=B&&V.y>=R&&V.y<=D&&V!==Z&&V!==H&&K7(Y,G,X,E,U,N,V.x,V.y)&&UJ(V.prev,V,V.next)>=0)return!1;V=V.nextZ}return!0}function UY(J,Q){let $=J;do{let W=$.prev,Z=$.next.next;if(!f8(W,Z)&&OK(W,$,$.next,Z)&&E7(W,Z)&&E7(Z,W))Q.push(W.i,$.i,Z.i),q7($),q7($.next),$=J=Z;$=$.next}while($!==J);return e9($)}function NY(J,Q,$,W,Z,K){let H=J;do{let Y=H.next.next;while(Y!==H.prev){if(H.i!==Y.i&&LY(H,Y)){let X=RK(H,Y);H=e9(H,H.next),X=e9(X,X.next),G7(H,Q,$,W,Z,K,0),G7(X,Q,$,W,Z,K,0);return}Y=Y.next}H=H.next}while(H!==J)}function GY(J,Q,$,W){let Z=[];for(let K=0,H=Q.length;K<H;K++){let Y=Q[K]*W,X=K<H-1?Q[K+1]*W:J.length,U=FK(J,Y,X,W,!1);if(U===U.next)U.steiner=!0;Z.push(MY(U))}Z.sort(EY);for(let K=0;K<Z.length;K++)$=qY(Z[K],$);return $}function EY(J,Q){let $=J.x-Q.x;if($===0){if($=J.y-Q.y,$===0){let W=(J.next.y-J.y)/(J.next.x-J.x),Z=(Q.next.y-Q.y)/(Q.next.x-Q.x);$=W-Z}}return $}function qY(J,Q){let $=FY(J,Q);if(!$)return Q;let W=RK($,J);return e9(W,W.next),e9($,$.next)}function FY(J,Q){let $=Q,W=J.x,Z=J.y,K=-1/0,H;if(f8(J,$))return $;do{if(f8(J,$.next))return $.next;else if(Z<=$.y&&Z>=$.next.y&&$.next.y!==$.y){let E=$.x+(Z-$.y)*($.next.x-$.x)/($.next.y-$.y);if(E<=W&&E>K){if(K=E,H=$.x<$.next.x?$:$.next,E===W)return H}}$=$.next}while($!==Q);if(!H)return null;let Y=H,X=H.x,U=H.y,G=1/0;$=H;do{if(W>=$.x&&$.x>=X&&W!==$.x&&DK(Z<U?W:K,Z,X,U,Z<U?K:W,Z,$.x,$.y)){let E=Math.abs(Z-$.y)/(W-$.x);if(E7($,J)&&(E<G||E===G&&($.x>H.x||$.x===H.x&&DY(H,$))))H=$,G=E}$=$.next}while($!==Y);return H}function DY(J,Q){return UJ(J.prev,J,Q.prev)<0&&UJ(Q.next,J,J.next)<0}function OY(J,Q,$,W){let Z=J;do{if(Z.z===0)Z.z=TQ(Z.x,Z.y,Q,$,W);Z.prevZ=Z.prev,Z.nextZ=Z.next,Z=Z.next}while(Z!==J);Z.prevZ.nextZ=null,Z.prevZ=null,RY(Z)}function RY(J){let Q,$=1;do{let W=J,Z;J=null;let K=null;Q=0;while(W){Q++;let H=W,Y=0;for(let U=0;U<$;U++)if(Y++,H=H.nextZ,!H)break;let X=$;while(Y>0||X>0&&H){if(Y!==0&&(X===0||!H||W.z<=H.z))Z=W,W=W.nextZ,Y--;else Z=H,H=H.nextZ,X--;if(K)K.nextZ=Z;else J=Z;Z.prevZ=K,K=Z}W=H}K.nextZ=null,$*=2}while(Q>1);return J}function TQ(J,Q,$,W,Z){return J=(J-$)*Z|0,Q=(Q-W)*Z|0,J=(J|J<<8)&16711935,J=(J|J<<4)&252645135,J=(J|J<<2)&858993459,J=(J|J<<1)&1431655765,Q=(Q|Q<<8)&16711935,Q=(Q|Q<<4)&252645135,Q=(Q|Q<<2)&858993459,Q=(Q|Q<<1)&1431655765,J|Q<<1}function MY(J){let Q=J,$=J;do{if(Q.x<$.x||Q.x===$.x&&Q.y<$.y)$=Q;Q=Q.next}while(Q!==J);return $}function DK(J,Q,$,W,Z,K,H,Y){return(Z-H)*(Q-Y)>=(J-H)*(K-Y)&&(J-H)*(W-Y)>=($-H)*(Q-Y)&&($-H)*(K-Y)>=(Z-H)*(W-Y)}function K7(J,Q,$,W,Z,K,H,Y){return!(J===H&&Q===Y)&&DK(J,Q,$,W,Z,K,H,Y)}function LY(J,Q){return J.next.i!==Q.i&&J.prev.i!==Q.i&&!VY(J,Q)&&(E7(J,Q)&&E7(Q,J)&&kY(J,Q)&&(UJ(J.prev,J,Q.prev)||UJ(J,Q.prev,Q))||f8(J,Q)&&UJ(J.prev,J,J.next)>0&&UJ(Q.prev,Q,Q.next)>0)}function UJ(J,Q,$){return(Q.y-J.y)*($.x-Q.x)-(Q.x-J.x)*($.y-Q.y)}function f8(J,Q){return J.x===Q.x&&J.y===Q.y}function OK(J,Q,$,W){let Z=Y6(UJ(J,Q,$)),K=Y6(UJ(J,Q,W)),H=Y6(UJ($,W,J)),Y=Y6(UJ($,W,Q));if(Z!==K&&H!==Y)return!0;if(Z===0&&H6(J,$,Q))return!0;if(K===0&&H6(J,W,Q))return!0;if(H===0&&H6($,J,W))return!0;if(Y===0&&H6($,Q,W))return!0;return!1}function H6(J,Q,$){return Q.x<=Math.max(J.x,$.x)&&Q.x>=Math.min(J.x,$.x)&&Q.y<=Math.max(J.y,$.y)&&Q.y>=Math.min(J.y,$.y)}function Y6(J){return J>0?1:J<0?-1:0}function VY(J,Q){let $=J;do{if($.i!==J.i&&$.next.i!==J.i&&$.i!==Q.i&&$.next.i!==Q.i&&OK($,$.next,J,Q))return!0;$=$.next}while($!==J);return!1}function E7(J,Q){return UJ(J.prev,J,J.next)<0?UJ(J,Q,J.next)>=0&&UJ(J,J.prev,Q)>=0:UJ(J,Q,J.prev)<0||UJ(J,J.next,Q)<0}function kY(J,Q){let $=J,W=!1,Z=(J.x+Q.x)/2,K=(J.y+Q.y)/2;do{if($.y>K!==$.next.y>K&&$.next.y!==$.y&&Z<($.next.x-$.x)*(K-$.y)/($.next.y-$.y)+$.x)W=!W;$=$.next}while($!==J);return W}function RK(J,Q){let $=wQ(J.i,J.x,J.y),W=wQ(Q.i,Q.x,Q.y),Z=J.next,K=Q.prev;return J.next=Q,Q.prev=J,$.next=Z,Z.prev=$,W.next=$,$.prev=W,K.next=W,W.prev=K,W}function JZ(J,Q,$,W){let Z=wQ(J,Q,$);if(!W)Z.prev=Z,Z.next=Z;else Z.next=W.next,Z.prev=W,W.next.prev=Z,W.next=Z;return Z}function q7(J){if(J.next.prev=J.prev,J.prev.next=J.next,J.prevZ)J.prevZ.nextZ=J.nextZ;if(J.nextZ)J.nextZ.prevZ=J.prevZ}function wQ(J,Q,$){return{i:J,x:Q,y:$,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function BY(J,Q,$,W){let Z=0;for(let K=Q,H=$-W;K<$;K+=W)Z+=(J[H]-J[K])*(J[K+1]+J[H+1]),H=K;return Z}class MK{static triangulate(J,Q,$=2){return HY(J,Q,$)}}class v8{static area(J){let Q=J.length,$=0;for(let W=Q-1,Z=0;Z<Q;W=Z++)$+=J[W].x*J[Z].y-J[Z].x*J[W].y;return $*0.5}static isClockWise(J){return v8.area(J)<0}static triangulateShape(J,Q){let $=[],W=[],Z=[];QZ(J),$Z($,J);let K=J.length;Q.forEach(QZ);for(let Y=0;Y<Q.length;Y++)W.push(K),K+=Q[Y].length,$Z($,Q[Y]);let H=MK.triangulate($,W);for(let Y=0;Y<H.length;Y+=3)Z.push(H.slice(Y,Y+3));return Z}}function QZ(J){let Q=J.length;if(Q>2&&J[Q-1].equals(J[0]))J.pop()}function $Z(J,Q){for(let $=0;$<Q.length;$++)J.push(Q[$].x),J.push(Q[$].y)}class Y8 extends OJ{constructor(J=[new F0(0,-0.5),new F0(0.5,0),new F0(0,0.5)],Q=12,$=0,W=Math.PI*2){super();this.type="LatheGeometry",this.parameters={points:J,segments:Q,phiStart:$,phiLength:W},Q=Math.floor(Q),W=l0(W,0,Math.PI*2);let Z=[],K=[],H=[],Y=[],X=[],U=1/Q,G=new y,E=new F0,N=new y,q=new y,R=new y,B=0,D=0;for(let F=0;F<=J.length-1;F++)switch(F){case 0:B=J[F+1].x-J[F].x,D=J[F+1].y-J[F].y,N.x=D*1,N.y=-B,N.z=D*0,R.copy(N),N.normalize(),Y.push(N.x,N.y,N.z);break;case J.length-1:R.normalize(),Y.push(R.x,R.y,R.z);break;default:B=J[F+1].x-J[F].x,D=J[F+1].y-J[F].y,N.x=D*1,N.y=-B,N.z=D*0,q.copy(N),N.x+=R.x,N.y+=R.y,N.z+=R.z,N.normalize(),Y.push(N.x,N.y,N.z),R.copy(q)}for(let F=0;F<=Q;F++){let z=$+F*U*W,I=Math.sin(z),V=Math.cos(z);for(let _=0;_<=J.length-1;_++){G.x=J[_].x*I,G.y=J[_].y,G.z=J[_].x*V,K.push(G.x,G.y,G.z),E.x=F/Q,E.y=_/(J.length-1),H.push(E.x,E.y);let C=Y[3*_+0]*I,O=Y[3*_+1],k=Y[3*_+0]*V;X.push(C,O,k)}}for(let F=0;F<Q;F++)for(let z=0;z<J.length-1;z++){let I=z+F*J.length,V=I,_=I+J.length,C=I+J.length+1,O=I+1;Z.push(V,_,O),Z.push(C,O,_)}this.setIndex(Z),this.setAttribute("position",new d0(K,3)),this.setAttribute("uv",new d0(H,2)),this.setAttribute("normal",new d0(X,3))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new Y8(J.points,J.segments,J.phiStart,J.phiLength)}}class X8 extends OJ{constructor(J=1,Q=1,$=1,W=1){super();this.type="PlaneGeometry",this.parameters={width:J,height:Q,widthSegments:$,heightSegments:W};let Z=J/2,K=Q/2,H=Math.floor($),Y=Math.floor(W),X=H+1,U=Y+1,G=J/H,E=Q/Y,N=[],q=[],R=[],B=[];for(let D=0;D<U;D++){let F=D*E-K;for(let z=0;z<X;z++){let I=z*G-Z;q.push(I,-F,0),R.push(0,0,1),B.push(z/H),B.push(1-D/Y)}}for(let D=0;D<Y;D++)for(let F=0;F<H;F++){let z=F+X*D,I=F+X*(D+1),V=F+1+X*(D+1),_=F+1+X*D;N.push(z,I,_),N.push(I,V,_)}this.setIndex(N),this.setAttribute("position",new d0(q,3)),this.setAttribute("normal",new d0(R,3)),this.setAttribute("uv",new d0(B,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new X8(J.width,J.height,J.widthSegments,J.heightSegments)}}class u8 extends OJ{constructor(J=new _7([new F0(0,0.5),new F0(-0.5,-0.5),new F0(0.5,-0.5)]),Q=12){super();this.type="ShapeGeometry",this.parameters={shapes:J,curveSegments:Q};let $=[],W=[],Z=[],K=[],H=0,Y=0;if(Array.isArray(J)===!1)X(J);else for(let U=0;U<J.length;U++)X(J[U]),this.addGroup(H,Y,U),H+=Y,Y=0;this.setIndex($),this.setAttribute("position",new d0(W,3)),this.setAttribute("normal",new d0(Z,3)),this.setAttribute("uv",new d0(K,2));function X(U){let G=W.length/3,E=U.extractPoints(Q),N=E.shape,q=E.holes;if(v8.isClockWise(N)===!1)N=N.reverse();for(let B=0,D=q.length;B<D;B++){let F=q[B];if(v8.isClockWise(F)===!0)q[B]=F.reverse()}let R=v8.triangulateShape(N,q);for(let B=0,D=q.length;B<D;B++){let F=q[B];N=N.concat(F)}for(let B=0,D=N.length;B<D;B++){let F=N[B];W.push(F.x,F.y,0),Z.push(0,0,1),K.push(F.x,F.y)}for(let B=0,D=R.length;B<D;B++){let F=R[B],z=F[0]+G,I=F[1]+G,V=F[2]+G;$.push(z,I,V),Y+=3}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes;return zY(Q,J)}static fromJSON(J,Q){let $=[];for(let W=0,Z=J.shapes.length;W<Z;W++){let K=Q[J.shapes[W]];$.push(K)}return new u8($,J.curveSegments)}}function zY(J,Q){if(Q.shapes=[],Array.isArray(J))for(let $=0,W=J.length;$<W;$++){let Z=J[$];Q.shapes.push(Z.uuid)}else Q.shapes.push(J.uuid);return Q}class p9 extends OJ{constructor(J=1,Q=32,$=16,W=0,Z=Math.PI*2,K=0,H=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:J,widthSegments:Q,heightSegments:$,phiStart:W,phiLength:Z,thetaStart:K,thetaLength:H},Q=Math.max(3,Math.floor(Q)),$=Math.max(2,Math.floor($));let Y=Math.min(K+H,Math.PI),X=0,U=[],G=new y,E=new y,N=[],q=[],R=[],B=[];for(let D=0;D<=$;D++){let F=[],z=D/$,I=K+z*H,V=J*Math.cos(I),_=Math.sqrt(J*J-V*V),C=0;if(D===0&&K===0)C=0.5/Q;else if(D===$&&Y===Math.PI)C=-0.5/Q;for(let O=0;O<=Q;O++){let k=O/Q,w=W+k*Z;G.x=-_*Math.cos(w),G.y=V,G.z=_*Math.sin(w),q.push(G.x,G.y,G.z),E.copy(G).normalize(),R.push(E.x,E.y,E.z),B.push(k+C,1-z),F.push(X++)}U.push(F)}for(let D=0;D<$;D++)for(let F=0;F<Q;F++){let z=U[D][F+1],I=U[D][F],V=U[D+1][F],_=U[D+1][F+1];if(D!==0||K>0)N.push(z,I,_);if(D!==$-1||Y<Math.PI)N.push(I,V,_)}this.setIndex(N),this.setAttribute("position",new d0(q,3)),this.setAttribute("normal",new d0(R,3)),this.setAttribute("uv",new d0(B,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new p9(J.radius,J.widthSegments,J.heightSegments,J.phiStart,J.phiLength,J.thetaStart,J.thetaLength)}}class P7 extends OJ{constructor(J=1,Q=0.4,$=12,W=48,Z=Math.PI*2,K=0,H=Math.PI*2){super();this.type="TorusGeometry",this.parameters={radius:J,tube:Q,radialSegments:$,tubularSegments:W,arc:Z,thetaStart:K,thetaLength:H},$=Math.floor($),W=Math.floor(W);let Y=[],X=[],U=[],G=[],E=new y,N=new y,q=new y;for(let R=0;R<=$;R++){let B=K+R/$*H;for(let D=0;D<=W;D++){let F=D/W*Z;N.x=(J+Q*Math.cos(B))*Math.cos(F),N.y=(J+Q*Math.cos(B))*Math.sin(F),N.z=Q*Math.sin(B),X.push(N.x,N.y,N.z),E.x=J*Math.cos(F),E.y=J*Math.sin(F),q.subVectors(N,E).normalize(),U.push(q.x,q.y,q.z),G.push(D/W),G.push(R/$)}}for(let R=1;R<=$;R++)for(let B=1;B<=W;B++){let D=(W+1)*R+B-1,F=(W+1)*(R-1)+B-1,z=(W+1)*(R-1)+B,I=(W+1)*R+B;Y.push(D,F,I),Y.push(F,z,I)}this.setIndex(Y),this.setAttribute("position",new d0(X,3)),this.setAttribute("normal",new d0(U,3)),this.setAttribute("uv",new d0(G,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new P7(J.radius,J.tube,J.radialSegments,J.tubularSegments,J.arc,J.thetaStart,J.thetaLength)}}function U8(J){let Q={};for(let $ in J){Q[$]={};for(let W in J[$]){let Z=J[$][W];if(WZ(Z))if(Z.isRenderTargetTexture)v0("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),Q[$][W]=null;else Q[$][W]=Z.clone();else if(Array.isArray(Z))if(WZ(Z[0])){let K=[];for(let H=0,Y=Z.length;H<Y;H++)K[H]=Z[H].clone();Q[$][W]=K}else Q[$][W]=Z.slice();else Q[$][W]=Z}}return Q}function yJ(J){let Q={};for(let $=0;$<J.length;$++){let W=U8(J[$]);for(let Z in W)Q[Z]=W[Z]}return Q}function WZ(J){return J&&(J.isColor||J.isMatrix3||J.isMatrix4||J.isVector2||J.isVector3||J.isVector4||J.isTexture||J.isQuaternion)}function IY(J){let Q=[];for(let $=0;$<J.length;$++)Q.push(J[$].clone());return Q}function u$(J){let Q=J.getRenderTarget();if(Q===null)return J.outputColorSpace;if(Q.isXRRenderTarget===!0)return Q.texture.colorSpace;return s0.workingColorSpace}var LK={clone:U8,merge:yJ},AY=`void main() {
\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_Y=`void main() {
\tgl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class A9 extends I9{constructor(J){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=AY,this.fragmentShader=_Y,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,J!==void 0)this.setValues(J)}copy(J){return super.copy(J),this.fragmentShader=J.fragmentShader,this.vertexShader=J.vertexShader,this.uniforms=U8(J.uniforms),this.uniformsGroups=IY(J.uniformsGroups),this.defines=Object.assign({},J.defines),this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.fog=J.fog,this.lights=J.lights,this.clipping=J.clipping,this.extensions=Object.assign({},J.extensions),this.glslVersion=J.glslVersion,this.defaultAttributeValues=Object.assign({},J.defaultAttributeValues),this.index0AttributeName=J.index0AttributeName,this.uniformsNeedUpdate=J.uniformsNeedUpdate,this}toJSON(J){let Q=super.toJSON(J);Q.glslVersion=this.glslVersion,Q.uniforms={};for(let W in this.uniforms){let K=this.uniforms[W].value;if(K&&K.isTexture)Q.uniforms[W]={type:"t",value:K.toJSON(J).uuid};else if(K&&K.isColor)Q.uniforms[W]={type:"c",value:K.getHex()};else if(K&&K.isVector2)Q.uniforms[W]={type:"v2",value:K.toArray()};else if(K&&K.isVector3)Q.uniforms[W]={type:"v3",value:K.toArray()};else if(K&&K.isVector4)Q.uniforms[W]={type:"v4",value:K.toArray()};else if(K&&K.isMatrix3)Q.uniforms[W]={type:"m3",value:K.toArray()};else if(K&&K.isMatrix4)Q.uniforms[W]={type:"m4",value:K.toArray()};else Q.uniforms[W]={value:K}}if(Object.keys(this.defines).length>0)Q.defines=this.defines;Q.vertexShader=this.vertexShader,Q.fragmentShader=this.fragmentShader,Q.lights=this.lights,Q.clipping=this.clipping;let $={};for(let W in this.extensions)if(this.extensions[W]===!0)$[W]=!0;if(Object.keys($).length>0)Q.extensions=$;return Q}fromJSON(J,Q){if(super.fromJSON(J,Q),J.uniforms!==void 0)for(let $ in J.uniforms){let W=J.uniforms[$];switch(this.uniforms[$]={},W.type){case"t":this.uniforms[$].value=Q[W.value]||null;break;case"c":this.uniforms[$].value=new b0().setHex(W.value);break;case"v2":this.uniforms[$].value=new F0().fromArray(W.value);break;case"v3":this.uniforms[$].value=new y().fromArray(W.value);break;case"v4":this.uniforms[$].value=new NJ().fromArray(W.value);break;case"m3":this.uniforms[$].value=new h0().fromArray(W.value);break;case"m4":this.uniforms[$].value=new r0().fromArray(W.value);break;default:this.uniforms[$].value=W.value}}if(J.defines!==void 0)this.defines=J.defines;if(J.vertexShader!==void 0)this.vertexShader=J.vertexShader;if(J.fragmentShader!==void 0)this.fragmentShader=J.fragmentShader;if(J.glslVersion!==void 0)this.glslVersion=J.glslVersion;if(J.extensions!==void 0)for(let $ in J.extensions)this.extensions[$]=J.extensions[$];if(J.lights!==void 0)this.lights=J.lights;if(J.clipping!==void 0)this.clipping=J.clipping;return this}}class c$ extends A9{constructor(J){super(J);this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class m9 extends I9{constructor(J){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new b0(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new b0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new F0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new lJ,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.defines={STANDARD:""},this.color.copy(J.color),this.roughness=J.roughness,this.metalness=J.metalness,this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.roughnessMap=J.roughnessMap,this.metalnessMap=J.metalnessMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.envMapIntensity=J.envMapIntensity,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class m6 extends m9{constructor(J){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new F0(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return l0(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(Q){this.ior=(1+0.4*Q)/(1-0.4*Q)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new b0(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new b0(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new b0(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(J)}get anisotropy(){return this._anisotropy}set anisotropy(J){if(this._anisotropy>0!==J>0)this.version++;this._anisotropy=J}get clearcoat(){return this._clearcoat}set clearcoat(J){if(this._clearcoat>0!==J>0)this.version++;this._clearcoat=J}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(J){if(this._diffuseRoughness>0!==J>0)this.version++;this._diffuseRoughness=J}get iridescence(){return this._iridescence}set iridescence(J){if(this._iridescence>0!==J>0)this.version++;this._iridescence=J}get dispersion(){return this._dispersion}set dispersion(J){if(this._dispersion>0!==J>0)this.version++;this._dispersion=J}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(J){if(this._retroreflectivity>0!==J>0)this.version++;this._retroreflectivity=J}get sheen(){return this._sheen}set sheen(J){if(this._sheen>0!==J>0)this.version++;this._sheen=J}get transmission(){return this._transmission}set transmission(J){if(this._transmission>0!==J>0)this.version++;this._transmission=J}get iridescenceThicknessRange(){return r9('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(J){r9('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=J[0],this.iridescenceThicknessMaximum=J[1]}copy(J){return super.copy(J),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=J.anisotropy,this.anisotropyRotation=J.anisotropyRotation,this.anisotropyMap=J.anisotropyMap,this.clearcoat=J.clearcoat,this.clearcoatMap=J.clearcoatMap,this.clearcoatRoughness=J.clearcoatRoughness,this.clearcoatRoughnessMap=J.clearcoatRoughnessMap,this.clearcoatNormalMap=J.clearcoatNormalMap,this.clearcoatNormalScale.copy(J.clearcoatNormalScale),this.diffuseRoughness=J.diffuseRoughness,this.diffuseRoughnessMap=J.diffuseRoughnessMap,this.dispersion=J.dispersion,this.ior=J.ior,this.iridescence=J.iridescence,this.iridescenceMap=J.iridescenceMap,this.iridescenceIOR=J.iridescenceIOR,this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum,this.iridescenceThicknessMap=J.iridescenceThicknessMap,this.retroreflectivity=J.retroreflectivity,this.sheen=J.sheen,this.sheenColor.copy(J.sheenColor),this.sheenColorMap=J.sheenColorMap,this.sheenRoughness=J.sheenRoughness,this.sheenRoughnessMap=J.sheenRoughnessMap,this.transmission=J.transmission,this.transmissionMap=J.transmissionMap,this.thickness=J.thickness,this.thicknessMap=J.thicknessMap,this.attenuationDistance=J.attenuationDistance,this.attenuationColor.copy(J.attenuationColor),this.specularIntensity=J.specularIntensity,this.specularIntensityMap=J.specularIntensityMap,this.specularColor.copy(J.specularColor),this.specularColorMap=J.specularColorMap,this}}class l6 extends I9{constructor(J){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new b0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new b0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new F0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new lJ,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.envMapIntensity=J.envMapIntensity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class n$ extends I9{constructor(J){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(J)}copy(J){return super.copy(J),this.depthPacking=J.depthPacking,this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this}}class s$ extends I9{constructor(J){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(J)}copy(J){return super.copy(J),this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this}}function T8(J,Q){if(!J||J.constructor===Q)return J;if(typeof Q.BYTES_PER_ELEMENT==="number")return new Q(J);return Array.prototype.slice.call(J)}function X6(J){return J!==void 0&&J.inTangents!==void 0&&J.outTangents!==void 0}class N8{constructor(J,Q,$,W){this.parameterPositions=J,this._cachedIndex=0,this.resultBuffer=W!==void 0?W:new Q.constructor($),this.sampleValues=Q,this.valueSize=$,this.settings=null,this.DefaultSettings_={}}evaluate(J){let Q=this.parameterPositions,$=this._cachedIndex,W=Q[$],Z=Q[$-1];$:{J:{let K;Q:{W:if(!(J<W)){for(let H=$+2;;){if(W===void 0){if(J<Z)break W;return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}if($===H)break;if(Z=W,W=Q[++$],J<W)break J}K=Q.length;break Q}if(!(J>=Z)){let H=Q[1];if(J<H)$=2,Z=H;for(let Y=$-2;;){if(Z===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if($===Y)break;if(W=Z,Z=Q[--$-1],J>=Z)break J}K=$,$=0;break Q}break $}while($<K){let H=$+K>>>1;if(J<Q[H])K=H;else $=H+1}if(W=Q[$],Z=Q[$-1],Z===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(W===void 0)return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}this._cachedIndex=$,this.intervalChanged_($,Z,W)}return this.interpolate_($,Z,J,W)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(J){let Q=this.resultBuffer,$=this.sampleValues,W=this.valueSize,Z=J*W;for(let K=0;K!==W;++K)Q[K]=$[Z+K];return Q}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}}class i$ extends N8{constructor(J,Q,$,W){super(J,Q,$,W);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(J,Q,$){let W=this.parameterPositions,Z=J-2,K=J+1,H=W[Z],Y=W[K];if(H===void 0)switch(this.getSettings_().endingStart){case 2401:Z=J,H=2*Q-$;break;case 2402:Z=W.length-2,H=Q+W[Z]-W[Z+1];break;default:Z=J,H=$}if(Y===void 0)switch(this.getSettings_().endingEnd){case 2401:K=J,Y=2*$-Q;break;case 2402:K=1,Y=$+W[1]-W[0];break;default:K=J-1,Y=Q}let X=($-Q)*0.5,U=this.valueSize;this._weightPrev=X/(Q-H),this._weightNext=X/(Y-$),this._offsetPrev=Z*U,this._offsetNext=K*U}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=this._offsetPrev,G=this._offsetNext,E=this._weightPrev,N=this._weightNext,q=($-Q)/(W-Q),R=q*q,B=R*q,D=-E*B+2*E*R-E*q,F=(1+E)*B+(-1.5-2*E)*R+(-0.5+E)*q+1,z=(-1-N)*B+(1.5+N)*R+0.5*q,I=N*B-N*R;for(let V=0;V!==H;++V)Z[V]=D*K[U+V]+F*K[X+V]+z*K[Y+V]+I*K[G+V];return Z}}class o$ extends N8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=($-Q)/(W-Q),G=1-U;for(let E=0;E!==H;++E)Z[E]=K[X+E]*G+K[Y+E]*U;return Z}}class a$ extends N8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J){return this.copySampleValue_(J-1)}}class r$ extends N8{interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=this.inTangents,G=this.outTangents;if(!U||!G){let q=($-Q)/(W-Q),R=1-q;for(let B=0;B!==H;++B)Z[B]=K[X+B]*R+K[Y+B]*q;return Z}let E=H*2,N=J-1;for(let q=0;q!==H;++q){let R=K[X+q],B=K[Y+q],D=N*E+q*2,F=G[D],z=G[D+1],I=J*E+q*2,V=U[I],_=U[I+1],C=CY($,Q,F,V,W);Z[q]=VK(C,R,z,_,B)}return Z}}function VK(J,Q,$,W,Z){let K=1-J;return K*K*K*Q+3*K*K*J*$+3*K*J*J*W+J*J*J*Z}function PY(J,Q,$,W,Z){let K=1-J;return 3*K*K*($-Q)+6*K*J*(W-$)+3*J*J*(Z-W)}function CY(J,Q,$,W,Z){let K=(J-Q)/(Z-Q);for(let H=0;H<8;H++){let Y=VK(K,Q,$,W,Z)-J;if(Math.abs(Y)<0.0000000001)break;let X=PY(K,Q,$,W,Z);if(Math.abs(X)<0.0000000001)break;K=Math.max(0,Math.min(1,K-Y/X))}return K}class iJ{constructor(J,Q,$,W){if(J===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(Q===void 0||Q.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+J);this.name=J,this.times=T8(Q,this.TimeBufferType),this.values=T8($,this.ValueBufferType),this.setInterpolation(W||this.DefaultInterpolation)}static toJSON(J){let Q=J.constructor,$;if(Q.toJSON!==this.toJSON)$=Q.toJSON(J);else{$={name:J.name,times:T8(J.times,Array),values:T8(J.values,Array)};let W=J.getInterpolation();if(W!==J.DefaultInterpolation)$.interpolation=W;if(X6(J.settings))$.settings={inTangents:T8(J.settings.inTangents,Array),outTangents:T8(J.settings.outTangents,Array)}}return $.type=J.ValueTypeName,$}InterpolantFactoryMethodDiscrete(J){return new a$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodLinear(J){return new o$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodSmooth(J){return new i$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodBezier(J){let Q=new r$(this.times,this.values,this.getValueSize(),J);if(this.settings)Q.inTangents=this.settings.inTangents,Q.outTangents=this.settings.outTangents;return Q}setInterpolation(J){let Q;switch(J){case 2300:Q=this.InterpolantFactoryMethodDiscrete;break;case 2301:Q=this.InterpolantFactoryMethodLinear;break;case 2302:Q=this.InterpolantFactoryMethodSmooth;break;case 2303:Q=this.InterpolantFactoryMethodBezier;break}if(Q===void 0){let $="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(J!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error($);return v0("KeyframeTrack:",$),this}return this.createInterpolant=Q,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302;case this.InterpolantFactoryMethodBezier:return 2303}}getValueSize(){return this.values.length/this.times.length}shift(J){if(J!==0){let Q=this.times;for(let $=0,W=Q.length;$!==W;++$)Q[$]+=J;if(X6(this.settings))ZZ(this.settings.inTangents,J),ZZ(this.settings.outTangents,J)}return this}scale(J){if(J!==1){let Q=this.times;for(let $=0,W=Q.length;$!==W;++$)Q[$]*=J;if(X6(this.settings))KZ(this.settings.inTangents,J),KZ(this.settings.outTangents,J)}return this}trim(J,Q){let $=this.times,W=$.length,Z=0,K=W-1;while(Z!==W&&$[Z]<J)++Z;while(K!==-1&&$[K]>Q)--K;if(++K,Z!==0||K!==W){if(Z>=K)K=Math.max(K,1),Z=K-1;let H=this.getValueSize();this.times=$.slice(Z,K),this.values=this.values.slice(Z*H,K*H)}return this}validate(){let J=!0,Q=this.getValueSize();if(Q-Math.floor(Q)!==0)f0("KeyframeTrack: Invalid value size in track.",this),J=!1;let $=this.times,W=this.values,Z=$.length;if(Z===0)f0("KeyframeTrack: Track is empty.",this),J=!1;let K=null;for(let H=0;H!==Z;H++){let Y=$[H];if(typeof Y==="number"&&isNaN(Y)){f0("KeyframeTrack: Time is not a valid number.",this,H,Y),J=!1;break}if(K!==null&&K>Y){f0("KeyframeTrack: Out of order keys.",this,H,Y,K),J=!1;break}K=Y}if(W!==void 0){if(jH(W))for(let H=0,Y=W.length;H!==Y;++H){let X=W[H];if(isNaN(X)){f0("KeyframeTrack: Value is not a valid number.",this,H,X),J=!1;break}}}return J}optimize(){let J=this.times.slice(),Q=this.values.slice(),$=this.getValueSize(),W=this.getInterpolation()===2302,Z=J.length-1,K=1;for(let H=1;H<Z;++H){let Y=!1,X=J[H],U=J[H+1];if(X!==U&&(H!==1||X!==J[0]))if(!W){let G=H*$,E=G-$,N=G+$;for(let q=0;q!==$;++q){let R=Q[G+q];if(R!==Q[E+q]||R!==Q[N+q]){Y=!0;break}}}else Y=!0;if(Y){if(H!==K){J[K]=J[H];let G=H*$,E=K*$;for(let N=0;N!==$;++N)Q[E+N]=Q[G+N]}++K}}if(Z>0){J[K]=J[Z];for(let H=Z*$,Y=K*$,X=0;X!==$;++X)Q[Y+X]=Q[H+X];++K}if(K!==J.length)this.times=J.slice(0,K),this.values=Q.slice(0,K*$);else this.times=J,this.values=Q;return this}clone(){let J=this.times.slice(),Q=this.values.slice(),W=new this.constructor(this.name,J,Q);if(W.createInterpolant=this.createInterpolant,X6(this.settings))W.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()};return W}}function ZZ(J,Q){for(let $=0,W=J.length;$!==W;$+=2)J[$]+=Q}function KZ(J,Q){for(let $=0,W=J.length;$!==W;$+=2)J[$]*=Q}iJ.prototype.ValueTypeName="";iJ.prototype.TimeBufferType=Float32Array;iJ.prototype.ValueBufferType=Float32Array;iJ.prototype.DefaultInterpolation=2301;class G8 extends iJ{constructor(J,Q,$){super(J,Q,$)}}G8.prototype.ValueTypeName="bool";G8.prototype.ValueBufferType=Array;G8.prototype.DefaultInterpolation=2300;G8.prototype.InterpolantFactoryMethodLinear=void 0;G8.prototype.InterpolantFactoryMethodSmooth=void 0;class t$ extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}}t$.prototype.ValueTypeName="color";class e$ extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}}e$.prototype.ValueTypeName="number";class JW extends N8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=($-Q)/(W-Q),X=J*H;for(let U=X+H;X!==U;X+=4)W9.slerpFlat(Z,0,K,X-H,K,X,Y);return Z}}class d6 extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}InterpolantFactoryMethodLinear(J){return new JW(this.times,this.values,this.getValueSize(),J)}}d6.prototype.ValueTypeName="quaternion";d6.prototype.InterpolantFactoryMethodSmooth=void 0;class E8 extends iJ{constructor(J,Q,$){super(J,Q,$)}}E8.prototype.ValueTypeName="string";E8.prototype.ValueBufferType=Array;E8.prototype.DefaultInterpolation=2300;E8.prototype.InterpolantFactoryMethodLinear=void 0;E8.prototype.InterpolantFactoryMethodSmooth=void 0;class QW extends iJ{constructor(J,Q,$,W){super(J,Q,$,W)}}QW.prototype.ValueTypeName="vector";class $W{constructor(J,Q,$){let W=this,Z=!1,K=0,H=0,Y=void 0,X=[];this.onStart=void 0,this.onLoad=J,this.onProgress=Q,this.onError=$,this._abortController=null,this.itemStart=function(U){if(H++,Z===!1){if(W.onStart!==void 0)W.onStart(U,K,H)}Z=!0},this.itemEnd=function(U){if(K++,W.onProgress!==void 0)W.onProgress(U,K,H);if(K===H){if(Z=!1,W.onLoad!==void 0)W.onLoad()}},this.itemError=function(U){if(W.onError!==void 0)W.onError(U)},this.resolveURL=function(U){if(U=U.normalize("NFC"),Y)return Y(U);return U},this.setURLModifier=function(U){return Y=U,this},this.addHandler=function(U,G){return X.push(U,G),this},this.removeHandler=function(U){let G=X.indexOf(U);if(G!==-1)X.splice(G,2);return this},this.getHandler=function(U){for(let G=0,E=X.length;G<E;G+=2){let N=X[G],q=X[G+1];if(N.global)N.lastIndex=0;if(N.test(U))return q}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){if(!this._abortController)this._abortController=new AbortController;return this._abortController}}var kK=new $W;class WW{constructor(J){if(this.manager=J!==void 0?J:kK,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(J,Q){let $=this;return new Promise(function(W,Z){$.load(J,W,Q,Z)})}parse(){}setCrossOrigin(J){return this.crossOrigin=J,this}setWithCredentials(J){return this.withCredentials=J,this}setPath(J){return this.path=J,this}setResourcePath(J){return this.resourcePath=J,this}setRequestHeader(J){return this.requestHeader=J,this}setPriority(J){return this.priority=J,this}setCache(J){return this.cache=J,this}abort(){return this}}WW.DEFAULT_MATERIAL_NAME="__DEFAULT";class C7 extends qJ{static registerNode(J){this.prototype._lightNode=J}constructor(J,Q=1){super();this.isLight=!0,this.type="Light",this.color=new b0(J),this.intensity=Q}copy(J,Q){return super.copy(J,Q),this.color.copy(J.color),this.intensity=J.intensity,this}toJSON(J){let Q=super.toJSON(J);return Q.object.color=this.color.getHex(),Q.object.intensity=this.intensity,Q}}class u6 extends C7{constructor(J,Q,$){super(J,$);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qJ.DEFAULT_UP),this.updateMatrix(),this.groundColor=new b0(Q)}copy(J,Q){return super.copy(J,Q),this.groundColor.copy(J.groundColor),this}toJSON(J){let Q=super.toJSON(J);return Q.object.groundColor=this.groundColor.getHex(),Q}}var CQ=new r0,HZ=new y,YZ=new y;class c6{constructor(J){this.camera=J,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new F0(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new r0,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new t9,this._frameExtents=new F0(1,1),this._viewportCount=1,this._viewports=[new NJ(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(J){let Q=this.camera;HZ.setFromMatrixPosition(J.matrixWorld),Q.position.copy(HZ),YZ.setFromMatrixPosition(J.target.matrixWorld),Q.lookAt(YZ),Q.updateMatrixWorld(),this._updateMatrix(Q,this.matrix,this._frustum)}_updateMatrix(J,Q,$,W){CQ.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),$.setFromProjectionMatrix(CQ,J.coordinateSystem,J.reversedDepth);let Z=this._frameExtents,K=W?W.z/Z.x:1,H=W?W.w/Z.y:1,Y=W?W.x/Z.x:0,X=W?W.y/Z.y:0;if(J.coordinateSystem===2001||J.reversedDepth)Q.set(0.5*K,0,0,0.5*K+Y,0,0.5*H,0,0.5*H+X,0,0,1,0,0,0,0,1);else Q.set(0.5*K,0,0,0.5*K+Y,0,0.5*H,0,0.5*H+X,0,0,0.5,0.5,0,0,0,1);Q.multiply(CQ)}getViewport(J){return this._viewports[J]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(J){return this.camera=J.camera.clone(),this.intensity=J.intensity,this.bias=J.bias,this.radius=J.radius,this.autoUpdate=J.autoUpdate,this.needsUpdate=J.needsUpdate,this.normalBias=J.normalBias,this.blurSamples=J.blurSamples,this.mapSize.copy(J.mapSize),this.mapType=J.mapType,this.biasNode=J.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let J={};return J.intensity=this.intensity,J.bias=this.bias,J.normalBias=this.normalBias,J.radius=this.radius,J.blurSamples=this.blurSamples,J.mapSize=this.mapSize.toArray(),J.mapType=this.mapType,J.camera=this.camera.toJSON(!1).object,delete J.camera.matrix,J}}var U6=new y,N6=new W9,H9=new y;class n6 extends qJ{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new r0,this.projectionMatrix=new r0,this.projectionMatrixInverse=new r0,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(J,Q){return super.copy(J,Q),this.matrixWorldInverse.copy(J.matrixWorldInverse),this.projectionMatrix.copy(J.projectionMatrix),this.projectionMatrixInverse.copy(J.projectionMatrixInverse),this.coordinateSystem=J.coordinateSystem,this}getWorldDirection(J){return super.getWorldDirection(J).negate()}updateMatrixWorld(J){if(super.updateMatrixWorld(J),this.matrixWorld.decompose(U6,N6,H9),H9.x===1&&H9.y===1&&H9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(U6,N6,H9.set(1,1,1)).invert()}updateWorldMatrix(J,Q,$=!1){if(super.updateWorldMatrix(J,Q,$),this.matrixWorld.decompose(U6,N6,H9),H9.x===1&&H9.y===1&&H9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(U6,N6,H9.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}var j9=new y,XZ=new F0,UZ=new F0;class hJ extends n6{constructor(J=50,Q=1,$=0.1,W=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=J,this.zoom=1,this.near=$,this.far=W,this.focus=10,this.aspect=Q,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.fov=J.fov,this.zoom=J.zoom,this.near=J.near,this.far=J.far,this.focus=J.focus,this.aspect=J.aspect,this.view=J.view===null?null:Object.assign({},J.view),this.filmGauge=J.filmGauge,this.filmOffset=J.filmOffset,this}setFocalLength(J){let Q=0.5*this.getFilmHeight()/J;this.fov=G6*2*Math.atan(Q),this.updateProjectionMatrix()}getFocalLength(){let J=Math.tan(WQ*0.5*this.fov);return 0.5*this.getFilmHeight()/J}getEffectiveFOV(){return G6*2*Math.atan(Math.tan(WQ*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(J,Q,$){j9.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),Q.set(j9.x,j9.y).multiplyScalar(-J/j9.z),j9.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),$.set(j9.x,j9.y).multiplyScalar(-J/j9.z)}getViewSize(J,Q){return this.getViewBounds(J,XZ,UZ),Q.subVectors(UZ,XZ)}setViewOffset(J,Q,$,W,Z,K){if(this.aspect=J/Q,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=W,this.view.width=Z,this.view.height=K,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=this.near,Q=J*Math.tan(WQ*0.5*this.fov)/this.zoom,$=2*Q,W=this.aspect*$,Z=-0.5*W,K=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:Y,fullHeight:X}=K;Z+=K.offsetX*W/Y,Q-=K.offsetY*$/X,W*=K.width/Y,$*=K.height/X}let H=this.filmOffset;if(H!==0)Z+=J*H/this.getFilmWidth();this.projectionMatrix.makePerspective(Z,Z+W,Q,Q-$,J,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.fov=this.fov,Q.object.zoom=this.zoom,Q.object.near=this.near,Q.object.far=this.far,Q.object.focus=this.focus,Q.object.aspect=this.aspect,this.view!==null)Q.object.view=Object.assign({},this.view);return Q.object.filmGauge=this.filmGauge,Q.object.filmOffset=this.filmOffset,Q}}class BK extends c6{constructor(){super(new hJ(90,1,0.5,500));this.isPointLightShadow=!0}}class s6 extends C7{constructor(J,Q,$=0,W=2){super(J,Q);this.isPointLight=!0,this.type="PointLight",this.distance=$,this.decay=W,this.shadow=new BK}get power(){return this.intensity*4*Math.PI}set power(J){this.intensity=J/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(J,Q){return super.copy(J,Q),this.distance=J.distance,this.decay=J.decay,this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.distance=this.distance,Q.object.decay=this.decay,Q.object.shadow=this.shadow.toJSON(),Q}}class i6 extends n6{constructor(J=-1,Q=1,$=1,W=-1,Z=0.1,K=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=J,this.right=Q,this.top=$,this.bottom=W,this.near=Z,this.far=K,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.left=J.left,this.right=J.right,this.top=J.top,this.bottom=J.bottom,this.near=J.near,this.far=J.far,this.zoom=J.zoom,this.view=J.view===null?null:Object.assign({},J.view),this}setViewOffset(J,Q,$,W,Z,K){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=W,this.view.width=Z,this.view.height=K,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=(this.right-this.left)/(2*this.zoom),Q=(this.top-this.bottom)/(2*this.zoom),$=(this.right+this.left)/2,W=(this.top+this.bottom)/2,Z=$-J,K=$+J,H=W+Q,Y=W-Q;if(this.view!==null&&this.view.enabled){let X=(this.right-this.left)/this.view.fullWidth/this.zoom,U=(this.top-this.bottom)/this.view.fullHeight/this.zoom;Z+=X*this.view.offsetX,K=Z+X*this.view.width,H-=U*this.view.offsetY,Y=H-U*this.view.height}this.projectionMatrix.makeOrthographic(Z,K,H,Y,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.zoom=this.zoom,Q.object.left=this.left,Q.object.right=this.right,Q.object.top=this.top,Q.object.bottom=this.bottom,Q.object.near=this.near,Q.object.far=this.far,this.view!==null)Q.object.view=Object.assign({},this.view);return Q}}class zK extends c6{constructor(){super(new i6(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class o6 extends C7{constructor(J,Q){super(J,Q);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qJ.DEFAULT_UP),this.updateMatrix(),this.target=new qJ,this.shadow=new zK}dispose(){super.dispose(),this.shadow.dispose()}copy(J){return super.copy(J),this.target=J.target.clone(),this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.shadow=this.shadow.toJSON(),Q.object.target=this.target.uuid,Q}}var w8=-90,S8=1;class T7 extends qJ{constructor(J,Q,$){super();this.type="CubeCamera",this.renderTarget=$,this.coordinateSystem=null,this.activeMipmapLevel=0;let W=new hJ(w8,S8,J,Q);W.layers=this.layers,this.add(W);let Z=new hJ(w8,S8,J,Q);Z.layers=this.layers,this.add(Z);let K=new hJ(w8,S8,J,Q);K.layers=this.layers,this.add(K);let H=new hJ(w8,S8,J,Q);H.layers=this.layers,this.add(H);let Y=new hJ(w8,S8,J,Q);Y.layers=this.layers,this.add(Y);let X=new hJ(w8,S8,J,Q);X.layers=this.layers,this.add(X)}updateCoordinateSystem(){let J=this.coordinateSystem,Q=this.children.concat(),[$,W,Z,K,H,Y]=Q;for(let X of Q)this.remove(X);if(J===2000)$.up.set(0,1,0),$.lookAt(1,0,0),W.up.set(0,1,0),W.lookAt(-1,0,0),Z.up.set(0,0,-1),Z.lookAt(0,1,0),K.up.set(0,0,1),K.lookAt(0,-1,0),H.up.set(0,1,0),H.lookAt(0,0,1),Y.up.set(0,1,0),Y.lookAt(0,0,-1);else if(J===2001)$.up.set(0,-1,0),$.lookAt(-1,0,0),W.up.set(0,-1,0),W.lookAt(1,0,0),Z.up.set(0,0,1),Z.lookAt(0,1,0),K.up.set(0,0,-1),K.lookAt(0,-1,0),H.up.set(0,-1,0),H.lookAt(0,0,1),Y.up.set(0,-1,0),Y.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+J);for(let X of Q)this.add(X),X.updateMatrixWorld()}update(J,Q){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:$,activeMipmapLevel:W}=this;if(this.coordinateSystem!==J.coordinateSystem)this.coordinateSystem=J.coordinateSystem,this.updateCoordinateSystem();let[Z,K,H,Y,X,U]=this.children,G=J.getRenderTarget(),E=J.getActiveCubeFace(),N=J.getActiveMipmapLevel(),q=J.xr.enabled;J.xr.enabled=!1;let R=$.texture.mipmapsAutoUpdate;$.texture.mipmapsAutoUpdate=!1;let B=!1;if(J.isWebGLRenderer===!0)B=J.state.buffers.depth.getReversed();else B=J.reversedDepthBuffer;if(J.setRenderTarget($,0,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Z),J.setRenderTarget($,1,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,K),J.setRenderTarget($,2,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,H),J.setRenderTarget($,3,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Y),J.setRenderTarget($,4,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,X),$.texture.mipmapsAutoUpdate=R,J.setRenderTarget($,5,W),B&&J.autoClear===!1)J.clearDepth();J.render(Q,U),J.setRenderTarget(G,E,N),J.xr.enabled=q,$.texture.needsPMREMUpdate=!0}}class ZW extends hJ{constructor(J=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=J,this.perCameraFrustumCulled=!1}}var KW="\\[\\]\\.:\\/",TY=new RegExp("["+KW+"]","g"),HW="[^"+KW+"]",wY="[^"+KW.replace("\\.","")+"]",SY=/((?:WC+[\/:])*)/.source.replace("WC",HW),jY=/(WCOD+)?/.source.replace("WCOD",wY),vY=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",HW),yY=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",HW),fY=new RegExp("^"+SY+jY+vY+yY+"$"),bY=["material","materials","bones","map"];class IK{constructor(J,Q,$){let W=$||e0.parseTrackName(Q);this._targetGroup=J,this._bindings=J.subscribe_(Q,W)}getValue(J,Q){this.bind();let $=this._targetGroup.nCachedObjects_,W=this._bindings[$];if(W!==void 0)W.getValue(J,Q)}setValue(J,Q){let $=this._bindings;for(let W=this._targetGroup.nCachedObjects_,Z=$.length;W!==Z;++W)$[W].setValue(J,Q)}bind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].bind()}unbind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].unbind()}}class e0{constructor(J,Q,$){this.path=Q,this.parsedPath=$||e0.parseTrackName(Q),this.node=e0.findNode(J,this.parsedPath.nodeName),this.rootNode=J,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(J,Q,$){if(!(J&&J.isAnimationObjectGroup))return new e0(J,Q,$);else return new e0.Composite(J,Q,$)}static sanitizeNodeName(J){return J.replace(/\s/g,"_").replace(TY,"")}static parseTrackName(J){let Q=fY.exec(J);if(Q===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+J);let $={nodeName:Q[2],objectName:Q[3],objectIndex:Q[4],propertyName:Q[5],propertyIndex:Q[6]},W=$.nodeName&&$.nodeName.lastIndexOf(".");if(W!==void 0&&W!==-1){let Z=$.nodeName.substring(W+1);if(bY.indexOf(Z)!==-1)$.nodeName=$.nodeName.substring(0,W),$.objectName=Z}if($.propertyName===null||$.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+J);return $}static findNode(J,Q){if(Q===void 0||Q===""||Q==="."||Q===-1||Q===J.name||Q===J.uuid)return J;if(J.skeleton){let $=J.skeleton.getBoneByName(Q);if($!==void 0)return $}if(J.children){let $=function(Z){for(let K=0;K<Z.length;K++){let H=Z[K];if(H.name===Q||H.uuid===Q)return H;let Y=$(H.children);if(Y)return Y}return null},W=$(J.children);if(W)return W}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(J,Q){J[Q]=this.targetObject[this.propertyName]}_getValue_array(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)J[Q++]=$[W]}_getValue_arrayElement(J,Q){J[Q]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(J,Q){this.resolvedProperty.toArray(J,Q)}_setValue_direct(J,Q){this.targetObject[this.propertyName]=J[Q]}_setValue_direct_setNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++]}_setValue_array_setNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q]}_setValue_arrayElement_setNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(J,Q){this.resolvedProperty.fromArray(J,Q)}_setValue_fromArray_setNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(J,Q){this.bind(),this.getValue(J,Q)}_setValue_unbound(J,Q){this.bind(),this.setValue(J,Q)}bind(){let J=this.node,Q=this.parsedPath,$=Q.objectName,W=Q.propertyName,Z=Q.propertyIndex;if(!J)J=e0.findNode(this.rootNode,Q.nodeName),this.node=J;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!J){v0("PropertyBinding: No target node found for track: "+this.path+".");return}if($){let X=Q.objectIndex;switch($){case"materials":if(!J.material){f0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.materials){f0("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}J=J.material.materials;break;case"bones":if(!J.skeleton){f0("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}J=J.skeleton.bones;for(let U=0;U<J.length;U++)if(J[U].name===X){X=U;break}break;case"map":if("map"in J){J=J.map;break}if(!J.material){f0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.map){f0("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}J=J.material.map;break;default:if(J[$]===void 0){f0("PropertyBinding: Can not bind to objectName of node undefined.",this);return}J=J[$]}if(X!==void 0){if(J[X]===void 0){f0("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,J);return}J=J[X]}}let K=J[W];if(K===void 0){let X=Q.nodeName;f0("PropertyBinding: Trying to update property for track: "+X+"."+W+" but it wasn't found.",J);return}let H=this.Versioning.None;if(this.targetObject=J,J.isMaterial===!0)H=this.Versioning.NeedsUpdate;else if(J.isObject3D===!0)H=this.Versioning.MatrixWorldNeedsUpdate;let Y=this.BindingType.Direct;if(Z!==void 0){if(W==="morphTargetInfluences"){if(!J.geometry){f0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!J.geometry.morphAttributes){f0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(J.morphTargetDictionary[Z]!==void 0)Z=J.morphTargetDictionary[Z]}Y=this.BindingType.ArrayElement,this.resolvedProperty=K,this.propertyIndex=Z}else if(K.fromArray!==void 0&&K.toArray!==void 0)Y=this.BindingType.HasFromToArray,this.resolvedProperty=K;else if(Array.isArray(K))Y=this.BindingType.EntireArray,this.resolvedProperty=K;else this.propertyName=W;this.getValue=this.GetterByBindingType[Y],this.setValue=this.SetterByBindingTypeAndVersioning[Y][H]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}e0.Composite=IK;e0.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};e0.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};e0.prototype.GetterByBindingType=[e0.prototype._getValue_direct,e0.prototype._getValue_array,e0.prototype._getValue_arrayElement,e0.prototype._getValue_toArray];e0.prototype.SetterByBindingTypeAndVersioning=[[e0.prototype._setValue_direct,e0.prototype._setValue_direct_setNeedsUpdate,e0.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[e0.prototype._setValue_array,e0.prototype._setValue_array_setNeedsUpdate,e0.prototype._setValue_array_setMatrixWorldNeedsUpdate],[e0.prototype._setValue_arrayElement,e0.prototype._setValue_arrayElement_setNeedsUpdate,e0.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[e0.prototype._setValue_fromArray,e0.prototype._setValue_fromArray_setNeedsUpdate,e0.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var T5=new Float32Array(1);class AK{static{this.prototype.isMatrix2=!0}constructor(J,Q,$,W){if(this.elements=[1,0,0,1],J!==void 0)this.set(J,Q,$,W)}identity(){return this.set(1,0,0,1),this}fromArray(J,Q=0){for(let $=0;$<4;$++)this.elements[$]=J[$+Q];return this}set(J,Q,$,W){let Z=this.elements;return Z[0]=J,Z[2]=Q,Z[1]=$,Z[3]=W,this}}function YW(J,Q,$,W){let Z=hY(W);switch($){case 1021:return J*Q;case 1028:return J*Q/Z.components*Z.byteLength;case 1029:return J*Q/Z.components*Z.byteLength;case 1030:return J*Q*2/Z.components*Z.byteLength;case 1031:return J*Q*2/Z.components*Z.byteLength;case 1022:return J*Q*3/Z.components*Z.byteLength;case 1023:return J*Q*4/Z.components*Z.byteLength;case 1033:return J*Q*4/Z.components*Z.byteLength;case 33776:case 33777:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 33778:case 33779:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 35841:case 35843:return Math.max(J,16)*Math.max(Q,8)/4;case 35840:case 35842:return Math.max(J,8)*Math.max(Q,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37808:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37809:return Math.floor((J+4)/5)*Math.floor((Q+3)/4)*16;case 37810:return Math.floor((J+4)/5)*Math.floor((Q+4)/5)*16;case 37811:return Math.floor((J+5)/6)*Math.floor((Q+4)/5)*16;case 37812:return Math.floor((J+5)/6)*Math.floor((Q+5)/6)*16;case 37813:return Math.floor((J+7)/8)*Math.floor((Q+4)/5)*16;case 37814:return Math.floor((J+7)/8)*Math.floor((Q+5)/6)*16;case 37815:return Math.floor((J+7)/8)*Math.floor((Q+7)/8)*16;case 37816:return Math.floor((J+9)/10)*Math.floor((Q+4)/5)*16;case 37817:return Math.floor((J+9)/10)*Math.floor((Q+5)/6)*16;case 37818:return Math.floor((J+9)/10)*Math.floor((Q+7)/8)*16;case 37819:return Math.floor((J+9)/10)*Math.floor((Q+9)/10)*16;case 37820:return Math.floor((J+11)/12)*Math.floor((Q+9)/10)*16;case 37821:return Math.floor((J+11)/12)*Math.floor((Q+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(J/4)*Math.ceil(Q/4)*16;case 36283:case 36284:return Math.ceil(J/4)*Math.ceil(Q/4)*8;case 36285:case 36286:return Math.ceil(J/4)*Math.ceil(Q/4)*16}throw new Error(`Unable to determine texture byte length for ${$} format.`)}function hY(J){switch(J){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${J}.`)}if(typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));if(typeof window!=="undefined")if(window.__THREE__)v0("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="187";function sK(){let J=null,Q=!1,$=null,W=null;function Z(K,H){W=J.requestAnimationFrame(Z),$(K,H)}return{start:function(){if(Q===!0)return;if($===null)return;if(J===null)return;W=J.requestAnimationFrame(Z),Q=!0},stop:function(){if(J!==null)J.cancelAnimationFrame(W);Q=!1},setAnimationLoop:function(K){$=K},setContext:function(K){J=K}}}function xY(J){let Q=new WeakMap;function $(Y,X){let{array:U,usage:G}=Y,E=U.byteLength,N=J.createBuffer();J.bindBuffer(X,N),J.bufferData(X,U,G),Y.onUploadCallback();let q;if(U instanceof Float32Array)q=J.FLOAT;else if(typeof Float16Array!=="undefined"&&U instanceof Float16Array)q=J.HALF_FLOAT;else if(U instanceof Uint16Array)if(Y.isFloat16BufferAttribute)q=J.HALF_FLOAT;else q=J.UNSIGNED_SHORT;else if(U instanceof Int16Array)q=J.SHORT;else if(U instanceof Uint32Array)q=J.UNSIGNED_INT;else if(U instanceof Int32Array)q=J.INT;else if(U instanceof Int8Array)q=J.BYTE;else if(U instanceof Uint8Array)q=J.UNSIGNED_BYTE;else if(U instanceof Uint8ClampedArray)q=J.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+U);return{buffer:N,type:q,bytesPerElement:U.BYTES_PER_ELEMENT,version:Y.version,size:E}}function W(Y,X,U){let{array:G,updateRanges:E}=X;if(J.bindBuffer(U,Y),E.length===0)J.bufferSubData(U,0,G);else{E.sort((q,R)=>q.start-R.start);let N=0;for(let q=1;q<E.length;q++){let R=E[N],B=E[q];if(B.start<=R.start+R.count+1)R.count=Math.max(R.count,B.start+B.count-R.start);else++N,E[N]=B}E.length=N+1;for(let q=0,R=E.length;q<R;q++){let B=E[q];J.bufferSubData(U,B.start*G.BYTES_PER_ELEMENT,G,B.start,B.count)}X.clearUpdateRanges()}X.onUploadCallback()}function Z(Y){if(Y.isInterleavedBufferAttribute)Y=Y.data;return Q.get(Y)}function K(Y){if(Y.isInterleavedBufferAttribute)Y=Y.data;let X=Q.get(Y);if(X)J.deleteBuffer(X.buffer),Q.delete(Y)}function H(Y,X){if(Y.isInterleavedBufferAttribute)Y=Y.data;if(Y.isGLBufferAttribute){let G=Q.get(Y);if(!G||G.version<Y.version)Q.set(Y,{buffer:Y.buffer,type:Y.type,bytesPerElement:Y.elementSize,version:Y.version});return}let U=Q.get(Y);if(U===void 0)Q.set(Y,$(Y,X));else if(U.version<Y.version){if(U.size!==Y.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");W(U.buffer,Y,X),U.version=Y.version}}return{get:Z,remove:K,update:H}}var gY=`#ifdef USE_ALPHAHASH
\tif ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pY=`#ifdef USE_ALPHAHASH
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
#endif`,mY=`#ifdef USE_ALPHAMAP
\tdiffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,lY=`#ifdef USE_ALPHAMAP
\tuniform sampler2D alphaMap;
#endif`,dY=`#ifdef USE_ALPHATEST
\t#ifdef ALPHA_TO_COVERAGE
\tdiffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
\tif ( diffuseColor.a == 0.0 ) discard;
\t#else
\tif ( diffuseColor.a < alphaTest ) discard;
\t#endif
#endif`,uY=`#ifdef USE_ALPHATEST
\tuniform float alphaTest;
#endif`,cY=`#ifdef USE_AOMAP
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
#endif`,nY=`#ifdef USE_AOMAP
\tuniform sampler2D aoMap;
\tuniform float aoMapIntensity;
#endif`,sY=`#ifdef USE_BATCHING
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
#endif`,iY=`#ifdef USE_BATCHING
\tmat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,oY=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
\tvPosition = vec3( position );
#endif`,aY=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
\tvec3 objectTangent = vec3( tangent.xyz );
#endif`,rY=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,tY=`#ifdef USE_IRIDESCENCE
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
#endif`,eY=`#ifdef USE_BUMPMAP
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
#endif`,JX=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,QX=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
\tuniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,$X=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
#endif`,WX=`#if NUM_CLIPPING_PLANES > 0
\tvClipPosition = - mvPosition.xyz;
#endif`,ZX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tdiffuseColor *= vColor;
#endif`,KX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tvarying vec4 vColor;
#endif`,HX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
\tvarying vec4 vColor;
#endif`,YX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,XX=`#define PI 3.141592653589793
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
} // validated`,UX=`vec3 transformedNormal = objectNormal;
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
#endif`,NX=`#ifdef USE_DISPLACEMENTMAP
\tuniform sampler2D displacementMap;
\tuniform float displacementScale;
\tuniform float displacementBias;
#endif`,GX=`#ifdef USE_DISPLACEMENTMAP
\ttransformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,EX=`#ifdef USE_EMISSIVEMAP
\tvec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
\t\temissiveColor = sRGBTransferEOTF( emissiveColor );
\t#endif
\ttotalEmissiveRadiance *= emissiveColor.rgb;
#endif`,qX=`#ifdef USE_EMISSIVEMAP
\tuniform sampler2D emissiveMap;
#endif`,FX="gl_FragColor = linearToOutputTexel( gl_FragColor );",DX=`vec4 LinearTransferOETF( in vec4 value ) {
\treturn value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,OX=`#ifdef USE_ENVMAP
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
#endif`,RX=`#ifdef USE_ENVMAP
\tuniform float envMapIntensity;
\tuniform mat3 envMapRotation;
\tuniform samplerCube envMap;
\t#ifdef ENVMAP_TYPE_PMREM
\t\tfloat roughnessToMip( const in float roughness ) {
\t\t\tfloat r = clamp( roughness, 0.0, 1.0 );
\t\t\treturn ENVMAP_MAX_LOD * r * ( 2.0 - r );
\t\t}
\t#endif
#endif`,MX=`#ifdef USE_ENVMAP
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
#endif`,LX=`#ifdef USE_ENVMAP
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
#endif`,VX=`#ifdef USE_ENVMAP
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
#endif`,kX=`#ifdef USE_FOG
\tvFogDepth = - mvPosition.z;
#endif`,BX=`#ifdef USE_FOG
\tvarying float vFogDepth;
#endif`,zX=`#ifdef USE_FOG
\t#ifdef FOG_EXP2
\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
\t#else
\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
\t#endif
\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,IX=`#ifdef USE_FOG
\tuniform vec3 fogColor;
\tvarying float vFogDepth;
\t#ifdef FOG_EXP2
\t\tuniform float fogDensity;
\t#else
\t\tuniform float fogNear;
\t\tuniform float fogFar;
\t#endif
#endif`,AX=`#ifdef USE_GRADIENTMAP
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
}`,_X=`#ifdef USE_LIGHTMAP
\tuniform sampler2D lightMap;
\tuniform float lightMapIntensity;
#endif`,PX=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,CX=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Lambert`,TX=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,wX=`#ifdef USE_ENVMAP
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
#endif`,SX=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,jX=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Toon`,vX=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,yX=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_BlinnPhong`,fX=`PhysicalMaterial material;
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
#endif`,bX=`uniform sampler2D dfgLUT;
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
}`,hX=`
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
#endif`,xX=`#if defined( RE_IndirectDiffuse )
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
#endif`,gX=`#if defined( RE_IndirectDiffuse )
\t#if defined( LAMBERT ) || defined( PHONG )
\t\tirradiance += iblIrradiance;
\t#endif
\tRE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,pX=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,mX=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tgl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,lX=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tuniform float logDepthBufFC;
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,dX=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,uX=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvFragDepth = 1.0 + gl_Position.w;
\tvIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,cX=`#ifdef USE_MAP
\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE
\t\tsampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
\t#endif
\tdiffuseColor *= sampledDiffuseColor;
#endif`,nX=`#ifdef USE_MAP
\tuniform sampler2D map;
#endif`,sX=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,iX=`#if defined( USE_POINTS_UV )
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
#endif`,oX=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
\tvec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
\tmetalnessFactor *= texelMetalness.b;
#endif`,aX=`#ifdef USE_METALNESSMAP
\tuniform sampler2D metalnessMap;
#endif`,rX=`#ifdef USE_INSTANCING_MORPH
\tfloat morphTargetInfluences[ MORPHTARGETS_COUNT ];
\tfloat morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tmorphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
\t}
#endif`,tX=`#if defined( USE_MORPHCOLORS )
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
#endif`,eX=`#ifdef USE_MORPHNORMALS
\tobjectNormal *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,JU=`#ifdef USE_MORPHTARGETS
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
#endif`,QU=`#ifdef USE_MORPHTARGETS
\ttransformed *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,$U=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,WU=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ZU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,KU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,HU=`#ifndef FLAT_SHADED
\tvNormal = normalize( transformedNormal );
\t#ifdef USE_TANGENT
\t\tvTangent = normalize( transformedTangent );
\t\tvBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
\t\t#ifdef FLIP_SIDED
\t\t\tvBitangent = - vBitangent;
\t\t#endif
\t#endif
#endif`,YU=`#ifdef USE_NORMALMAP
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
#endif`,XU=`#ifdef USE_CLEARCOAT
\tvec3 clearcoatNormal = nonPerturbedNormal;
#endif`,UU=`#ifdef USE_CLEARCOAT_NORMALMAP
\tvec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
\tclearcoatMapN.xy *= clearcoatNormalScale;
\tclearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,NU=`#ifdef USE_CLEARCOATMAP
\tuniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tuniform sampler2D clearcoatNormalMap;
\tuniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tuniform sampler2D clearcoatRoughnessMap;
#endif`,GU=`#ifdef USE_IRIDESCENCEMAP
\tuniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tuniform sampler2D iridescenceThicknessMap;
#endif`,EU=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,qU=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,FU=`#ifdef PREMULTIPLIED_ALPHA
\tgl_FragColor.rgb *= gl_FragColor.a;
#endif`,DU=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
\tmvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
\tmvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,OU=`#ifdef DITHERING
\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,RU=`#ifdef DITHERING
\tvec3 dithering( vec3 color ) {
\t\tfloat grid_position = rand( gl_FragCoord.xy );
\t\tvec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
\t\tdither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
\t\treturn color + dither_shift_RGB;
\t}
#endif`,MU=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
\tvec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
\troughnessFactor *= texelRoughness.g;
#endif`,LU=`#ifdef USE_ROUGHNESSMAP
\tuniform sampler2D roughnessMap;
#endif`,VU=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,kU=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,BU=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,zU=`float getShadowMask() {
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
}`,IU=`#ifdef USE_SKINNING
\tmat4 boneMatX = getBoneMatrix( skinIndex.x );
\tmat4 boneMatY = getBoneMatrix( skinIndex.y );
\tmat4 boneMatZ = getBoneMatrix( skinIndex.z );
\tmat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,AU=`#ifdef USE_SKINNING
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
#endif`,_U=`#ifdef USE_SKINNING
\tvec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
\tvec4 skinned = vec4( 0.0 );
\tskinned += boneMatX * skinVertex * skinWeight.x;
\tskinned += boneMatY * skinVertex * skinWeight.y;
\tskinned += boneMatZ * skinVertex * skinWeight.z;
\tskinned += boneMatW * skinVertex * skinWeight.w;
\ttransformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,PU=`#ifdef USE_SKINNING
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
#endif`,CU=`float specularStrength;
#ifdef USE_SPECULARMAP
\tvec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
\tspecularStrength = texelSpecular.r;
#else
\tspecularStrength = 1.0;
#endif`,TU=`#ifdef USE_SPECULARMAP
\tuniform sampler2D specularMap;
#endif`,wU=`#if defined( TONE_MAPPING )
\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,SU=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jU=`#ifdef USE_TRANSMISSION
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
#endif`,vU=`#ifdef USE_TRANSMISSION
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
#endif`,yU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hU=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
\tvec4 worldPosition = vec4( transformed, 1.0 );
\t#ifdef USE_BATCHING
\t\tworldPosition = batchingMatrix * worldPosition;
\t#endif
\t#ifdef USE_INSTANCING
\t\tworldPosition = instanceMatrix * worldPosition;
\t#endif
\tworldPosition = modelMatrix * worldPosition;
#endif`,xU=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;
\tgl_Position = vec4( position.xy, 1.0, 1.0 );
}`,gU=`uniform sampler2D t2D;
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
}`,pU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,mU=`uniform float backgroundBlurriness;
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
}`,lU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,dU=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
\tvec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
\tgl_FragColor = texColor;
\tgl_FragColor.a *= opacity;
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,uU=`#include <common>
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
}`,cU=`#if DEPTH_PACKING == 3200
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
}`,nU=`#define DISTANCE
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
}`,sU=`#define DISTANCE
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
}`,iU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
}`,oU=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
\tvec3 direction = normalize( vWorldDirection );
\tvec2 sampleUV = equirectUv( direction );
\tgl_FragColor = texture2D( tEquirect, sampleUV );
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,aU=`uniform float scale;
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
}`,rU=`uniform vec3 diffuse;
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
}`,tU=`#include <common>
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
}`,eU=`uniform vec3 diffuse;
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
}`,JN=`#define LAMBERT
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
}`,QN=`#define LAMBERT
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
}`,$N=`#define MATCAP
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
}`,WN=`#define MATCAP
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
}`,ZN=`#define NORMAL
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
}`,KN=`#define NORMAL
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
}`,HN=`#define PHONG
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
}`,YN=`#define PHONG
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
}`,XN=`#define STANDARD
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
}`,UN=`#define STANDARD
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
}`,NN=`#define TOON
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
}`,GN=`#define TOON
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
}`,EN=`uniform float size;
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
}`,qN=`uniform vec3 diffuse;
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
}`,FN=`#include <common>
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
}`,DN=`uniform vec3 color;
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
}`,ON=`uniform float rotation;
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
}`,RN=`uniform vec3 diffuse;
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
}`,m0={alphahash_fragment:gY,alphahash_pars_fragment:pY,alphamap_fragment:mY,alphamap_pars_fragment:lY,alphatest_fragment:dY,alphatest_pars_fragment:uY,aomap_fragment:cY,aomap_pars_fragment:nY,batching_pars_vertex:sY,batching_vertex:iY,begin_vertex:oY,beginnormal_vertex:aY,bsdfs:rY,iridescence_fragment:tY,bumpmap_pars_fragment:eY,clipping_planes_fragment:JX,clipping_planes_pars_fragment:QX,clipping_planes_pars_vertex:$X,clipping_planes_vertex:WX,color_fragment:ZX,color_pars_fragment:KX,color_pars_vertex:HX,color_vertex:YX,common:XX,defaultnormal_vertex:UX,displacementmap_pars_vertex:NX,displacementmap_vertex:GX,emissivemap_fragment:EX,emissivemap_pars_fragment:qX,colorspace_fragment:FX,colorspace_pars_fragment:DX,envmap_fragment:OX,envmap_common_pars_fragment:RX,envmap_pars_fragment:MX,envmap_pars_vertex:LX,envmap_physical_pars_fragment:wX,envmap_vertex:VX,fog_vertex:kX,fog_pars_vertex:BX,fog_fragment:zX,fog_pars_fragment:IX,gradientmap_pars_fragment:AX,lightmap_pars_fragment:_X,lights_lambert_fragment:PX,lights_lambert_pars_fragment:CX,lights_pars_begin:TX,lights_toon_fragment:SX,lights_toon_pars_fragment:jX,lights_phong_fragment:vX,lights_phong_pars_fragment:yX,lights_physical_fragment:fX,lights_physical_pars_fragment:bX,lights_fragment_begin:hX,lights_fragment_maps:xX,lights_fragment_end:gX,lightprobes_pars_fragment:pX,logdepthbuf_fragment:mX,logdepthbuf_pars_fragment:lX,logdepthbuf_pars_vertex:dX,logdepthbuf_vertex:uX,map_fragment:cX,map_pars_fragment:nX,map_particle_fragment:sX,map_particle_pars_fragment:iX,metalnessmap_fragment:oX,metalnessmap_pars_fragment:aX,morphinstance_vertex:rX,morphcolor_vertex:tX,morphnormal_vertex:eX,morphtarget_pars_vertex:JU,morphtarget_vertex:QU,normal_fragment_begin:$U,normal_fragment_maps:WU,normal_pars_fragment:ZU,normal_pars_vertex:KU,normal_vertex:HU,normalmap_pars_fragment:YU,clearcoat_normal_fragment_begin:XU,clearcoat_normal_fragment_maps:UU,clearcoat_pars_fragment:NU,iridescence_pars_fragment:GU,opaque_fragment:EU,packing:qU,premultiplied_alpha_fragment:FU,project_vertex:DU,dithering_fragment:OU,dithering_pars_fragment:RU,roughnessmap_fragment:MU,roughnessmap_pars_fragment:LU,shadowmap_pars_fragment:VU,shadowmap_pars_vertex:kU,shadowmap_vertex:BU,shadowmask_pars_fragment:zU,skinbase_vertex:IU,skinning_pars_vertex:AU,skinning_vertex:_U,skinnormal_vertex:PU,specularmap_fragment:CU,specularmap_pars_fragment:TU,tonemapping_fragment:wU,tonemapping_pars_fragment:SU,transmission_fragment:jU,transmission_pars_fragment:vU,uv_pars_fragment:yU,uv_pars_vertex:fU,uv_vertex:bU,worldpos_vertex:hU,background_vert:xU,background_frag:gU,backgroundCube_vert:pU,backgroundCube_frag:mU,cube_vert:lU,cube_frag:dU,depth_vert:uU,depth_frag:cU,distance_vert:nU,distance_frag:sU,equirect_vert:iU,equirect_frag:oU,linedashed_vert:aU,linedashed_frag:rU,meshbasic_vert:tU,meshbasic_frag:eU,meshlambert_vert:JN,meshlambert_frag:QN,meshmatcap_vert:$N,meshmatcap_frag:WN,meshnormal_vert:ZN,meshnormal_frag:KN,meshphong_vert:HN,meshphong_frag:YN,meshphysical_vert:XN,meshphysical_frag:UN,meshtoon_vert:NN,meshtoon_frag:GN,points_vert:EN,points_frag:qN,shadow_vert:FN,shadow_frag:DN,sprite_vert:ON,sprite_frag:RN},O0={common:{diffuse:{value:new b0(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new h0},alphaMap:{value:null},alphaMapTransform:{value:new h0},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new h0}},envmap:{envMap:{value:null},envMapRotation:{value:new h0},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new h0}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new h0}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new h0},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new h0},normalScale:{value:new F0(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new h0},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new h0}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new h0}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new h0}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new b0(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new b0(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new h0},alphaTest:{value:0},uvTransform:{value:new h0}},sprite:{diffuse:{value:new b0(16777215)},opacity:{value:1},center:{value:new F0(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new h0},alphaMap:{value:null},alphaMapTransform:{value:new h0},alphaTest:{value:0}}},G9={basic:{uniforms:yJ([O0.common,O0.specularmap,O0.envmap,O0.aomap,O0.lightmap,O0.fog]),vertexShader:m0.meshbasic_vert,fragmentShader:m0.meshbasic_frag},lambert:{uniforms:yJ([O0.common,O0.specularmap,O0.envmap,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.fog,O0.lights,{emissive:{value:new b0(0)},envMapIntensity:{value:1}}]),vertexShader:m0.meshlambert_vert,fragmentShader:m0.meshlambert_frag},phong:{uniforms:yJ([O0.common,O0.specularmap,O0.envmap,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.fog,O0.lights,{emissive:{value:new b0(0)},specular:{value:new b0(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:m0.meshphong_vert,fragmentShader:m0.meshphong_frag},standard:{uniforms:yJ([O0.common,O0.envmap,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.roughnessmap,O0.metalnessmap,O0.fog,O0.lights,{emissive:{value:new b0(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:m0.meshphysical_vert,fragmentShader:m0.meshphysical_frag},toon:{uniforms:yJ([O0.common,O0.aomap,O0.lightmap,O0.emissivemap,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.gradientmap,O0.fog,O0.lights,{emissive:{value:new b0(0)}}]),vertexShader:m0.meshtoon_vert,fragmentShader:m0.meshtoon_frag},matcap:{uniforms:yJ([O0.common,O0.bumpmap,O0.normalmap,O0.displacementmap,O0.fog,{matcap:{value:null}}]),vertexShader:m0.meshmatcap_vert,fragmentShader:m0.meshmatcap_frag},points:{uniforms:yJ([O0.points,O0.fog]),vertexShader:m0.points_vert,fragmentShader:m0.points_frag},dashed:{uniforms:yJ([O0.common,O0.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:m0.linedashed_vert,fragmentShader:m0.linedashed_frag},depth:{uniforms:yJ([O0.common,O0.displacementmap]),vertexShader:m0.depth_vert,fragmentShader:m0.depth_frag},normal:{uniforms:yJ([O0.common,O0.bumpmap,O0.normalmap,O0.displacementmap,{opacity:{value:1}}]),vertexShader:m0.meshnormal_vert,fragmentShader:m0.meshnormal_frag},sprite:{uniforms:yJ([O0.sprite,O0.fog]),vertexShader:m0.sprite_vert,fragmentShader:m0.sprite_frag},background:{uniforms:{uvTransform:{value:new h0},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:m0.background_vert,fragmentShader:m0.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new h0}},vertexShader:m0.backgroundCube_vert,fragmentShader:m0.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:m0.cube_vert,fragmentShader:m0.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:m0.equirect_vert,fragmentShader:m0.equirect_frag},distance:{uniforms:yJ([O0.common,O0.displacementmap,{referencePosition:{value:new y},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:m0.distance_vert,fragmentShader:m0.distance_frag},shadow:{uniforms:yJ([O0.lights,O0.fog,{color:{value:new b0(0)},opacity:{value:1}}]),vertexShader:m0.shadow_vert,fragmentShader:m0.shadow_frag}};G9.physical={uniforms:yJ([G9.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new h0},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new h0},clearcoatNormalScale:{value:new F0(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new h0},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new h0},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new h0},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new h0},sheen:{value:0},sheenColor:{value:new b0(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new h0},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new h0},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new h0},transmissionSamplerSize:{value:new F0},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new h0},attenuationDistance:{value:0},attenuationColor:{value:new b0(0)},specularColor:{value:new b0(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new h0},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new h0},anisotropyVector:{value:new F0},anisotropyMap:{value:null},anisotropyMapTransform:{value:new h0}}]),vertexShader:m0.meshphysical_vert,fragmentShader:m0.meshphysical_frag};var a6={r:0,b:0,g:0},MN=new r0,iK=new h0;iK.set(-1,0,0,0,1,0,0,0,1);function LN(J,Q,$,W,Z,K){let H=new b0(0),Y=Z===!0?0:1,X,U,G=null,E=0,N=null;function q(z){let I=z.isScene===!0?z.background:null;if(I&&I.isTexture){let V=z.backgroundBlurriness>0;I=Q.get(I,V)}return I}function R(z){let I=!1,V=q(z);if(V===null)D(H,Y);else if(V&&V.isColor)D(V,1),I=!0;let _=J.xr.getEnvironmentBlendMode();if(_==="additive")$.buffers.color.setClear(0,0,0,1,K);else if(_==="alpha-blend")$.buffers.color.setClear(0,0,0,0,K);if(J.autoClear||I)$.buffers.depth.setTest(!0),$.buffers.depth.setMask(!0),$.buffers.color.setMask(!0),J.clear(J.autoClearColor,J.autoClearDepth,J.autoClearStencil)}function B(z,I){let V=q(I);if(V&&V.isCubeTexture){if(U===void 0)U=new GJ(new g9(1,1,1),new A9({name:"BackgroundCubeMaterial",uniforms:U8(G9.backgroundCube.uniforms),vertexShader:G9.backgroundCube.vertexShader,fragmentShader:G9.backgroundCube.fragmentShader,side:vJ,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),U.geometry.deleteAttribute("normal"),U.geometry.deleteAttribute("uv"),U.onBeforeRender=function(_,C,O){this.matrixWorld.copyPosition(O.matrixWorld)},Object.defineProperty(U.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),W.update(U);if(U.material.uniforms.envMap.value=V,U.material.uniforms.backgroundBlurriness.value=I.backgroundBlurriness,U.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,U.material.uniforms.backgroundRotation.value.setFromMatrix4(MN.makeRotationFromEuler(I.backgroundRotation)).transpose(),V.isRenderTargetTexture===!1)U.material.uniforms.backgroundRotation.value.premultiply(iK);if(U.material.toneMapped=s0.getTransfer(V.colorSpace)!==WJ,G!==V||E!==V.version||N!==J.toneMapping)U.material.needsUpdate=!0,G=V,E=V.version,N=J.toneMapping;U.layers.enableAll(),z.unshift(U,U.geometry,U.material,0,0,null)}else if(V&&V.isTexture){if(X===void 0)X=new GJ(new X8(2,2),new A9({name:"BackgroundMaterial",uniforms:U8(G9.background.uniforms),vertexShader:G9.background.vertexShader,fragmentShader:G9.background.fragmentShader,side:h8,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),X.geometry.deleteAttribute("normal"),Object.defineProperty(X.material,"map",{get:function(){return this.uniforms.t2D.value}}),W.update(X);if(X.material.uniforms.t2D.value=V,X.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,X.material.toneMapped=s0.getTransfer(V.colorSpace)!==WJ,V.matrixAutoUpdate===!0)V.updateMatrix();if(X.material.uniforms.uvTransform.value.copy(V.matrix),G!==V||E!==V.version||N!==J.toneMapping)X.material.needsUpdate=!0,G=V,E=V.version,N=J.toneMapping;X.layers.enableAll(),z.unshift(X,X.geometry,X.material,0,0,null)}}function D(z,I){z.getRGB(a6,u$(J)),$.buffers.color.setClear(a6.r,a6.g,a6.b,I,K)}function F(){if(U!==void 0)U.geometry.dispose(),U.material.dispose(),U=void 0;if(X!==void 0)X.geometry.dispose(),X.material.dispose(),X=void 0}return{getClearColor:function(){return H},setClearColor:function(z,I=1){H.set(z),Y=I,D(H,Y)},getClearAlpha:function(){return Y},setClearAlpha:function(z){Y=z,D(H,Y)},render:R,addToRenderList:B,dispose:F}}function VN(J,Q){let $=J.getParameter(J.MAX_VERTEX_ATTRIBS),W={},Z=N(null),K=Z,H=!1;function Y(S,T,m,P,x){let u=!1,b=E(S,P,m,T);if(K!==b)K=b,U(K.object);if(u=q(S,P,m,x),u)R(S,P,m,x);if(x!==null)Q.update(x,J.ELEMENT_ARRAY_BUFFER);if(u||H){if(H=!1,V(S,T,m,P),x!==null)J.bindBuffer(J.ELEMENT_ARRAY_BUFFER,Q.get(x).buffer)}}function X(){return J.createVertexArray()}function U(S){return J.bindVertexArray(S)}function G(S){return J.deleteVertexArray(S)}function E(S,T,m,P){let x=P.wireframe===!0,u=W[T.id];if(u===void 0)u={},W[T.id]=u;let b=S.isInstancedMesh===!0?S.id:0,$0=u[b];if($0===void 0)$0={},u[b]=$0;let c=$0[m.id];if(c===void 0)c={},$0[m.id]=c;let r=c[x];if(r===void 0)r=N(X()),c[x]=r;return r}function N(S){let T=[],m=[],P=[];for(let x=0;x<$;x++)T[x]=0,m[x]=0,P[x]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:T,enabledAttributes:m,attributeDivisors:P,object:S,attributes:{},index:null}}function q(S,T,m,P){let x=K.attributes,u=T.attributes,b=0,$0=m.getAttributes();for(let c in $0)if($0[c].location>=0){let a=x[c],s=u[c];if(s===void 0){if(c==="instanceMatrix"&&S.instanceMatrix)s=S.instanceMatrix;if(c==="instanceColor"&&S.instanceColor)s=S.instanceColor}if(a===void 0)return!0;if(a.attribute!==s)return!0;if(s&&a.data!==s.data)return!0;b++}if(K.attributesNum!==b)return!0;if(K.index!==P)return!0;return!1}function R(S,T,m,P){let x={},u=T.attributes,b=0,$0=m.getAttributes();for(let c in $0)if($0[c].location>=0){let a=u[c];if(a===void 0){if(c==="instanceMatrix"&&S.instanceMatrix)a=S.instanceMatrix;if(c==="instanceColor"&&S.instanceColor)a=S.instanceColor}let s={};if(s.attribute=a,a&&a.data)s.data=a.data;x[c]=s,b++}K.attributes=x,K.attributesNum=b,K.index=P}function B(){let S=K.newAttributes;for(let T=0,m=S.length;T<m;T++)S[T]=0}function D(S){F(S,0)}function F(S,T){let{newAttributes:m,enabledAttributes:P,attributeDivisors:x}=K;if(m[S]=1,P[S]===0)J.enableVertexAttribArray(S),P[S]=1;if(x[S]!==T)J.vertexAttribDivisor(S,T),x[S]=T}function z(){let{newAttributes:S,enabledAttributes:T}=K;for(let m=0,P=T.length;m<P;m++)if(T[m]!==S[m])J.disableVertexAttribArray(m),T[m]=0}function I(S,T,m,P,x,u,b){if(b===!0)J.vertexAttribIPointer(S,T,m,x,u);else J.vertexAttribPointer(S,T,m,P,x,u)}function V(S,T,m,P){B();let x=P.attributes,u=m.getAttributes(),b=T.defaultAttributeValues;for(let $0 in u){let c=u[$0];if(c.location>=0){let r=x[$0];if(r===void 0){if($0==="instanceMatrix"&&S.instanceMatrix)r=S.instanceMatrix;if($0==="instanceColor"&&S.instanceColor)r=S.instanceColor}if(r!==void 0){let{normalized:a,itemSize:s}=r,h=Q.get(r);if(h===void 0)continue;let{buffer:J0,type:X0,bytesPerElement:V0}=h,k0=X0===J.INT||X0===J.UNSIGNED_INT||r.gpuType===lQ;if(r.isInterleavedBufferAttribute){let E0=r.data,S0=E0.isInterleavedBuffer===!0?E0.stride:E0.itemSize,y0=r.offset;if(E0.isInstancedInterleavedBuffer||E0.isInstancedBufferAttribute){for(let T0=0;T0<c.locationSize;T0++)F(c.location+T0,E0.meshPerAttribute);if(S.isInstancedMesh!==!0&&P._maxInstanceCount===void 0)P._maxInstanceCount=E0.meshPerAttribute*E0.count}else for(let T0=0;T0<c.locationSize;T0++)D(c.location+T0);J.bindBuffer(J.ARRAY_BUFFER,J0);for(let T0=0;T0<c.locationSize;T0++)I(c.location+T0,s/c.locationSize,X0,a,S0*V0,(y0+s/c.locationSize*T0)*V0,k0)}else{if(r.isInstancedBufferAttribute){for(let E0=0;E0<c.locationSize;E0++)F(c.location+E0,r.meshPerAttribute);if(S.isInstancedMesh!==!0&&P._maxInstanceCount===void 0)P._maxInstanceCount=r.meshPerAttribute*r.count}else for(let E0=0;E0<c.locationSize;E0++)D(c.location+E0);J.bindBuffer(J.ARRAY_BUFFER,J0);for(let E0=0;E0<c.locationSize;E0++)I(c.location+E0,s/c.locationSize,X0,a,s*V0,s/c.locationSize*E0*V0,k0)}}else if(b!==void 0){let a=b[$0];if(a!==void 0)switch(a.length){case 2:J.vertexAttrib2fv(c.location,a);break;case 3:J.vertexAttrib3fv(c.location,a);break;case 4:J.vertexAttrib4fv(c.location,a);break;default:J.vertexAttrib1fv(c.location,a)}}}}z()}function _(){w();for(let S in W){let T=W[S];for(let m in T){let P=T[m];for(let x in P){let u=P[x];for(let b in u)G(u[b].object),delete u[b];delete P[x]}}delete W[S]}}function C(S){if(W[S.id]===void 0)return;let T=W[S.id];for(let m in T){let P=T[m];for(let x in P){let u=P[x];for(let b in u)G(u[b].object),delete u[b];delete P[x]}}delete W[S.id]}function O(S){for(let T in W){let m=W[T];for(let P in m){let x=m[P];if(x[S.id]===void 0)continue;let u=x[S.id];for(let b in u)G(u[b].object),delete u[b];delete x[S.id]}}}function k(S){for(let T in W){let m=W[T],P=S.isInstancedMesh===!0?S.id:0,x=m[P];if(x===void 0)continue;for(let u in x){let b=x[u];for(let $0 in b)G(b[$0].object),delete b[$0];delete x[u]}if(delete m[P],Object.keys(m).length===0)delete W[T]}}function w(){if(d(),H=!0,K===Z)return;K=Z,U(K.object)}function d(){Z.geometry=null,Z.program=null,Z.wireframe=!1}return{setup:Y,reset:w,resetDefaultState:d,dispose:_,releaseStatesOfGeometry:C,releaseStatesOfObject:k,releaseStatesOfProgram:O,initAttributes:B,enableAttribute:D,disableUnusedAttributes:z}}function kN(J,Q,$){let W;function Z(X){W=X}function K(X,U){J.drawArrays(W,X,U),$.update(U,W,1)}function H(X,U,G){if(G===0)return;J.drawArraysInstanced(W,X,U,G),$.update(U,W,G)}function Y(X,U,G){if(G===0)return;Q.get("WEBGL_multi_draw").multiDrawArraysWEBGL(W,X,0,U,0,G);let N=0;for(let q=0;q<G;q++)N+=U[q];$.update(N,W,1)}this.setMode=Z,this.render=K,this.renderInstances=H,this.renderMultiDraw=Y}function BN(J,Q,$,W){let Z;function K(){if(Z!==void 0)return Z;if(Q.has("EXT_texture_filter_anisotropic")===!0){let O=Q.get("EXT_texture_filter_anisotropic");Z=J.getParameter(O.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else Z=0;return Z}function H(O){if(O!==k9&&W.convert(O)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function Y(O){let k=O===U9&&(Q.has("EXT_color_buffer_half_float")||Q.has("EXT_color_buffer_float"));if(O!==$9&&O!==V9&&!k&&W.convert(O)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function X(O){if(O==="highp"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.HIGH_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.HIGH_FLOAT).precision>0)return"highp";O="mediump"}if(O==="mediump"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.MEDIUM_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let U=$.precision!==void 0?$.precision:"highp",G=X(U);if(G!==U)v0("WebGLRenderer:",U,"not supported, using",G,"instead."),U=G;let E=$.reversedDepthBuffer===!0&&Q.has("EXT_clip_control"),N=$.logarithmicDepthBuffer===!0&&E===!1;if($.reversedDepthBuffer===!0&&E===!1)v0("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if($.logarithmicDepthBuffer===!0&&E===!0)v0("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let q=J.getParameter(J.MAX_TEXTURE_IMAGE_UNITS),R=J.getParameter(J.MAX_VERTEX_TEXTURE_IMAGE_UNITS),B=J.getParameter(J.MAX_TEXTURE_SIZE),D=J.getParameter(J.MAX_CUBE_MAP_TEXTURE_SIZE),F=J.getParameter(J.MAX_VERTEX_ATTRIBS),z=J.getParameter(J.MAX_VERTEX_UNIFORM_VECTORS),I=J.getParameter(J.MAX_VARYING_VECTORS),V=J.getParameter(J.MAX_FRAGMENT_UNIFORM_VECTORS),_=J.getParameter(J.MAX_SAMPLES),C=J.getParameter(J.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:K,getMaxPrecision:X,textureFormatReadable:H,textureTypeReadable:Y,precision:U,logarithmicDepthBuffer:N,reversedDepthBuffer:E,maxTextures:q,maxVertexTextures:R,maxTextureSize:B,maxCubemapSize:D,maxAttributes:F,maxVertexUniforms:z,maxVaryings:I,maxFragmentUniforms:V,maxSamples:_,samples:C}}function zN(J){let Q=this,$=null,W=0,Z=!1,K=!1,H=new Y9,Y=new h0,X={value:null,needsUpdate:!1};this.uniform=X,this.numPlanes=0,this.numIntersection=0,this.init=function(E,N){let q=E.length!==0||N||W!==0||Z;return Z=N,W=E.length,q},this.beginShadows=function(){K=!0,G(null)},this.endShadows=function(){K=!1},this.setGlobalState=function(E,N){$=G(E,N,0)},this.setState=function(E,N,q){let{clippingPlanes:R,clipIntersection:B,clipShadows:D}=E,F=J.get(E);if(!Z||R===null||R.length===0||K&&!D)if(K)G(null);else U();else{let z=K?0:W,I=z*4,V=F.clippingState||null;X.value=V,V=G(R,N,I,q);for(let _=0;_!==I;++_)V[_]=$[_];F.clippingState=V,this.numIntersection=B?this.numPlanes:0,this.numPlanes+=z}};function U(){if(X.value!==$)X.value=$,X.needsUpdate=W>0;Q.numPlanes=W,Q.numIntersection=0}function G(E,N,q,R){let B=E!==null?E.length:0,D=null;if(B!==0){if(D=X.value,R!==!0||D===null){let F=q+B*4,z=N.matrixWorldInverse;if(Y.getNormalMatrix(z),D===null||D.length<F)D=new Float32Array(F);for(let I=0,V=q;I!==B;++I,V+=4)H.copy(E[I]).applyMatrix4(z,Y),H.normal.toArray(D,V),D[V+3]=H.constant}X.value=D,X.needsUpdate=!0}return Q.numPlanes=B,Q.numIntersection=0,D}}class t6 extends nJ{constructor(J=1,Q={}){super(J,J,Q);this.isWebGLCubeRenderTarget=!0;let $={width:J,height:J,depth:1},W=[$,$,$,$,$,$];this.texture=new v6(W),this._setTextureOptions(Q),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(J,Q){this.texture.type=Q.type,this.texture.colorSpace=Q.colorSpace,this.texture.generateMipmaps=Q.generateMipmaps,this.texture.minFilter=Q.minFilter,this.texture.magFilter=Q.magFilter;let $={uniforms:{tEquirect:{value:null}},vertexShader:`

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
\t\t\t`},W=new g9(5,5,5),Z=new A9({name:"CubemapFromEquirect",uniforms:U8($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,side:vJ,blending:Q8});Z.uniforms.tEquirect.value=Q;let K=new GJ(W,Z),H=Q.minFilter;if(Q.minFilter===y9)Q.minFilter=cJ;return new T7(1,10,this).update(J,K),Q.minFilter=H,K.geometry.dispose(),K.material.dispose(),this}clear(J,Q=!0,$=!0,W=!0){let Z=J.getRenderTarget();for(let K=0;K<6;K++)J.setRenderTarget(this,K),J.clear(Q,$,W);J.setRenderTarget(Z)}}var _K=256,IN=3,AN=20,oK=256,aK=16,_N=3,PN=new y,CN=new b0;class c8{constructor(J){this._renderer=J,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new T7(1,10,null),this._boxMesh=new GJ(new g9(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(J,Q=0,$=0.1,W=100,Z={}){let{size:K=256,position:H=PN}=Z,Y=this._renderer;this._setSize(K);let X=this._allocateTarget(),U=this._getSourceTarget(!0);if(Q>0)U.texture.mipmapsAutoUpdate=!1;let{autoClear:G,autoClearColor:E,autoClearDepth:N,autoClearStencil:q}=Y,R=J.background;if(Y.autoClear=!0,Y.autoClearColor=!0,Y.autoClearDepth=!0,Y.autoClearStencil=!0,R===null)J.background=Y.getClearColor(CN);let B=new T7($,W,U);if(B.position.copy(H),B.update(Y,J),Y.autoClear=G,Y.autoClearColor=E,Y.autoClearDepth=N,Y.autoClearStencil=q,J.background=R,Q>0)U.texture.mipmapsAutoUpdate=!0,this._blur(X,Q);return this._applyPMREM(X),X}fromEquirectangular(J,Q=null){return this._fromTexture(J,Q)}fromCubemap(J,Q=null){return this._fromTexture(J,Q)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=TK(),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=CK(),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._boxMesh.geometry.dispose()}static lodToRoughness(J,Q){return Q>0?1-Math.sqrt(1-J/Q):0}_setSize(J){this._cubeSize=Math.max(_K,UK(J))}_fromTexture(J,Q){if(J.mapping===O7||J.mapping===g8)this._setSize(J.image.length===0?_K:J.image[0].width||J.image[0].image.width);else this._setSize(J.image.width/4);let $=Q||this._allocateTarget();return this._textureToCubemap(J),this._applyPMREM($),$}_allocateTarget(){let J=this._cubeSize,Q=PK(J,!1,!1),$=Math.log2(J)-IN;for(let W=0;W<=$;W++)Q.texture.mipmaps.push({width:J>>W,height:J>>W});return Q.texture.name="PMREM",Q.texture.isPMREMTexture=!0,Q}_getSourceTarget(J=!1){let Q=this._cubeSize,$=this._sourceTarget;if($===null||$.width!==Q||J&&$.depthBuffer===!1){if($!==null)$.dispose();this._sourceTarget=PK(Q,!0,J)}return this._sourceTarget}_compileMaterial(J){this._boxMesh.material=J,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(J,Q,$){let W=this._boxMesh,Z=this._cubeCamera;W.material=$,Z.renderTarget=J,Z.activeMipmapLevel=Q;let K=J.width>>Q;J.viewport.set(0,0,K,K),Z.update(this._renderer,W),J.viewport.set(0,0,J.width,J.height)}_textureToCubemap(J){let Q;if(J.mapping===O7||J.mapping===g8){if(this._cubemapMaterial===null)this._cubemapMaterial=TK();Q=this._cubemapMaterial,Q.uniforms.flipEnvMap.value=J.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=CK();Q=this._equirectMaterial}Q.uniforms.envMap.value=J,this._renderCube(this._getSourceTarget(),0,Q)}_applyPMREM(J){if(this._ggxMaterial===null)this._ggxMaterial=TN(),this._integrationMaterial=wN();let Q=this._cubeSize,$=J.texture.mipmaps.length-1,W=this._ggxMaterial.uniforms;W.envMap.value=this._sourceTarget.texture;let Z=this._integrationMaterial.uniforms;Z.envMap.value=this._sourceTarget.texture,Z.sourceLod.value=Math.log2(Q/aK);for(let K=0;K<=$;K++){let H=c8.lodToRoughness(K,$);if(K>$-_N)Z.roughness.value=H,this._renderCube(J,K,this._integrationMaterial);else{let Y=H>0?Math.log2(Q)+0.5*Math.log2(6/(oK*Math.pow(H,4)))+0.5:0;W.roughness.value=H,W.lodBias.value=Y,this._renderCube(J,K,this._ggxMaterial)}}}_blur(J,Q){if(this._blurMaterial===null)this._blurMaterial=SN();let $=this._blurMaterial,W=$.uniforms,Z=this._sourceTarget;W.sigma.value=Math.min(Q,Math.PI)/Math.SQRT2,W.envMap.value=Z.texture,this._renderCube(J,0,$),W.envMap.value=J.texture,this._renderCube(Z,0,$)}}function PK(J,Q,$){return new t6(J,{minFilter:y9,generateMipmaps:Q,type:U9,colorSpace:A$,depthBuffer:$})}function v7(J,Q,$){return new A9({name:J,uniforms:Q,vertexShader:m0.cube_vert,fragmentShader:$,side:vJ,blending:Q8,depthTest:!1,depthWrite:!1})}function TN(){return v7("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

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
\t`)}function wN(){return v7("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:aK}},`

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
\t`)}function SN(){return v7("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

\t\t#define SAMPLES ${AN}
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
\t`)}function CK(){return v7("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
\t`)}function TK(){return v7("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float flipEnvMap;

\t\tvoid main() {

\t\t\tgl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

\t\t}
\t`)}function jN(J){let Q=new WeakMap,$=new WeakMap,W=null;function Z(N,q=!1){if(N===null||N===void 0)return null;if(q)return H(N);return K(N)}function K(N){if(N&&N.isTexture){let q=N.mapping;if(q===F6||q===D6)if(Q.has(N)){let R=Q.get(N).texture;return Y(R,N.mapping)}else{let R=N.image;if(R&&R.height>0){let B=new t6(R.height);return B.fromEquirectangularTexture(J,N),Q.set(N,B),N.addEventListener("dispose",U),Y(B.texture,N.mapping)}else return null}}return N}function H(N){if(N&&N.isTexture&&N.isPMREMTexture!==!0){let q=N.mapping,R=q===F6||q===D6,B=q===O7||q===g8;if(R||B){let D=$.get(N),F=D!==void 0?D.texture.pmremVersion:0;if(N.isRenderTargetTexture&&N.pmremVersion!==F){if(W===null)W=new c8(J);return D=R?W.fromEquirectangular(N,D):W.fromCubemap(N,D),D.texture.pmremVersion=N.pmremVersion,$.set(N,D),D.texture}else if(D!==void 0)return D.texture;else{let z=N.image;if(R&&z&&z.height>0||B&&z&&X(z)){if(W===null)W=new c8(J);return D=R?W.fromEquirectangular(N):W.fromCubemap(N),D.texture.pmremVersion=N.pmremVersion,$.set(N,D),N.addEventListener("dispose",G),D.texture}else return null}}}return N}function Y(N,q){if(q===F6)N.mapping=O7;else if(q===D6)N.mapping=g8;return N}function X(N){let q=0,R=6;for(let B=0;B<R;B++)if(N[B]!==void 0)q++;return q===R}function U(N){let q=N.target;q.removeEventListener("dispose",U);let R=Q.get(q);if(R!==void 0)Q.delete(q),R.dispose()}function G(N){let q=N.target;q.removeEventListener("dispose",G);let R=$.get(q);if(R!==void 0)$.delete(q),R.dispose()}function E(){if(Q=new WeakMap,$=new WeakMap,W!==null)W.dispose(),W=null}return{get:Z,dispose:E}}function vN(J){let Q={};function $(W){if(Q[W]!==void 0)return Q[W];let Z=J.getExtension(W);return Q[W]=Z,Z}return{has:function(W){return $(W)!==null},init:function(){$("EXT_color_buffer_float"),$("WEBGL_clip_cull_distance"),$("OES_texture_float_linear"),$("EXT_color_buffer_half_float"),$("WEBGL_multisampled_render_to_texture"),$("WEBGL_render_shared_exponent")},get:function(W){let Z=$(W);if(Z===null)r9("WebGLRenderer: "+W+" extension not supported.");return Z}}}function yN(J,Q,$,W){let Z={},K=new WeakMap,H=new FinalizationRegistry((R)=>delete Z[R]);function Y(R){X(R.target)}function X(R){if(R.index!==null)Q.remove(R.index);for(let D in R.attributes)Q.remove(R.attributes[D]);R.removeEventListener("dispose",Y),delete Z[R.id],H.unregister(R);let B=K.get(R);if(B)Q.remove(B),K.delete(R);if(W.releaseStatesOfGeometry(R),R.isInstancedBufferGeometry===!0)delete R._maxInstanceCount;$.memory.geometries--}function U(R,B){if(Z[B.id]!==void 0)return B;return B.addEventListener("dispose",Y),Z[B.id]=new WeakRef(B),H.register(B,B.id,B),$.memory.geometries++,B}function G(R){let B=R.attributes;for(let D in B)Q.update(B[D],J.ARRAY_BUFFER)}function E(R){let B=R.index,D=R.attributes.position,F=0;if(D===void 0)return;let z=B!==null?B.array.length:D.array.length/3-1,V=new(D.count>=65535?T6:C6)(Math.ceil(z/3)*6,1),_=V.array;if(B!==null){let O=B.array;F=B.version;for(let k=0,w=0;k<z;k+=3){let d=O[k+0],S=O[k+1],T=O[k+2];_[w++]=d,_[w++]=S,_[w++]=S,_[w++]=T,_[w++]=T,_[w++]=d}}else{F=D.version;for(let O=0,k=0;O<z;O+=3){let w=O+0,d=O+1,S=O+2;_[k++]=w,_[k++]=d,_[k++]=d,_[k++]=S,_[k++]=S,_[k++]=w}}V.version=F;let C=K.get(R);if(C)Q.remove(C);K.set(R,V)}function N(R){let B=K.get(R);if(B){let D=R.index;if(D!==null){if(B.version<D.version)E(R)}}else E(R);return K.get(R)}function q(){for(let R in Z){let B=Z[R].deref();if(B!==void 0)X(B)}}return{get:U,update:G,getWireframeAttribute:N,dispose:q}}function fN(J,Q,$){let W;function Z(E){W=E}let K,H;function Y(E){K=E.type,H=E.bytesPerElement}function X(E,N){J.drawElements(W,N,K,E*H),$.update(N,W,1)}function U(E,N,q){if(q===0)return;J.drawElementsInstanced(W,N,K,E*H,q),$.update(N,W,q)}function G(E,N,q){if(q===0)return;Q.get("WEBGL_multi_draw").multiDrawElementsWEBGL(W,N,0,K,E,0,q);let B=0;for(let D=0;D<q;D++)B+=N[D];$.update(B,W,1)}this.setMode=Z,this.setIndex=Y,this.render=X,this.renderInstances=U,this.renderMultiDraw=G}function bN(J){let Q={geometries:0,textures:0},$={frame:0,calls:0,triangles:0,points:0,lines:0};function W(K,H,Y){switch($.calls++,H){case J.TRIANGLES:$.triangles+=Y*(K/3);break;case J.LINES:$.lines+=Y*(K/2);break;case J.LINE_STRIP:$.lines+=Y*(K-1);break;case J.LINE_LOOP:$.lines+=Y*K;break;case J.POINTS:$.points+=Y*K;break;default:f0("WebGLInfo: Unknown draw mode:",H);break}}function Z(){$.calls=0,$.triangles=0,$.points=0,$.lines=0}return{memory:Q,render:$,programs:null,autoReset:!0,reset:Z,update:W}}function hN(J,Q,$){let W=new WeakMap,Z=new NJ;function K(H,Y,X){let U=H.morphTargetInfluences,G=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,E=G!==void 0?G.length:0,N=W.get(Y);if(N===void 0||N.count!==E){let w=function(){O.dispose(),W.delete(Y),Y.removeEventListener("dispose",w)};if(N!==void 0)N.texture.dispose();let q=Y.morphAttributes.position!==void 0,R=Y.morphAttributes.normal!==void 0,B=Y.morphAttributes.color!==void 0,D=Y.morphAttributes.position||[],F=Y.morphAttributes.normal||[],z=Y.morphAttributes.color||[],I=0;if(q===!0)I=1;if(R===!0)I=2;if(B===!0)I=3;let V=Y.attributes.position.count*I,_=1;if(V>Q.maxTextureSize)_=Math.ceil(V/Q.maxTextureSize),V=Q.maxTextureSize;let C=new Float32Array(V*_*4*E),O=new _6(C,V,_,E);O.type=V9,O.needsUpdate=!0;let k=I*4;for(let d=0;d<E;d++){let S=D[d],T=F[d],m=z[d],P=V*_*4*d;for(let x=0;x<S.count;x++){let u=x*k;if(q===!0)Z.fromBufferAttribute(S,x),C[P+u+0]=Z.x,C[P+u+1]=Z.y,C[P+u+2]=Z.z,C[P+u+3]=0;if(R===!0)Z.fromBufferAttribute(T,x),C[P+u+4]=Z.x,C[P+u+5]=Z.y,C[P+u+6]=Z.z,C[P+u+7]=0;if(B===!0)Z.fromBufferAttribute(m,x),C[P+u+8]=Z.x,C[P+u+9]=Z.y,C[P+u+10]=Z.z,C[P+u+11]=m.itemSize===4?Z.w:1}}N={count:E,texture:O,size:new F0(V,_)},W.set(Y,N),Y.addEventListener("dispose",w)}if(H.isInstancedMesh===!0&&H.morphTexture!==null)X.getUniforms().setValue(J,"morphTexture",H.morphTexture,$);else{let q=0;for(let B=0;B<U.length;B++)q+=U[B];let R=Y.morphTargetsRelative?1:1-q;X.getUniforms().setValue(J,"morphTargetBaseInfluence",R),X.getUniforms().setValue(J,"morphTargetInfluences",U)}X.getUniforms().setValue(J,"morphTargetsTexture",N.texture,$),X.getUniforms().setValue(J,"morphTargetsTextureSize",N.size)}return{update:K}}function xN(J,Q,$,W,Z){let K=new WeakMap;function H(U){let G=Z.render.frame,E=U.geometry,N=Q.get(U,E);if(K.get(N)!==G)Q.update(N),K.set(N,G);if(U.isInstancedMesh){if(U.hasEventListener("dispose",X)===!1)U.addEventListener("dispose",X);if(K.get(U)!==G){if($.update(U.instanceMatrix,J.ARRAY_BUFFER),U.instanceColor!==null)$.update(U.instanceColor,J.ARRAY_BUFFER);K.set(U,G)}}if(U.isSkinnedMesh){let q=U.skeleton;if(K.get(q)!==G)q.update(),K.set(q,G)}return N}function Y(){K=new WeakMap}function X(U){let G=U.target;if(G.removeEventListener("dispose",X),W.releaseStatesOfObject(G),$.remove(G.instanceMatrix),G.instanceColor!==null)$.remove(G.instanceColor)}return{update:H,dispose:Y}}var gN={[bQ]:"LINEAR_TONE_MAPPING",[hQ]:"REINHARD_TONE_MAPPING",[xQ]:"CINEON_TONE_MAPPING",[gQ]:"ACES_FILMIC_TONE_MAPPING",[mQ]:"AGX_TONE_MAPPING",[D7]:"NEUTRAL_TONE_MAPPING",[pQ]:"CUSTOM_TONE_MAPPING"};function pN(J,Q,$,W,Z,K){let H=new nJ(Q,$,{type:J,depthBuffer:Z,stencilBuffer:K,samples:W?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),Y=null,X=null,U=null,G=new OJ;G.setAttribute("position",new d0([-1,3,0,-1,-1,0,3,-1,0],3)),G.setAttribute("uv",new d0([0,2,0,0,2,0],2));let E=new c$({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
\t\t\t}`,depthTest:!1,depthWrite:!1}),N=new GJ(G,E),q=new i6(-1,1,1,-1,0,1),R=null,B=null,D=!1,F,z=null,I=[],V=!1;this.setSize=function(_,C){if(H.setSize(_,C),Y!==null)Y.setSize(_,C);if(X!==null)X.setSize(_,C);for(let O=0;O<I.length;O++){let k=I[O];if(k.setSize)k.setSize(_,C)}},this.setEffects=function(_){I=_,V=I.length>0&&I[0].isRenderPass===!0;let{width:C,height:O}=H;if(I.length>0&&Y===null)Y=new nJ(C,O,{type:U9,depthBuffer:!1,stencilBuffer:!1}),X=new nJ(C,O,{type:U9,depthBuffer:!1,stencilBuffer:!1});let k=Z===!0&&I.some((w)=>w.needsDepthTexture===!0);if(k!==(H.depthTexture!==null)){if(k===!0&&U===null){if(U=new x9(C,O),K===!0)U.format=b9,U.type=$8}H.dispose(),H.depthTexture=k?U:null,H.resolveDepthBuffer=k,H.storeMultisampledDepthBuffer=k}for(let w=0;w<I.length;w++){let d=I[w];if(d.setSize)d.setSize(C,O);if(k&&d.needsDepthTexture===!0&&d.setDepthTexture)d.setDepthTexture(U)}},this.begin=function(_,C){if(D)return!1;if(_.toneMapping===X9&&I.length===0)return!1;if(z=C,C!==null){let{width:O,height:k}=C;if(H.width!==O||H.height!==k)this.setSize(O,k)}if(V===!1)_.setRenderTarget(H);return F=_.toneMapping,_.toneMapping=X9,!0},this.hasRenderPass=function(){return V},this.end=function(_,C){_.toneMapping=F,D=!0;let O=H,k=Y;for(let w=0;w<I.length;w++){let d=I[w];if(d.enabled===!1)continue;if(d.render(_,k,O,C),d.needsSwap!==!1)O=k,k=k===Y?X:Y}if(R!==_.outputColorSpace||B!==_.toneMapping){if(R=_.outputColorSpace,B=_.toneMapping,E.defines={},s0.getTransfer(R)===WJ)E.defines.SRGB_TRANSFER="";let w=gN[B];if(w)E.defines[w]="";E.needsUpdate=!0}E.uniforms.tDiffuse.value=O.texture,_.setRenderTarget(z),_.render(N,q),z=null,D=!1},this.isCompositing=function(){return D},this.dispose=function(){if(H.dispose(),Y!==null)Y.dispose();if(X!==null)X.dispose();G.dispose(),E.dispose()}}var rK=new _J,tK=new x9(1,1),eK=new f6(1),JH=new _6,QH=new y$,$H=new v6,wK=[],SK=[],jK=new Float32Array(16),vK=new Float32Array(9),yK=new Float32Array(4);function n8(J,Q,$){let W=J[0];if(W<=0||W>0)return J;let Z=Q*$,K=wK[Z];if(K===void 0)K=new Float32Array(Z),wK[Z]=K;if(Q!==0){W.toArray(K,0);for(let H=1,Y=0;H!==Q;++H)Y+=$,J[H].toArray(K,Y)}return K}function RJ(J,Q){if(J.length!==Q.length)return!1;for(let $=0,W=J.length;$<W;$++)if(J[$]!==Q[$])return!1;return!0}function MJ(J,Q){for(let $=0,W=Q.length;$<W;$++)J[$]=Q[$]}function e6(J,Q){let $=SK[Q];if($===void 0)$=new Int32Array(Q),SK[Q]=$;for(let W=0;W!==Q;++W)$[W]=J.allocateTextureUnit();return $}function mN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1f(this.addr,Q),$[0]=Q}function lN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2f(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(RJ($,Q))return;J.uniform2fv(this.addr,Q),MJ($,Q)}}function dN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3f(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else if(Q.r!==void 0){if($[0]!==Q.r||$[1]!==Q.g||$[2]!==Q.b)J.uniform3f(this.addr,Q.r,Q.g,Q.b),$[0]=Q.r,$[1]=Q.g,$[2]=Q.b}else{if(RJ($,Q))return;J.uniform3fv(this.addr,Q),MJ($,Q)}}function uN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4f(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(RJ($,Q))return;J.uniform4fv(this.addr,Q),MJ($,Q)}}function cN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(RJ($,Q))return;J.uniformMatrix2fv(this.addr,!1,Q),MJ($,Q)}else{if(RJ($,W))return;yK.set(W),J.uniformMatrix2fv(this.addr,!1,yK),MJ($,W)}}function nN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(RJ($,Q))return;J.uniformMatrix3fv(this.addr,!1,Q),MJ($,Q)}else{if(RJ($,W))return;vK.set(W),J.uniformMatrix3fv(this.addr,!1,vK),MJ($,W)}}function sN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(RJ($,Q))return;J.uniformMatrix4fv(this.addr,!1,Q),MJ($,Q)}else{if(RJ($,W))return;jK.set(W),J.uniformMatrix4fv(this.addr,!1,jK),MJ($,W)}}function iN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1i(this.addr,Q),$[0]=Q}function oN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2i(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(RJ($,Q))return;J.uniform2iv(this.addr,Q),MJ($,Q)}}function aN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3i(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(RJ($,Q))return;J.uniform3iv(this.addr,Q),MJ($,Q)}}function rN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4i(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(RJ($,Q))return;J.uniform4iv(this.addr,Q),MJ($,Q)}}function tN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1ui(this.addr,Q),$[0]=Q}function eN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2ui(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(RJ($,Q))return;J.uniform2uiv(this.addr,Q),MJ($,Q)}}function JG(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3ui(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(RJ($,Q))return;J.uniform3uiv(this.addr,Q),MJ($,Q)}}function QG(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4ui(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(RJ($,Q))return;J.uniform4uiv(this.addr,Q),MJ($,Q)}}function JQ(J){if(J.version===0)J.compareFunction=T$,J.needsUpdate=!0;return J}function $G(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;let K;if(this.type===J.SAMPLER_2D_SHADOW)K=JQ(tK);else K=rK;$.setTexture2D(Q||K,Z)}function WG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;$.setTexture3D(Q||QH,Z)}function ZG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;let K;if(this.type===J.SAMPLER_CUBE_SHADOW)K=JQ(eK);else K=$H;$.setTextureCube(Q||K,Z)}function KG(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;$.setTexture2DArray(Q||JH,Z)}function HG(J){switch(J){case 5126:return mN;case 35664:return lN;case 35665:return dN;case 35666:return uN;case 35674:return cN;case 35675:return nN;case 35676:return sN;case 5124:case 35670:return iN;case 35667:case 35671:return oN;case 35668:case 35672:return aN;case 35669:case 35673:return rN;case 5125:return tN;case 36294:return eN;case 36295:return JG;case 36296:return QG;case 35678:case 36198:case 36298:case 36306:case 35682:return $G;case 35679:case 36299:case 36307:return WG;case 35680:case 36300:case 36308:case 36293:return ZG;case 36289:case 36303:case 36311:case 36292:return KG}}function YG(J,Q){J.uniform1fv(this.addr,Q)}function XG(J,Q){let $=n8(Q,this.size,2);J.uniform2fv(this.addr,$)}function UG(J,Q){let $=n8(Q,this.size,3);J.uniform3fv(this.addr,$)}function NG(J,Q){let $=n8(Q,this.size,4);J.uniform4fv(this.addr,$)}function GG(J,Q){let $=n8(Q,this.size,4);J.uniformMatrix2fv(this.addr,!1,$)}function EG(J,Q){let $=n8(Q,this.size,9);J.uniformMatrix3fv(this.addr,!1,$)}function qG(J,Q){let $=n8(Q,this.size,16);J.uniformMatrix4fv(this.addr,!1,$)}function FG(J,Q){J.uniform1iv(this.addr,Q)}function DG(J,Q){J.uniform2iv(this.addr,Q)}function OG(J,Q){J.uniform3iv(this.addr,Q)}function RG(J,Q){J.uniform4iv(this.addr,Q)}function MG(J,Q){J.uniform1uiv(this.addr,Q)}function LG(J,Q){J.uniform2uiv(this.addr,Q)}function VG(J,Q){J.uniform3uiv(this.addr,Q)}function kG(J,Q){J.uniform4uiv(this.addr,Q)}function BG(J,Q,$){let W=this.cache,Z=Q.length,K=e6($,Z);if(!RJ(W,K))J.uniform1iv(this.addr,K),MJ(W,K);let H;if(this.type===J.SAMPLER_2D_SHADOW)H=JQ(tK);else H=rK;for(let Y=0;Y!==Z;++Y)$.setTexture2D(Q[Y]||H,K[Y])}function zG(J,Q,$){let W=this.cache,Z=Q.length,K=e6($,Z);if(!RJ(W,K))J.uniform1iv(this.addr,K),MJ(W,K);for(let H=0;H!==Z;++H)$.setTexture3D(Q[H]||QH,K[H])}function IG(J,Q,$){let W=this.cache,Z=Q.length,K=e6($,Z);if(!RJ(W,K))J.uniform1iv(this.addr,K),MJ(W,K);let H;if(this.type===J.SAMPLER_CUBE_SHADOW)H=JQ(eK);else H=$H;for(let Y=0;Y!==Z;++Y)$.setTextureCube(Q[Y]||H,K[Y])}function AG(J,Q,$){let W=this.cache,Z=Q.length,K=e6($,Z);if(!RJ(W,K))J.uniform1iv(this.addr,K),MJ(W,K);for(let H=0;H!==Z;++H)$.setTexture2DArray(Q[H]||JH,K[H])}function _G(J){switch(J){case 5126:return YG;case 35664:return XG;case 35665:return UG;case 35666:return NG;case 35674:return GG;case 35675:return EG;case 35676:return qG;case 5124:case 35670:return FG;case 35667:case 35671:return DG;case 35668:case 35672:return OG;case 35669:case 35673:return RG;case 5125:return MG;case 36294:return LG;case 36295:return VG;case 36296:return kG;case 35678:case 36198:case 36298:case 36306:case 35682:return BG;case 35679:case 36299:case 36307:return zG;case 35680:case 36300:case 36308:case 36293:return IG;case 36289:case 36303:case 36311:case 36292:return AG}}class WH{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.setValue=HG(Q.type)}}class ZH{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.size=Q.size,this.setValue=_G(Q.type)}}class KH{constructor(J){this.id=J,this.seq=[],this.map={}}setValue(J,Q,$){let W=this.seq;for(let Z=0,K=W.length;Z!==K;++Z){let H=W[Z];H.setValue(J,Q[H.id],$)}}}var XW=/(\w+)(\])?(\[|\.)?/g;function fK(J,Q){J.seq.push(Q),J.map[Q.id]=Q}function PG(J,Q,$){let W=J.name,Z=W.length;XW.lastIndex=0;while(!0){let K=XW.exec(W),H=XW.lastIndex,Y=K[1],X=K[2]==="]",U=K[3];if(X)Y=Y|0;if(U===void 0||U==="["&&H+2===Z){fK($,U===void 0?new WH(Y,J,Q):new ZH(Y,J,Q));break}else{let E=$.map[Y];if(E===void 0)E=new KH(Y),fK($,E);$=E}}}class j7{constructor(J,Q){this.seq=[],this.map={};let $=J.getProgramParameter(Q,J.ACTIVE_UNIFORMS);for(let K=0;K<$;++K){let H=J.getActiveUniform(Q,K),Y=J.getUniformLocation(Q,H.name);PG(H,Y,this)}let W=[],Z=[];for(let K of this.seq)if(K.type===J.SAMPLER_2D_SHADOW||K.type===J.SAMPLER_CUBE_SHADOW||K.type===J.SAMPLER_2D_ARRAY_SHADOW)W.push(K);else Z.push(K);if(W.length>0)this.seq=W.concat(Z)}setValue(J,Q,$,W){let Z=this.map[Q];if(Z!==void 0)Z.setValue(J,$,W)}setOptional(J,Q,$){let W=Q[$];if(W!==void 0)this.setValue(J,$,W)}static upload(J,Q,$,W){for(let Z=0,K=Q.length;Z!==K;++Z){let H=Q[Z],Y=$[H.id];if(Y.needsUpdate!==!1)H.setValue(J,Y.value,W)}}static seqWithValue(J,Q){let $=[];for(let W=0,Z=J.length;W!==Z;++W){let K=J[W];if(K.id in Q)$.push(K)}return $}}function bK(J,Q,$){let W=J.createShader(Q);return J.shaderSource(W,$),J.compileShader(W),W}var CG=37297,TG=0;function wG(J,Q){let $=J.split(`
`),W=[],Z=Math.max(Q-6,0),K=Math.min(Q+6,$.length);for(let H=Z;H<K;H++){let Y=H+1;W.push(`${Y===Q?">":" "} ${Y}: ${$[H]}`)}return W.join(`
`)}var hK=new h0;function SG(J){s0._getMatrix(hK,s0.workingColorSpace,J);let Q=`mat3( ${hK.elements.map(($)=>$.toFixed(4))} )`;switch(s0.getTransfer(J)){case _$:return[Q,"LinearTransferOETF"];case WJ:return[Q,"sRGBTransferOETF"];default:return v0("WebGLProgram: Unsupported color space: ",J),[Q,"LinearTransferOETF"]}}function xK(J,Q,$){let W=J.getShaderParameter(Q,J.COMPILE_STATUS),K=(J.getShaderInfoLog(Q)||"").trim();if(W&&K==="")return"";let H=/ERROR: 0:(\d+)/.exec(K);if(H){let Y=parseInt(H[1]);return $.toUpperCase()+`

`+K+`

`+wG(J.getShaderSource(Q),Y)}else return K}function jG(J,Q){let $=SG(Q);return[`vec4 ${J}( vec4 value ) {`,`\treturn ${$[1]}( vec4( ${$[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var vG={[bQ]:"Linear",[hQ]:"Reinhard",[xQ]:"Cineon",[gQ]:"ACESFilmic",[mQ]:"AgX",[D7]:"Neutral",[pQ]:"Custom"};function yG(J,Q){let $=vG[Q];if($===void 0)return v0("WebGLProgram: Unsupported toneMapping:",Q),"vec3 "+J+"( vec3 color ) { return LinearToneMapping( color ); }";return"vec3 "+J+"( vec3 color ) { return "+$+"ToneMapping( color ); }"}var r6=new y;function fG(){s0.getLuminanceCoefficients(r6);let J=r6.x.toFixed(4),Q=r6.y.toFixed(4),$=r6.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`\tconst vec3 weights = vec3( ${J}, ${Q}, ${$} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function bG(J){return[J.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",J.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(S7).join(`
`)}function hG(J){let Q=[];for(let $ in J){let W=J[$];if(W===!1)continue;Q.push("#define "+$+" "+W)}return Q.join(`
`)}function xG(J,Q){let $={},W=J.getProgramParameter(Q,J.ACTIVE_ATTRIBUTES);for(let Z=0;Z<W;Z++){let K=J.getActiveAttrib(Q,Z),H=K.name,Y=1;if(K.type===J.FLOAT_MAT2)Y=2;if(K.type===J.FLOAT_MAT3)Y=3;if(K.type===J.FLOAT_MAT4)Y=4;$[H]={type:K.type,location:J.getAttribLocation(Q,H),locationSize:Y}}return $}function S7(J){return J!==""}function gK(J,Q){let $=Q.numSpotLightShadows+Q.numSpotLightMaps-Q.numSpotLightShadowsWithMaps;return J.replace(/NUM_SUN_LIGHTS/g,Q.numSunLights).replace(/NUM_DIR_LIGHTS/g,Q.numDirLights).replace(/NUM_SPOT_LIGHTS/g,Q.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,Q.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,$).replace(/NUM_RECT_AREA_LIGHTS/g,Q.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,Q.numPointLights).replace(/NUM_HEMI_LIGHTS/g,Q.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,Q.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,Q.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,Q.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,Q.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,Q.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,Q.numLightProbeGrids)}function pK(J,Q){return J.replace(/NUM_CLIPPING_PLANES/g,Q.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,Q.numClippingPlanes-Q.numClipIntersection)}var gG=/^[ \t]*#include +<([\w\d./]+)>/gm;function NW(J){return J.replace(gG,pG)}function pG(J,Q){let $=m0[Q];if($===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+Q+">");return NW($)}var mG=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mK(J){return J.replace(mG,lG)}function lG(J,Q,$,W){let Z="";for(let K=parseInt(Q);K<parseInt($);K++)Z+=W.replace(/\[\s*i\s*\]/g,"[ "+K+" ]").replace(/UNROLLED_LOOP_INDEX/g,K);return Z}function lK(J){let Q=`precision ${J.precision} float;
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
#define LOW_PRECISION`;return Q}var dG={[J8]:"SHADOWMAP_TYPE_PCF",[b8]:"SHADOWMAP_TYPE_VSM"};function uG(J){return dG[J.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var cG={[g8]:"ENVMAP_MODE_REFRACTION"};function nG(J){if(J.envMap===!1)return"ENVMAP_MODE_REFLECTION";return cG[J.envMapMode]||"ENVMAP_MODE_REFLECTION"}var sG={[mZ]:"ENVMAP_BLENDING_MULTIPLY",[lZ]:"ENVMAP_BLENDING_MIX",[dZ]:"ENVMAP_BLENDING_ADD"};function iG(J){if(J.envMap===!1)return"ENVMAP_BLENDING_NONE";return sG[J.combine]||"ENVMAP_BLENDING_NONE"}function oG(J,Q,$,W){let Z=J.getContext(),K=$.defines,H=$.vertexShader,Y=$.fragmentShader,X=uG($),U=$.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",G=nG($),E=iG($),N=bG($),q=hG(K),R=Z.createProgram(),B,D,F=$.glslVersion?"#version "+$.glslVersion+`
`:"";if($.isRawShaderMaterial){if(B=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q].filter(S7).join(`
`),B.length>0)B+=`
`;if(D=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q].filter(S7).join(`
`),D.length>0)D+=`
`}else B=[lK($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q,$.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",$.batching?"#define USE_BATCHING":"",$.batchingColor?"#define USE_BATCHING_COLOR":"",$.instancing?"#define USE_INSTANCING":"",$.instancingColor?"#define USE_INSTANCING_COLOR":"",$.instancingMorph?"#define USE_INSTANCING_MORPH":"",$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.map?"#define USE_MAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+G:"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.displacementMap?"#define USE_DISPLACEMENTMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.mapUv?"#define MAP_UV "+$.mapUv:"",$.alphaMapUv?"#define ALPHAMAP_UV "+$.alphaMapUv:"",$.lightMapUv?"#define LIGHTMAP_UV "+$.lightMapUv:"",$.aoMapUv?"#define AOMAP_UV "+$.aoMapUv:"",$.emissiveMapUv?"#define EMISSIVEMAP_UV "+$.emissiveMapUv:"",$.bumpMapUv?"#define BUMPMAP_UV "+$.bumpMapUv:"",$.normalMapUv?"#define NORMALMAP_UV "+$.normalMapUv:"",$.displacementMapUv?"#define DISPLACEMENTMAP_UV "+$.displacementMapUv:"",$.metalnessMapUv?"#define METALNESSMAP_UV "+$.metalnessMapUv:"",$.roughnessMapUv?"#define ROUGHNESSMAP_UV "+$.roughnessMapUv:"",$.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+$.anisotropyMapUv:"",$.clearcoatMapUv?"#define CLEARCOATMAP_UV "+$.clearcoatMapUv:"",$.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+$.clearcoatNormalMapUv:"",$.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+$.clearcoatRoughnessMapUv:"",$.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+$.diffuseRoughnessMapUv:"",$.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+$.iridescenceMapUv:"",$.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+$.iridescenceThicknessMapUv:"",$.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+$.sheenColorMapUv:"",$.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+$.sheenRoughnessMapUv:"",$.specularMapUv?"#define SPECULARMAP_UV "+$.specularMapUv:"",$.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+$.specularColorMapUv:"",$.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+$.specularIntensityMapUv:"",$.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+$.transmissionMapUv:"",$.thicknessMapUv?"#define THICKNESSMAP_UV "+$.thicknessMapUv:"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexNormals?"#define HAS_NORMAL":"",$.vertexColors?"#define USE_COLOR":"",$.vertexAlphas?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.flatShading?"#define FLAT_SHADED":"",$.skinning?"#define USE_SKINNING":"",$.morphTargets?"#define USE_MORPHTARGETS":"",$.morphNormals&&$.flatShading===!1?"#define USE_MORPHNORMALS":"",$.morphColors?"#define USE_MORPHCOLORS":"",$.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+$.morphTextureStride:"",$.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+$.morphTargetsCount:"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+X:"",$.sizeAttenuation?"#define USE_SIZEATTENUATION":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(S7).join(`
`),D=[lK($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q,$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",$.map?"#define USE_MAP":"",$.matcap?"#define USE_MATCAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+U:"",$.envMap?"#define "+G:"",$.envMap?"#define "+E:"",$.envMapPMREM?"#define ENVMAP_MAX_LOD "+$.envMapMaxLod+".0":"",$.envMapPMREM?"#define ENVMAP_SIZE "+$.envMapSize+".0":"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoat?"#define USE_CLEARCOAT":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.dispersion?"#define USE_DISPERSION":"",$.retroreflection?"#define USE_RETROREFLECTION":"",$.iridescence?"#define USE_IRIDESCENCE":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaTest?"#define USE_ALPHATEST":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.sheen?"#define USE_SHEEN":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexColors||$.instancingColor?"#define USE_COLOR":"",$.vertexAlphas||$.batchingColor?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.gradientMap?"#define USE_GRADIENTMAP":"",$.flatShading?"#define FLAT_SHADED":"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+X:"",$.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",$.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",$.toneMapping!==X9?"#define TONE_MAPPING":"",$.toneMapping!==X9?m0.tonemapping_pars_fragment:"",$.toneMapping!==X9?yG("toneMapping",$.toneMapping):"",$.dithering?"#define DITHERING":"",$.opaque?"#define OPAQUE":"",m0.colorspace_pars_fragment,jG("linearToOutputTexel",$.outputColorSpace),fG(),$.useDepthPacking?"#define DEPTH_PACKING "+$.depthPacking:"",`
`].filter(S7).join(`
`);if(H=NW(H),H=gK(H,$),H=pK(H,$),Y=NW(Y),Y=gK(Y,$),Y=pK(Y,$),H=mK(H),Y=mK(Y),$.isRawShaderMaterial!==!0)F=`#version 300 es
`,B=[N,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+B,D=["#define varying in",$.glslVersion===w$?"":"layout(location = 0) out highp vec4 pc_fragColor;",$.glslVersion===w$?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+D;let z=F+B+H,I=F+D+Y,V=bK(Z,Z.VERTEX_SHADER,z),_=bK(Z,Z.FRAGMENT_SHADER,I);if(Z.attachShader(R,V),Z.attachShader(R,_),$.index0AttributeName!==void 0)Z.bindAttribLocation(R,0,$.index0AttributeName);else if($.hasPositionAttribute===!0)Z.bindAttribLocation(R,0,"position");Z.linkProgram(R);function C(d){if(J.debug.checkShaderErrors){let S=Z.getProgramInfoLog(R)||"",T=Z.getShaderInfoLog(V)||"",m=Z.getShaderInfoLog(_)||"",P=S.trim(),x=T.trim(),u=m.trim(),b=!0,$0=!0;if(Z.getProgramParameter(R,Z.LINK_STATUS)===!1)if(b=!1,typeof J.debug.onShaderError==="function")J.debug.onShaderError(Z,R,V,_);else{let c=xK(Z,V,"vertex"),r=xK(Z,_,"fragment");f0("WebGLProgram: Shader Error "+Z.getError()+" - VALIDATE_STATUS "+Z.getProgramParameter(R,Z.VALIDATE_STATUS)+`

Material Name: `+d.name+`
Material Type: `+d.type+`

Program Info Log: `+P+`
`+c+`
`+r)}else if(P!=="")v0("WebGLProgram: Program Info Log:",P);else if(x===""||u==="")$0=!1;if($0)d.diagnostics={runnable:b,programLog:P,vertexShader:{log:x,prefix:B},fragmentShader:{log:u,prefix:D}}}Z.deleteShader(V),Z.deleteShader(_),O=new j7(Z,R),k=xG(Z,R)}let O;this.getUniforms=function(){if(O===void 0)C(this);return O};let k;this.getAttributes=function(){if(k===void 0)C(this);return k};let w=$.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(w===!1)w=Z.getProgramParameter(R,CG);return w},this.destroy=function(){W.releaseStatesOfProgram(this),Z.deleteProgram(R),this.program=void 0},this.type=$.shaderType,this.name=$.shaderName,this.id=TG++,this.cacheKey=Q,this.usedTimes=1,this.program=R,this.vertexShader=V,this.fragmentShader=_,this}var aG=0;class HH{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(J,Q,$){let W=this._getShaderCacheForMaterial(J);if(W.has(Q)===!1)W.add(Q),Q.usedTimes++;if(W.has($)===!1)W.add($),$.usedTimes++;return this}remove(J){let Q=this.materialCache.get(J);for(let $ of Q)if($.usedTimes--,$.usedTimes===0)this.shaderCache.delete($.code);return this.materialCache.delete(J),this}getVertexShaderStage(J){return this._getShaderStage(J.vertexShader)}getFragmentShaderStage(J){return this._getShaderStage(J.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(J){let Q=this.materialCache,$=Q.get(J);if($===void 0)$=new Set,Q.set(J,$);return $}_getShaderStage(J){let Q=this.shaderCache,$=Q.get(J);if($===void 0)$=new YH(J),Q.set(J,$);return $}}class YH{constructor(J){this.id=aG++,this.code=J,this.usedTimes=0}}function rG(J){return J===W8||J===B6||J===z6}function tG(J,Q,$,W,Z,K){let H=new P6,Y=new HH,X=new Set,U=[],G=new Map,E=W.logarithmicDepthBuffer,N={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function q(O){if(X.add(O),O===0)return"uv";return`uv${O}`}function R(O,k,w,d,S,T){let m=d.fog,P=S.geometry,x=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?d.environment:null,u=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,b=Q.get(O.envMap||x,u),$0=N[O.type],c=W.precision;if(O.precision!==null){if(c=W.getMaxPrecision(O.precision),c!==O.precision)v0("WebGLProgram.getParameters:",O.precision,"not supported, using",c,"instead.")}let r=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,a=r!==void 0?r.length:0,s=0;if(P.morphAttributes.position!==void 0)s=1;if(P.morphAttributes.normal!==void 0)s=2;if(P.morphAttributes.color!==void 0)s=3;let h,J0,X0,V0;if($0){let M0=G9[$0];h=M0.vertexShader,J0=M0.fragmentShader}else{h=O.vertexShader,J0=O.fragmentShader;let M0=Y.getVertexShaderStage(O),QJ=Y.getFragmentShaderStage(O);Y.update(O,M0,QJ),X0=M0.id,V0=QJ.id}let k0=J.getRenderTarget(),E0=J.state.buffers.depth.getReversed(),S0=S.isInstancedMesh===!0,y0=S.isBatchedMesh===!0,T0=!!O.map,u0=!!O.matcap,_0=!!b,i0=_0&&b.isPMREMTexture===!0,t0=!!O.aoMap,EJ=!!O.lightMap,LJ=!!O.bumpMap&&O.wireframe===!1,ZJ=!!O.normalMap,YJ=!!O.displacementMap,VJ=!!O.emissiveMap,xJ=!!O.metalnessMap,oJ=!!O.roughnessMap,f=O.anisotropy>0,aJ=O.clearcoat>0,JJ=O.diffuseRoughness>0,kJ=O.dispersion>0,D0=O.retroreflectivity>0,KJ=O.iridescence>0,j0=O.sheen>0,x0=O.transmission>0,PJ=f&&!!O.anisotropyMap,A=aJ&&!!O.clearcoatMap,M=aJ&&!!O.clearcoatNormalMap,g=aJ&&!!O.clearcoatRoughnessMap,W0=JJ&&!!O.diffuseRoughnessMap,Q0=KJ&&!!O.iridescenceMap,H0=KJ&&!!O.iridescenceThicknessMap,N0=j0&&!!O.sheenColorMap,i=j0&&!!O.sheenRoughnessMap,e=!!O.specularMap,Y0=!!O.specularColorMap,j=!!O.specularIntensityMap,t=x0&&!!O.transmissionMap,o=x0&&!!O.thicknessMap,Z0=!!O.gradientMap,K0=!!O.alphaMap,q0=O.alphaTest>0,C0=!!O.alphaHash,P0=!!O.extensions,R0=X9;if(O.toneMapped){if(k0===null||k0.isXRRenderTarget===!0)R0=J.toneMapping}let w0=i0?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,p0={shaderID:$0,shaderType:O.type,shaderName:O.name,vertexShader:h,fragmentShader:J0,defines:O.defines,customVertexShaderID:X0,customFragmentShaderID:V0,isRawShaderMaterial:O.isRawShaderMaterial===!0,glslVersion:O.glslVersion,precision:c,batching:y0,batchingColor:y0&&S._colorsTexture!==null,instancing:S0,instancingColor:S0&&S.instanceColor!==null,instancingMorph:S0&&S.morphTexture!==null,outputColorSpace:k0===null?J.outputColorSpace:k0.isXRRenderTarget===!0?k0.texture.colorSpace:s0.workingColorSpace,alphaToCoverage:!!O.alphaToCoverage,map:T0,matcap:u0,envMap:_0,envMapMode:_0&&b.mapping,envMapPMREM:i0,envMapMaxLod:i0?w0.length-1:null,envMapSize:i0?w0[0].width:null,aoMap:t0,lightMap:EJ,bumpMap:LJ,normalMap:ZJ,displacementMap:YJ,emissiveMap:VJ,normalMapObjectSpace:ZJ&&O.normalMapType===eZ,normalMapTangentSpace:ZJ&&O.normalMapType===I$,packedNormalMap:ZJ&&O.normalMapType===I$&&rG(O.normalMap.format),metalnessMap:xJ,roughnessMap:oJ,anisotropy:f,anisotropyMap:PJ,clearcoat:aJ,clearcoatMap:A,clearcoatNormalMap:M,clearcoatRoughnessMap:g,diffuseRoughness:JJ,diffuseRoughnessMap:W0,dispersion:kJ,retroreflection:D0,iridescence:KJ,iridescenceMap:Q0,iridescenceThicknessMap:H0,sheen:j0,sheenColorMap:N0,sheenRoughnessMap:i,specularMap:e,specularColorMap:Y0,specularIntensityMap:j,transmission:x0,transmissionMap:t,thicknessMap:o,gradientMap:Z0,opaque:O.transparent===!1&&O.blending===F7&&O.alphaToCoverage===!1,alphaMap:K0,alphaTest:q0,alphaHash:C0,combine:O.combine,mapUv:T0&&q(O.map.channel),aoMapUv:t0&&q(O.aoMap.channel),lightMapUv:EJ&&q(O.lightMap.channel),bumpMapUv:LJ&&q(O.bumpMap.channel),normalMapUv:ZJ&&q(O.normalMap.channel),displacementMapUv:YJ&&q(O.displacementMap.channel),emissiveMapUv:VJ&&q(O.emissiveMap.channel),metalnessMapUv:xJ&&q(O.metalnessMap.channel),roughnessMapUv:oJ&&q(O.roughnessMap.channel),anisotropyMapUv:PJ&&q(O.anisotropyMap.channel),clearcoatMapUv:A&&q(O.clearcoatMap.channel),clearcoatNormalMapUv:M&&q(O.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:g&&q(O.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:W0&&q(O.diffuseRoughnessMap.channel),iridescenceMapUv:Q0&&q(O.iridescenceMap.channel),iridescenceThicknessMapUv:H0&&q(O.iridescenceThicknessMap.channel),sheenColorMapUv:N0&&q(O.sheenColorMap.channel),sheenRoughnessMapUv:i&&q(O.sheenRoughnessMap.channel),specularMapUv:e&&q(O.specularMap.channel),specularColorMapUv:Y0&&q(O.specularColorMap.channel),specularIntensityMapUv:j&&q(O.specularIntensityMap.channel),transmissionMapUv:t&&q(O.transmissionMap.channel),thicknessMapUv:o&&q(O.thicknessMap.channel),alphaMapUv:K0&&q(O.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(ZJ||f),vertexNormals:!!P.attributes.normal,vertexColors:O.vertexColors,vertexAlphas:O.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!P.attributes.uv&&(T0||K0),fog:!!m,useFog:O.fog===!0,fogExp2:!!m&&m.isFogExp2,flatShading:O.wireframe===!1&&(O.flatShading===!0||P.attributes.normal===void 0&&ZJ===!1&&(O.isMeshLambertMaterial||O.isMeshPhongMaterial||O.isMeshStandardMaterial||O.isMeshPhysicalMaterial)),sizeAttenuation:O.sizeAttenuation===!0,logarithmicDepthBuffer:E,reversedDepthBuffer:E0,skinning:S.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:a,morphTextureStride:s,numSunLights:k.sun.length,numDirLights:k.directional.length,numPointLights:k.point.length,numSpotLights:k.spot.length,numSpotLightMaps:k.spotLightMap.length,numRectAreaLights:k.rectArea.length,numHemiLights:k.hemi.length,numSunLightShadows:k.sunShadowMap.length,numDirLightShadows:k.directionalShadowMap.length,numPointLightShadows:k.pointShadowMap.length,numSpotLightShadows:k.spotShadowMap.length,numSpotLightShadowsWithMaps:k.numSpotLightShadowsWithMaps,numLightProbes:k.numLightProbes,numLightProbeGrids:T.filter((M0)=>M0.texture!==null).length,numClippingPlanes:K.numPlanes,numClipIntersection:K.numIntersection,dithering:O.dithering,shadowMapEnabled:J.shadowMap.enabled&&w.length>0,shadowMapType:J.shadowMap.type,toneMapping:R0,decodeVideoTexture:T0&&O.map.isVideoTexture===!0&&s0.getTransfer(O.map.colorSpace)===WJ,decodeVideoTextureEmissive:VJ&&O.emissiveMap.isVideoTexture===!0&&s0.getTransfer(O.emissiveMap.colorSpace)===WJ,premultipliedAlpha:O.premultipliedAlpha,doubleSided:O.side===dJ,flipSided:O.side===vJ,useDepthPacking:O.depthPacking>=0,depthPacking:O.depthPacking||0,index0AttributeName:O.index0AttributeName,extensionClipCullDistance:P0&&O.extensions.clipCullDistance===!0&&$.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(P0&&O.extensions.multiDraw===!0||y0)&&$.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:$.has("KHR_parallel_shader_compile"),customProgramCacheKey:O.customProgramCacheKey()};return p0.vertexUv1s=X.has(1),p0.vertexUv2s=X.has(2),p0.vertexUv3s=X.has(3),X.clear(),p0}function B(O){let k=[];if(O.shaderID)k.push(O.shaderID);else k.push(O.customVertexShaderID),k.push(O.customFragmentShaderID);if(O.defines!==void 0)for(let w in O.defines)k.push(w),k.push(O.defines[w]);if(O.isRawShaderMaterial===!1)D(k,O),F(k,O),k.push(J.outputColorSpace);return k.push(O.customProgramCacheKey),k.join()}function D(O,k){O.push(k.precision),O.push(k.outputColorSpace),O.push(k.envMapMode),O.push(k.envMapPMREM),O.push(k.envMapMaxLod),O.push(k.envMapSize),O.push(k.mapUv),O.push(k.alphaMapUv),O.push(k.lightMapUv),O.push(k.aoMapUv),O.push(k.bumpMapUv),O.push(k.normalMapUv),O.push(k.displacementMapUv),O.push(k.emissiveMapUv),O.push(k.metalnessMapUv),O.push(k.roughnessMapUv),O.push(k.anisotropyMapUv),O.push(k.clearcoatMapUv),O.push(k.clearcoatNormalMapUv),O.push(k.clearcoatRoughnessMapUv),O.push(k.diffuseRoughnessMapUv),O.push(k.iridescenceMapUv),O.push(k.iridescenceThicknessMapUv),O.push(k.sheenColorMapUv),O.push(k.sheenRoughnessMapUv),O.push(k.specularMapUv),O.push(k.specularColorMapUv),O.push(k.specularIntensityMapUv),O.push(k.transmissionMapUv),O.push(k.thicknessMapUv),O.push(k.combine),O.push(k.fogExp2),O.push(k.sizeAttenuation),O.push(k.morphTargetsCount),O.push(k.numSunLights),O.push(k.numDirLights),O.push(k.numPointLights),O.push(k.numSpotLights),O.push(k.numSpotLightMaps),O.push(k.numHemiLights),O.push(k.numRectAreaLights),O.push(k.numSunLightShadows),O.push(k.numDirLightShadows),O.push(k.numPointLightShadows),O.push(k.numSpotLightShadows),O.push(k.numSpotLightShadowsWithMaps),O.push(k.numLightProbes),O.push(k.numLightProbeGrids),O.push(k.shadowMapType),O.push(k.toneMapping),O.push(k.numClippingPlanes),O.push(k.numClipIntersection),O.push(k.depthPacking)}function F(O,k){if(H.disableAll(),k.instancing)H.enable(0);if(k.instancingColor)H.enable(1);if(k.instancingMorph)H.enable(2);if(k.matcap)H.enable(3);if(k.envMap)H.enable(4);if(k.normalMapObjectSpace)H.enable(5);if(k.normalMapTangentSpace)H.enable(6);if(k.clearcoat)H.enable(7);if(k.iridescence)H.enable(8);if(k.alphaTest)H.enable(9);if(k.vertexColors)H.enable(10);if(k.vertexAlphas)H.enable(11);if(k.vertexUv1s)H.enable(12);if(k.vertexUv2s)H.enable(13);if(k.vertexUv3s)H.enable(14);if(k.vertexTangents)H.enable(15);if(k.anisotropy)H.enable(16);if(k.alphaHash)H.enable(17);if(k.batching)H.enable(18);if(k.dispersion)H.enable(19);if(k.retroreflection)H.enable(24);if(k.diffuseRoughness)H.enable(25);if(k.batchingColor)H.enable(20);if(k.gradientMap)H.enable(21);if(k.packedNormalMap)H.enable(22);if(k.vertexNormals)H.enable(23);if(O.push(H.mask),H.disableAll(),k.fog)H.enable(0);if(k.useFog)H.enable(1);if(k.flatShading)H.enable(2);if(k.logarithmicDepthBuffer)H.enable(3);if(k.reversedDepthBuffer)H.enable(4);if(k.skinning)H.enable(5);if(k.morphTargets)H.enable(6);if(k.morphNormals)H.enable(7);if(k.morphColors)H.enable(8);if(k.premultipliedAlpha)H.enable(9);if(k.shadowMapEnabled)H.enable(10);if(k.doubleSided)H.enable(11);if(k.flipSided)H.enable(12);if(k.useDepthPacking)H.enable(13);if(k.dithering)H.enable(14);if(k.transmission)H.enable(15);if(k.sheen)H.enable(16);if(k.opaque)H.enable(17);if(k.pointsUvs)H.enable(18);if(k.decodeVideoTexture)H.enable(19);if(k.decodeVideoTextureEmissive)H.enable(20);if(k.alphaToCoverage)H.enable(21);if(k.numLightProbeGrids>0)H.enable(22);if(k.hasPositionAttribute)H.enable(23);O.push(H.mask)}function z(O){let k=N[O.type],w;if(k){let d=G9[k];w=LK.clone(d.uniforms)}else w=O.uniforms;return w}function I(O,k){let w=G.get(k);if(w!==void 0)++w.usedTimes;else w=new oG(J,k,O,Z),U.push(w),G.set(k,w);return w}function V(O){if(--O.usedTimes===0){let k=U.indexOf(O);U[k]=U[U.length-1],U.pop(),G.delete(O.cacheKey),O.destroy()}}function _(O){Y.remove(O)}function C(){Y.dispose()}return{getParameters:R,getProgramCacheKey:B,getUniforms:z,acquireProgram:I,releaseProgram:V,releaseShaderCache:_,programs:U,dispose:C}}function eG(){let J=new WeakMap;function Q(H){return J.has(H)}function $(H){let Y=J.get(H);if(Y===void 0)Y={},J.set(H,Y);return Y}function W(H){J.delete(H)}function Z(H,Y,X){J.get(H)[Y]=X}function K(){J=new WeakMap}return{has:Q,get:$,remove:W,update:Z,dispose:K}}function J5(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.material.id!==Q.material.id)return J.material.id-Q.material.id;else if(J.materialVariant!==Q.materialVariant)return J.materialVariant-Q.materialVariant;else if(J.z!==Q.z)return J.z-Q.z;else return J.id-Q.id}function dK(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.z!==Q.z)return Q.z-J.z;else return J.id-Q.id}function uK(){let J=[],Q=0,$=[],W=[],Z=[];function K(){Q=0,$.length=0,W.length=0,Z.length=0}function H(N){let q=0;if(N.isInstancedMesh)q+=2;if(N.isSkinnedMesh)q+=1;return q}function Y(N,q,R,B,D,F){let z=J[Q];if(z===void 0)z={id:N.id,object:N,geometry:q,material:R,materialVariant:H(N),groupOrder:B,renderOrder:N.renderOrder,z:D,group:F},J[Q]=z;else z.id=N.id,z.object=N,z.geometry=q,z.material=R,z.materialVariant=H(N),z.groupOrder=B,z.renderOrder=N.renderOrder,z.z=D,z.group=F;return Q++,z}function X(N,q,R,B,D,F,z){if(z.reversedDepth===!0)D=-D;let I=Y(N,q,R,B,D,F);if(R.transmission>0)W.push(I);else if(R.transparent===!0)Z.push(I);else $.push(I)}function U(N,q,R,B,D,F){let z=Y(N,q,R,B,D,F);if(R.transmission>0)W.unshift(z);else if(R.transparent===!0)Z.unshift(z);else $.unshift(z)}function G(N,q){if($.length>1)$.sort(N||J5);if(W.length>1)W.sort(q||dK);if(Z.length>1)Z.sort(q||dK)}function E(){for(let N=Q,q=J.length;N<q;N++){let R=J[N];if(R.id===null)break;R.id=null,R.object=null,R.geometry=null,R.material=null,R.group=null}}return{opaque:$,transmissive:W,transparent:Z,init:K,push:X,unshift:U,finish:E,sort:G}}function Q5(){let J=new WeakMap;function Q(W,Z){let K=J.get(W),H;if(K===void 0)H=new uK,J.set(W,[H]);else if(Z>=K.length)H=new uK,K.push(H);else H=K[Z];return H}function $(){J=new WeakMap}return{get:Q,dispose:$}}function $5(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={direction:new y,color:new b0};break;case"SpotLight":$={position:new y,direction:new y,color:new b0,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":$={position:new y,color:new b0,distance:0,decay:0};break;case"HemisphereLight":$={direction:new y,skyColor:new b0,groundColor:new b0};break;case"RectAreaLight":$={color:new b0,position:new y,halfWidth:new y,halfHeight:new y};break}return J[Q.id]=$,$}}}function W5(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new F0};break;case"SpotLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new F0};break;case"PointLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new F0,shadowCameraNear:1,shadowCameraFar:1000};break}return J[Q.id]=$,$}}}var Z5=0;function K5(J,Q){return(Q.castShadow?2:0)-(J.castShadow?2:0)+(Q.map?1:0)-(J.map?1:0)}function H5(J){let Q=new $5,$=W5(),W={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let U=0;U<9;U++)W.probe.push(new y);let Z=new y,K=new r0,H=new r0;function Y(U){let G=0,E=0,N=0;for(let T=0;T<9;T++)W.probe[T].set(0,0,0);let q=0,R=0,B=0,D=0,F=0,z=0,I=0,V=0,_=0,C=0,O=0,k=0,w=0,d=0;U.sort(K5);for(let T=0,m=U.length;T<m;T++){let P=U[T],x=P.color,u=P.intensity,b=P.distance,$0=null;if(P.shadow&&P.shadow.map)if(P.shadow.map.texture.format===W8)$0=P.shadow.map.texture;else $0=P.shadow.map.depthTexture||P.shadow.map.texture;if(P.isAmbientLight)G+=x.r*u,E+=x.g*u,N+=x.b*u;else if(P.isLightProbe){for(let c=0;c<9;c++)W.probe[c].addScaledVector(P.sh.coefficients[c],u);d++}else if(P.isSunLight){let c=Q.get(P);if(c.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let r=P.shadow,a=$.get(P);a.shadowIntensity=r.intensity,a.shadowBias=r.bias,a.shadowNormalBias=r.normalBias,a.shadowRadius=r.radius,a.shadowMapSize.copy(r.mapSize).multiply(r.getFrameExtents()),W.sunShadow[R]=a,W.sunShadowMap[R]=$0;let s=r.getViewportCount();for(let h=0;h<s;h++)W.sunShadowMatrix[B+h]=r.getMatrix(h),W.sunShadowCascade[B+h]=r._cascadeData[h];B+=s,R++}W.sun[q]=c,q++}else if(P.isDirectionalLight){let c=Q.get(P);if(c.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let r=P.shadow,a=$.get(P);a.shadowIntensity=r.intensity,a.shadowBias=r.bias,a.shadowNormalBias=r.normalBias,a.shadowRadius=r.radius,a.shadowMapSize=r.mapSize,W.directionalShadow[D]=a,W.directionalShadowMap[D]=$0,W.directionalShadowMatrix[D]=P.shadow.matrix,_++}W.directional[D]=c,D++}else if(P.isSpotLight){let c=Q.get(P);c.position.setFromMatrixPosition(P.matrixWorld),c.color.copy(x).multiplyScalar(u),c.distance=b,c.coneCos=Math.cos(P.angle),c.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),c.decay=P.decay,W.spot[z]=c;let r=P.shadow;if(P.map){if(W.spotLightMap[k]=P.map,k++,r.updateMatrices(P),P.castShadow)w++}if(W.spotLightMatrix[z]=r.matrix,P.castShadow){let a=$.get(P);a.shadowIntensity=r.intensity,a.shadowBias=r.bias,a.shadowNormalBias=r.normalBias,a.shadowRadius=r.radius,a.shadowMapSize=r.mapSize,W.spotShadow[z]=a,W.spotShadowMap[z]=$0,O++}z++}else if(P.isRectAreaLight){let c=Q.get(P);c.color.copy(x).multiplyScalar(u),c.halfWidth.set(P.width*0.5,0,0),c.halfHeight.set(0,P.height*0.5,0),W.rectArea[I]=c,I++}else if(P.isPointLight){let c=Q.get(P);if(c.color.copy(P.color).multiplyScalar(P.intensity),c.distance=P.distance,c.decay=P.decay,P.castShadow){let r=P.shadow,a=$.get(P);a.shadowIntensity=r.intensity,a.shadowBias=r.bias,a.shadowNormalBias=r.normalBias,a.shadowRadius=r.radius,a.shadowMapSize=r.mapSize,a.shadowCameraNear=r.camera.near,a.shadowCameraFar=r.camera.far,W.pointShadow[F]=a,W.pointShadowMap[F]=$0,W.pointShadowMatrix[F]=P.shadow.matrix,C++}W.point[F]=c,F++}else if(P.isHemisphereLight){let c=Q.get(P);c.skyColor.copy(P.color).multiplyScalar(u),c.groundColor.copy(P.groundColor).multiplyScalar(u),W.hemi[V]=c,V++}}if(I>0)if(J.has("OES_texture_float_linear")===!0)W.rectAreaLTC1=O0.LTC_FLOAT_1,W.rectAreaLTC2=O0.LTC_FLOAT_2;else W.rectAreaLTC1=O0.LTC_HALF_1,W.rectAreaLTC2=O0.LTC_HALF_2;W.ambient[0]=G,W.ambient[1]=E,W.ambient[2]=N;let S=W.hash;if(S.sunLength!==q||S.directionalLength!==D||S.pointLength!==F||S.spotLength!==z||S.rectAreaLength!==I||S.hemiLength!==V||S.numSunShadows!==R||S.numDirectionalShadows!==_||S.numPointShadows!==C||S.numSpotShadows!==O||S.numSpotMaps!==k||S.numLightProbes!==d)W.sun.length=q,W.directional.length=D,W.spot.length=z,W.rectArea.length=I,W.point.length=F,W.hemi.length=V,W.sunShadow.length=R,W.sunShadowMap.length=R,W.sunShadowMatrix.length=B,W.sunShadowCascade.length=B,W.directionalShadow.length=_,W.directionalShadowMap.length=_,W.directionalShadowMatrix.length=_,W.pointShadow.length=C,W.pointShadowMap.length=C,W.pointShadowMatrix.length=C,W.spotShadow.length=O,W.spotShadowMap.length=O,W.spotLightMatrix.length=O+k-w,W.spotLightMap.length=k,W.numSpotLightShadowsWithMaps=w,W.numLightProbes=d,S.sunLength=q,S.directionalLength=D,S.pointLength=F,S.spotLength=z,S.rectAreaLength=I,S.hemiLength=V,S.numSunShadows=R,S.numDirectionalShadows=_,S.numPointShadows=C,S.numSpotShadows=O,S.numSpotMaps=k,S.numLightProbes=d,W.version=Z5++}function X(U,G){let E=0,N=0,q=0,R=0,B=0,D=0,F=G.matrixWorldInverse;for(let z=0,I=U.length;z<I;z++){let V=U[z];if(V.isSunLight){let _=W.sun[E];_.direction.setFromMatrixPosition(V.matrixWorld),_.direction.transformDirection(F),E++}else if(V.isDirectionalLight){let _=W.directional[N];_.direction.setFromMatrixPosition(V.matrixWorld),Z.setFromMatrixPosition(V.target.matrixWorld),_.direction.sub(Z),_.direction.transformDirection(F),N++}else if(V.isSpotLight){let _=W.spot[R];_.position.setFromMatrixPosition(V.matrixWorld),_.position.applyMatrix4(F),_.direction.setFromMatrixPosition(V.matrixWorld),Z.setFromMatrixPosition(V.target.matrixWorld),_.direction.sub(Z),_.direction.transformDirection(F),R++}else if(V.isRectAreaLight){let _=W.rectArea[B];_.position.setFromMatrixPosition(V.matrixWorld),_.position.applyMatrix4(F),H.identity(),K.copy(V.matrixWorld),K.premultiply(F),H.extractRotation(K),_.halfWidth.set(V.width*0.5,0,0),_.halfHeight.set(0,V.height*0.5,0),_.halfWidth.applyMatrix4(H),_.halfHeight.applyMatrix4(H),B++}else if(V.isPointLight){let _=W.point[q];_.position.setFromMatrixPosition(V.matrixWorld),_.position.applyMatrix4(F),q++}else if(V.isHemisphereLight){let _=W.hemi[D];_.direction.setFromMatrixPosition(V.matrixWorld),_.direction.transformDirection(F),D++}}}return{setup:Y,setupView:X,state:W}}function cK(J){let Q=new H5(J),$=[],W=[],Z=[];function K(E){G.camera=E,$.length=0,W.length=0,Z.length=0}function H(E){if(E.isLightProbeGrid)Z.push(E);else $.push(E)}function Y(E){W.push(E)}function X(){Q.setup($),Z.sort((E,N)=>E.priority-N.priority||E.id-N.id)}function U(E){Q.setupView($,E)}let G={lightsArray:$,shadowsArray:W,lightProbeGridArray:Z,camera:null,lights:Q,transmissionRenderTarget:{},textureUnits:0};return{init:K,state:G,setupLights:X,setupLightsView:U,pushLight:H,pushShadow:Y}}function Y5(J){let Q=new WeakMap;function $(Z,K=0){let H=Q.get(Z),Y;if(H===void 0)Y=new cK(J),Q.set(Z,[Y]);else if(K>=H.length)Y=new cK(J),H.push(Y);else Y=H[K];return Y}function W(){Q=new WeakMap}return{get:$,dispose:W}}var X5=`void main() {
\tgl_Position = vec4( position, 1.0 );
}`,U5=`uniform sampler2D shadow_pass;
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
}`,N5=[new y(1,0,0),new y(-1,0,0),new y(0,1,0),new y(0,-1,0),new y(0,0,1),new y(0,0,-1)],G5=[new y(0,-1,0),new y(0,-1,0),new y(0,0,1),new y(0,0,-1),new y(0,-1,0),new y(0,-1,0)],nK=new r0,w7=new y,UW=new y;function E5(J,Q,$){let W=new t9,Z=new F0,K=new F0,H=new NJ,Y=new n$,X=new s$,U={},G=$.maxTextureSize,E={[h8]:vJ,[vJ]:h8,[dJ]:dJ},N=new A9({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new F0},radius:{value:4}},vertexShader:X5,fragmentShader:U5}),q=N.clone();q.defines.HORIZONTAL_PASS=1;let R=new OJ;R.setAttribute("position",new Q9(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let B=new GJ(R,N),D=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=J8;let F=this.type;this.render=function(C,O,k){if(D.enabled===!1)return;if(D.autoUpdate===!1&&D.needsUpdate===!1)return;if(C.length===0)return;if(this.type===qZ)v0("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=J8;let w=J.getRenderTarget(),d=J.getActiveCubeFace(),S=J.getActiveMipmapLevel(),T=J.state;if(T.setBlending(Q8),T.buffers.depth.getReversed()===!0)T.buffers.color.setClear(0,0,0,0);else T.buffers.color.setClear(1,1,1,1);T.buffers.depth.setTest(!0),T.setScissorTest(!1);let m=F!==this.type;if(m)O.traverse(function(P){if(P.material)if(Array.isArray(P.material))P.material.forEach((x)=>x.needsUpdate=!0);else P.material.needsUpdate=!0});for(let P=0,x=C.length;P<x;P++){let u=C[P],b=u.shadow;if(b===void 0){v0("WebGLShadowMap:",u,"has no shadow.");continue}if(b.autoUpdate===!1&&b.needsUpdate===!1)continue;Z.copy(b.mapSize);let $0=b.getFrameExtents();if(Z.multiply($0),K.copy(b.mapSize),Z.x>G||Z.y>G){if(Z.x>G)K.x=Math.floor(G/$0.x),Z.x=K.x*$0.x,b.mapSize.x=K.x;if(Z.y>G)K.y=Math.floor(G/$0.y),Z.y=K.y*$0.y,b.mapSize.y=K.y}let c=J.state.buffers.depth.getReversed();if(b.camera._reversedDepth=c,b.map===null||m===!0){if(b.map!==null){if(b.map.depthTexture!==null)b.map.depthTexture.dispose(),b.map.depthTexture=null;b.map.dispose()}if(this.type===b8){if(u.isPointLight){v0("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}b.map=new nJ(Z.x,Z.y,{format:W8,type:U9,minFilter:cJ,magFilter:cJ,generateMipmaps:!1}),b.map.texture.name=u.name+".shadowMap",b.map.depthTexture=new x9(Z.x,Z.y,V9),b.map.depthTexture.name=u.name+".shadowMapDepth",b.map.depthTexture.format=p8,b.map.depthTexture.compareFunction=null,b.map.depthTexture.minFilter=v9,b.map.depthTexture.magFilter=v9}else{if(u.isPointLight)b.map=new t6(Z.x),b.map.depthTexture=new f6(Z.x,f9);else b.map=new nJ(Z.x,Z.y),b.map.depthTexture=new x9(Z.x,Z.y,f9);if(b.map.depthTexture.name=u.name+".shadowMap",b.map.depthTexture.format=p8,this.type===J8)b.map.depthTexture.compareFunction=c?C$:P$,b.map.depthTexture.minFilter=cJ,b.map.depthTexture.magFilter=cJ;else b.map.depthTexture.compareFunction=null,b.map.depthTexture.minFilter=v9,b.map.depthTexture.magFilter=v9}b.camera.updateProjectionMatrix()}if(b.map.isWebGLCubeRenderTarget!==!0&&(b.map.width!==Z.x||b.map.height!==Z.y))b.map.setSize(Z.x,Z.y);let r=b.map.isWebGLCubeRenderTarget?6:b.getViewportCount();if(u.isPointLight!==!0)b.updateMatrices(u,k);let a=(b.camera.layers.mask&4294967294)!==0?b.camera.layers:k.layers;for(let s=0;s<r;s++){let h=b.getCamera(s);if(u.isPointLight){let{camera:J0,matrix:X0}=b,V0=u.distance||J0.far;if(V0!==J0.far)J0.far=V0,J0.updateProjectionMatrix();w7.setFromMatrixPosition(u.matrixWorld),J0.position.copy(w7),UW.copy(J0.position),UW.add(N5[s]),J0.up.copy(G5[s]),J0.lookAt(UW),J0.updateMatrixWorld(),X0.makeTranslation(-w7.x,-w7.y,-w7.z),nK.multiplyMatrices(J0.projectionMatrix,J0.matrixWorldInverse),b._frustum.setFromProjectionMatrix(nK,J0.coordinateSystem,J0.reversedDepth)}if(b.map.isWebGLCubeRenderTarget)J.setRenderTarget(b.map,s),J.clear();else{if(s===0)J.setRenderTarget(b.map),J.clear();let J0=b.getViewport(s);H.set(K.x*J0.x,K.y*J0.y,K.x*J0.z,K.y*J0.w),T.viewport(H)}W=b.getFrustum(s),V(O,k,h,u,a,this.type)}if(b.isPointLightShadow!==!0&&this.type===b8)z(b,k);b.needsUpdate=!1}F=this.type,D.needsUpdate=!1,J.setRenderTarget(w,d,S)};function z(C,O){let k=Q.update(B);if(N.defines.VSM_SAMPLES!==C.blurSamples)N.defines.VSM_SAMPLES=C.blurSamples,q.defines.VSM_SAMPLES=C.blurSamples,N.needsUpdate=!0,q.needsUpdate=!0;if(C.mapPass===null)C.mapPass=new nJ(Z.x,Z.y,{format:W8,type:U9});else if(C.mapPass.width!==C.map.width||C.mapPass.height!==C.map.height)C.mapPass.setSize(C.map.width,C.map.height);N.uniforms.shadow_pass.value=C.map.depthTexture,N.uniforms.resolution.value.set(C.map.width,C.map.height),N.uniforms.radius.value=C.radius,J.setRenderTarget(C.mapPass),J.clear(),J.renderBufferDirect(O,null,k,N,B,null),q.uniforms.shadow_pass.value=C.mapPass.texture,q.uniforms.resolution.value.set(C.map.width,C.map.height),q.uniforms.radius.value=C.radius,J.setRenderTarget(C.map),J.clear(),J.renderBufferDirect(O,null,k,q,B,null)}function I(C,O,k,w){let d=null,S=k.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(S!==void 0)d=S;else if(d=k.isPointLight===!0?X:Y,J.localClippingEnabled&&O.clipShadows===!0&&Array.isArray(O.clippingPlanes)&&O.clippingPlanes.length!==0||O.displacementMap&&O.displacementScale!==0||O.alphaMap&&O.alphaTest>0||O.map&&O.alphaTest>0||O.alphaToCoverage===!0){let T=d.uuid,m=O.uuid,P=U[T];if(P===void 0)P={},U[T]=P;let x=P[m];if(x===void 0)x=d.clone(),P[m]=x,O.addEventListener("dispose",_);d=x}if(d.visible=O.visible,d.wireframe=O.wireframe,w===b8)d.side=O.shadowSide!==null?O.shadowSide:O.side;else d.side=O.shadowSide!==null?O.shadowSide:E[O.side];if(d.alphaMap=O.alphaMap,d.alphaTest=O.alphaToCoverage===!0?0.5:O.alphaTest,d.map=O.map,d.clipShadows=O.clipShadows,d.clippingPlanes=O.clippingPlanes,d.clipIntersection=O.clipIntersection,d.displacementMap=O.displacementMap,d.displacementScale=O.displacementScale,d.displacementBias=O.displacementBias,d.wireframeLinewidth=O.wireframeLinewidth,d.linewidth=O.linewidth,k.isPointLight===!0&&d.isMeshDistanceMaterial===!0){let T=J.properties.get(d);T.light=k}return d}function V(C,O,k,w,d,S){if(C.visible===!1)return;if(C.layers.test(d)&&(C.isMesh||C.isLine||C.isPoints)){if((C.castShadow||C.receiveShadow&&S===b8)&&(!C.frustumCulled||C.intersectsFrustum(W))){C.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,C.matrixWorld);let P=Q.update(C),x=C.material;if(Array.isArray(x)){let u=P.groups;for(let b=0,$0=u.length;b<$0;b++){let c=u[b],r=x[c.materialIndex];if(r&&r.visible){let a=I(C,r,w,S);C.onBeforeShadow(J,C,O,k,P,a,c),J.renderBufferDirect(k,null,P,a,C,c),C.onAfterShadow(J,C,O,k,P,a,c)}}}else if(x.visible){let u=I(C,x,w,S);C.onBeforeShadow(J,C,O,k,P,u,null),J.renderBufferDirect(k,null,P,u,C,null),C.onAfterShadow(J,C,O,k,P,u,null)}}}let m=C.children;for(let P=0,x=m.length;P<x;P++)V(m[P],O,k,w,d,S)}function _(C){C.target.removeEventListener("dispose",_);for(let k in U){let w=U[k],d=C.target.uuid;if(d in w)w[d].dispose(),delete w[d]}}}function q5(J,Q){function $(){let j=!1,t=new NJ,o=null,Z0=new NJ(0,0,0,0);return{setMask:function(K0){if(o!==K0&&!j)J.colorMask(K0,K0,K0,K0),o=K0},setLocked:function(K0){j=K0},setClear:function(K0,q0,C0,P0,R0){if(R0===!0)K0*=P0,q0*=P0,C0*=P0;if(t.set(K0,q0,C0,P0),Z0.equals(t)===!1)J.clearColor(K0,q0,C0,P0),Z0.copy(t)},reset:function(){j=!1,o=null,Z0.set(-1,0,0,0)}}}function W(){let j=!1,t=!1,o=null,Z0=null,K0=null;return{setReversed:function(q0){if(t!==q0){let C0=Q.get("EXT_clip_control");if(q0)C0.clipControlEXT(C0.LOWER_LEFT_EXT,C0.ZERO_TO_ONE_EXT);else C0.clipControlEXT(C0.LOWER_LEFT_EXT,C0.NEGATIVE_ONE_TO_ONE_EXT);t=q0;let P0=K0;K0=null,this.setClear(P0)}},getReversed:function(){return t},setTest:function(q0){if(q0)E0(J.DEPTH_TEST);else S0(J.DEPTH_TEST)},setMask:function(q0){if(o!==q0&&!j)J.depthMask(q0),o=q0},setFunc:function(q0){if(t)q0=XK[q0];if(Z0!==q0){switch(q0){case yZ:J.depthFunc(J.NEVER);break;case fZ:J.depthFunc(J.ALWAYS);break;case bZ:J.depthFunc(J.LESS);break;case fQ:J.depthFunc(J.LEQUAL);break;case hZ:J.depthFunc(J.EQUAL);break;case xZ:J.depthFunc(J.GEQUAL);break;case gZ:J.depthFunc(J.GREATER);break;case pZ:J.depthFunc(J.NOTEQUAL);break;default:J.depthFunc(J.LEQUAL)}Z0=q0}},setLocked:function(q0){j=q0},setClear:function(q0){if(K0!==q0){if(K0=q0,t)q0=1-q0;J.clearDepth(q0)}},reset:function(){j=!1,o=null,Z0=null,K0=null,t=!1}}}function Z(){let j=!1,t=null,o=null,Z0=null,K0=null,q0=null,C0=null,P0=null,R0=null;return{setTest:function(w0){if(!j)if(w0)E0(J.STENCIL_TEST);else S0(J.STENCIL_TEST)},setMask:function(w0){if(t!==w0&&!j)J.stencilMask(w0),t=w0},setFunc:function(w0,p0,M0){if(o!==w0||Z0!==p0||K0!==M0)J.stencilFunc(w0,p0,M0),o=w0,Z0=p0,K0=M0},setOp:function(w0,p0,M0){if(q0!==w0||C0!==p0||P0!==M0)J.stencilOp(w0,p0,M0),q0=w0,C0=p0,P0=M0},setLocked:function(w0){j=w0},setClear:function(w0){if(R0!==w0)J.clearStencil(w0),R0=w0},reset:function(){j=!1,t=null,o=null,Z0=null,K0=null,q0=null,C0=null,P0=null,R0=null}}}let K=new $,H=new W,Y=new Z,X={},U=new WeakMap,G={},E={},N={},q=new WeakMap,R=[],B=null,D=!1,F=null,z=null,I=null,V=null,_=null,C=null,O=null,k=new b0(0,0,0),w=0,d=!1,S=null,T=null,m=null,P=null,x=null,u=J.getParameter(J.MAX_COMBINED_TEXTURE_IMAGE_UNITS),b=!1,$0=0,c=J.getParameter(J.VERSION);if(c.indexOf("WebGL")!==-1)$0=parseFloat(/^WebGL (\d)/.exec(c)[1]),b=$0>=1;else if(c.indexOf("OpenGL ES")!==-1)$0=parseFloat(/^OpenGL ES (\d)/.exec(c)[1]),b=$0>=2;let r=null,a={},s=J.getParameter(J.SCISSOR_BOX),h=J.getParameter(J.VIEWPORT),J0=new NJ().fromArray(s),X0=new NJ().fromArray(h);function V0(j,t,o,Z0){let K0=new Uint8Array(4),q0=J.createTexture();J.bindTexture(j,q0),J.texParameteri(j,J.TEXTURE_MIN_FILTER,J.NEAREST),J.texParameteri(j,J.TEXTURE_MAG_FILTER,J.NEAREST);for(let C0=0;C0<o;C0++)if(j===J.TEXTURE_3D||j===J.TEXTURE_2D_ARRAY)J.texImage3D(t,0,J.RGBA,1,1,Z0,0,J.RGBA,J.UNSIGNED_BYTE,K0);else J.texImage2D(t+C0,0,J.RGBA,1,1,0,J.RGBA,J.UNSIGNED_BYTE,K0);return q0}let k0={};k0[J.TEXTURE_2D]=V0(J.TEXTURE_2D,J.TEXTURE_2D,1),k0[J.TEXTURE_CUBE_MAP]=V0(J.TEXTURE_CUBE_MAP,J.TEXTURE_CUBE_MAP_POSITIVE_X,6),k0[J.TEXTURE_2D_ARRAY]=V0(J.TEXTURE_2D_ARRAY,J.TEXTURE_2D_ARRAY,1,1),k0[J.TEXTURE_3D]=V0(J.TEXTURE_3D,J.TEXTURE_3D,1,1),K.setClear(0,0,0,1),H.setClear(1),Y.setClear(0),E0(J.DEPTH_TEST),H.setFunc(fQ),LJ(!1),ZJ(SQ),E0(J.CULL_FACE),t0(Q8);function E0(j){if(G[j]!==!0)J.enable(j),G[j]=!0}function S0(j){if(G[j]!==!1)J.disable(j),G[j]=!1}function y0(j,t){if(N[j]!==t){if(J.bindFramebuffer(j,t),N[j]=t,j===J.DRAW_FRAMEBUFFER)N[J.FRAMEBUFFER]=t;if(j===J.FRAMEBUFFER)N[J.DRAW_FRAMEBUFFER]=t;return!0}return!1}function T0(j,t){let o=R,Z0=!1;if(j){if(o=q.get(t),o===void 0)o=[],q.set(t,o);let K0=j.textures;if(o.length!==K0.length||o[0]!==J.COLOR_ATTACHMENT0){for(let q0=0,C0=K0.length;q0<C0;q0++)o[q0]=J.COLOR_ATTACHMENT0+q0;o.length=K0.length,Z0=!0}}else if(o[0]!==J.BACK)o[0]=J.BACK,Z0=!0;if(Z0)J.drawBuffers(o)}function u0(j){if(B!==j)return J.useProgram(j),B=j,!0;return!1}let _0={[x8]:J.FUNC_ADD,[DZ]:J.FUNC_SUBTRACT,[OZ]:J.FUNC_REVERSE_SUBTRACT};_0[RZ]=J.MIN,_0[MZ]=J.MAX;let i0={[LZ]:J.ZERO,[VZ]:J.ONE,[kZ]:J.SRC_COLOR,[zZ]:J.SRC_ALPHA,[TZ]:J.SRC_ALPHA_SATURATE,[PZ]:J.DST_COLOR,[AZ]:J.DST_ALPHA,[BZ]:J.ONE_MINUS_SRC_COLOR,[IZ]:J.ONE_MINUS_SRC_ALPHA,[CZ]:J.ONE_MINUS_DST_COLOR,[_Z]:J.ONE_MINUS_DST_ALPHA,[wZ]:J.CONSTANT_COLOR,[SZ]:J.ONE_MINUS_CONSTANT_COLOR,[jZ]:J.CONSTANT_ALPHA,[vZ]:J.ONE_MINUS_CONSTANT_ALPHA};function t0(j,t,o,Z0,K0,q0,C0,P0,R0,w0){if(j===Q8){if(D===!0)S0(J.BLEND),D=!1;return}if(D===!1)E0(J.BLEND),D=!0;if(j!==FZ){if(j!==F||w0!==d){if(z!==x8||_!==x8)J.blendEquation(J.FUNC_ADD),z=x8,_=x8;if(w0)switch(j){case F7:J.blendFuncSeparate(J.ONE,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case jQ:J.blendFunc(J.ONE,J.ONE);break;case vQ:J.blendFuncSeparate(J.ZERO,J.ONE_MINUS_SRC_COLOR,J.ZERO,J.ONE);break;case yQ:J.blendFuncSeparate(J.DST_COLOR,J.ONE_MINUS_SRC_ALPHA,J.ZERO,J.ONE);break;default:f0("WebGLState: Invalid blending: ",j);break}else switch(j){case F7:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case jQ:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE,J.ONE,J.ONE);break;case vQ:f0("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case yQ:f0("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:f0("WebGLState: Invalid blending: ",j);break}I=null,V=null,C=null,O=null,k.set(0,0,0),w=0,F=j,d=w0}return}if(K0=K0||t,q0=q0||o,C0=C0||Z0,t!==z||K0!==_)J.blendEquationSeparate(_0[t],_0[K0]),z=t,_=K0;if(o!==I||Z0!==V||q0!==C||C0!==O)J.blendFuncSeparate(i0[o],i0[Z0],i0[q0],i0[C0]),I=o,V=Z0,C=q0,O=C0;if(P0.equals(k)===!1||R0!==w)J.blendColor(P0.r,P0.g,P0.b,R0),k.copy(P0),w=R0;F=j,d=!1}function EJ(j,t){j.side===dJ?S0(J.CULL_FACE):E0(J.CULL_FACE);let o=j.side===vJ;if(t)o=!o;LJ(o),j.blending===F7&&j.transparent===!1?t0(Q8):t0(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),H.setFunc(j.depthFunc),H.setTest(j.depthTest),H.setMask(j.depthWrite),K.setMask(j.colorWrite);let Z0=j.stencilWrite;if(Y.setTest(Z0),Z0)Y.setMask(j.stencilWriteMask),Y.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),Y.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass);VJ(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?E0(J.SAMPLE_ALPHA_TO_COVERAGE):S0(J.SAMPLE_ALPHA_TO_COVERAGE)}function LJ(j){if(S!==j){if(j)J.frontFace(J.CW);else J.frontFace(J.CCW);S=j}}function ZJ(j){if(j!==GZ){if(E0(J.CULL_FACE),j!==T)if(j===SQ)J.cullFace(J.BACK);else if(j===EZ)J.cullFace(J.FRONT);else J.cullFace(J.FRONT_AND_BACK)}else S0(J.CULL_FACE);T=j}function YJ(j){if(j!==m){if(b)J.lineWidth(j);m=j}}function VJ(j,t,o){if(j){if(E0(J.POLYGON_OFFSET_FILL),P!==t||x!==o){if(P=t,x=o,H.getReversed())t=-t,o=-o;J.polygonOffset(t,o)}}else S0(J.POLYGON_OFFSET_FILL)}function xJ(j){if(j)E0(J.SCISSOR_TEST);else S0(J.SCISSOR_TEST)}function oJ(j){if(j===void 0)j=J.TEXTURE0+u-1;if(r!==j)J.activeTexture(j),r=j}function f(j,t,o){if(o===void 0)if(r===null)o=J.TEXTURE0+u-1;else o=r;let Z0=a[o];if(Z0===void 0)Z0={type:void 0,texture:void 0},a[o]=Z0;if(Z0.type!==j||Z0.texture!==t){if(r!==o)J.activeTexture(o),r=o;J.bindTexture(j,t||k0[j]),Z0.type=j,Z0.texture=t}}function aJ(){let j=a[r];if(j!==void 0&&j.type!==void 0)J.bindTexture(j.type,null),j.type=void 0,j.texture=void 0}function JJ(){try{J.compressedTexImage2D(...arguments)}catch(j){f0("WebGLState:",j)}}function kJ(){try{J.compressedTexImage3D(...arguments)}catch(j){f0("WebGLState:",j)}}function D0(){try{J.texSubImage2D(...arguments)}catch(j){f0("WebGLState:",j)}}function KJ(){try{J.texSubImage3D(...arguments)}catch(j){f0("WebGLState:",j)}}function j0(){try{J.compressedTexSubImage2D(...arguments)}catch(j){f0("WebGLState:",j)}}function x0(){try{J.compressedTexSubImage3D(...arguments)}catch(j){f0("WebGLState:",j)}}function PJ(){try{J.texStorage2D(...arguments)}catch(j){f0("WebGLState:",j)}}function A(){try{J.texStorage3D(...arguments)}catch(j){f0("WebGLState:",j)}}function M(){try{J.texImage2D(...arguments)}catch(j){f0("WebGLState:",j)}}function g(){try{J.texImage3D(...arguments)}catch(j){f0("WebGLState:",j)}}function W0(j){if(E[j]!==void 0)return E[j];else return J.getParameter(j)}function Q0(j,t){if(E[j]!==t)J.pixelStorei(j,t),E[j]=t}function H0(j){if(J0.equals(j)===!1)J.scissor(j.x,j.y,j.z,j.w),J0.copy(j)}function N0(j){if(X0.equals(j)===!1)J.viewport(j.x,j.y,j.z,j.w),X0.copy(j)}function i(j,t){let o=U.get(t);if(o===void 0)o=new WeakMap,U.set(t,o);let Z0=o.get(j);if(Z0===void 0)Z0=J.getUniformBlockIndex(t,j.name),J.uniformBlockBinding(t,Z0,Z0),o.set(j,Z0)}function e(j,t,o){let K0=U.get(t).get(j);if(X[K0]!==o)J.bindBufferBase(J.UNIFORM_BUFFER,K0,o),X[K0]=o}function Y0(){J.disable(J.BLEND),J.disable(J.CULL_FACE),J.disable(J.DEPTH_TEST),J.disable(J.POLYGON_OFFSET_FILL),J.disable(J.SCISSOR_TEST),J.disable(J.STENCIL_TEST),J.disable(J.SAMPLE_ALPHA_TO_COVERAGE),J.blendEquation(J.FUNC_ADD),J.blendFunc(J.ONE,J.ZERO),J.blendFuncSeparate(J.ONE,J.ZERO,J.ONE,J.ZERO),J.blendColor(0,0,0,0),J.colorMask(!0,!0,!0,!0),J.clearColor(0,0,0,0),J.depthMask(!0),J.depthFunc(J.LESS),H.setReversed(!1),J.clearDepth(1),J.stencilMask(4294967295),J.stencilFunc(J.ALWAYS,0,4294967295),J.stencilOp(J.KEEP,J.KEEP,J.KEEP),J.clearStencil(0),J.cullFace(J.BACK),J.frontFace(J.CCW),J.polygonOffset(0,0),J.activeTexture(J.TEXTURE0),J.bindFramebuffer(J.FRAMEBUFFER,null),J.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),J.bindFramebuffer(J.READ_FRAMEBUFFER,null),J.useProgram(null),J.lineWidth(1),J.scissor(0,0,J.canvas.width,J.canvas.height),J.viewport(0,0,J.canvas.width,J.canvas.height),J.pixelStorei(J.PACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,!1),J.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),J.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,J.BROWSER_DEFAULT_WEBGL),J.pixelStorei(J.PACK_ROW_LENGTH,0),J.pixelStorei(J.PACK_SKIP_PIXELS,0),J.pixelStorei(J.PACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_ROW_LENGTH,0),J.pixelStorei(J.UNPACK_IMAGE_HEIGHT,0),J.pixelStorei(J.UNPACK_SKIP_PIXELS,0),J.pixelStorei(J.UNPACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_SKIP_IMAGES,0),G={},E={},r=null,a={},N={},X={},q=new WeakMap,R=[],B=null,D=!1,F=null,z=null,I=null,V=null,_=null,C=null,O=null,k=new b0(0,0,0),w=0,d=!1,S=null,T=null,m=null,P=null,x=null,J0.set(0,0,J.canvas.width,J.canvas.height),X0.set(0,0,J.canvas.width,J.canvas.height),K.reset(),H.reset(),Y.reset()}return{buffers:{color:K,depth:H,stencil:Y},enable:E0,disable:S0,bindFramebuffer:y0,drawBuffers:T0,useProgram:u0,setBlending:t0,setMaterial:EJ,setFlipSided:LJ,setCullFace:ZJ,setLineWidth:YJ,setPolygonOffset:VJ,setScissorTest:xJ,activeTexture:oJ,bindTexture:f,unbindTexture:aJ,compressedTexImage2D:JJ,compressedTexImage3D:kJ,texImage2D:M,texImage3D:g,pixelStorei:Q0,getParameter:W0,updateUBOMapping:i,uniformBlockBinding:e,texStorage2D:PJ,texStorage3D:A,texSubImage2D:D0,texSubImage3D:KJ,compressedTexSubImage2D:j0,compressedTexSubImage3D:x0,scissor:H0,viewport:N0,reset:Y0}}function F5(J,Q,$,W,Z,K,H){let Y=Q.has("WEBGL_multisampled_render_to_texture")?Q.get("WEBGL_multisampled_render_to_texture"):null,X=typeof navigator==="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),U=new F0,G=new WeakMap,E=new Set,N,q=new WeakMap,R=new Set,B=new FinalizationRegistry((A)=>R.delete(A)),D=!1;try{D=typeof OffscreenCanvas!=="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(A){}function F(A,M){return D?new OffscreenCanvas(A,M):X7("canvas")}function z(A,M,g){let W0=1,Q0=PJ(A);if(Q0.width>g||Q0.height>g)W0=g/Math.max(Q0.width,Q0.height);if(W0<1)if(typeof HTMLImageElement!=="undefined"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&A instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&A instanceof ImageBitmap||typeof VideoFrame!=="undefined"&&A instanceof VideoFrame){let H0=Math.floor(W0*Q0.width),N0=Math.floor(W0*Q0.height);if(N===void 0)N=F(H0,N0);let i=M?F(H0,N0):N;return i.width=H0,i.height=N0,i.getContext("2d").drawImage(A,0,0,H0,N0),v0("WebGLRenderer: Texture has been resized from ("+Q0.width+"x"+Q0.height+") to ("+H0+"x"+N0+")."),i}else{if("data"in A)v0("WebGLRenderer: Image in DataTexture is too big ("+Q0.width+"x"+Q0.height+").");return A}return A}function I(A){return A.generateMipmaps}function V(A){J.generateMipmap(A)}function _(A){if(A.isWebGLCubeRenderTarget)return J.TEXTURE_CUBE_MAP;if(A.isWebGL3DRenderTarget)return J.TEXTURE_3D;if(A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture)return J.TEXTURE_2D_ARRAY;return J.TEXTURE_2D}function C(A,M,g,W0,Q0,H0=!1){if(A!==null){if(J[A]!==void 0)return J[A];v0("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let N0;if(W0){if(N0=Q.get("EXT_texture_norm16"),!N0)v0("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let i=M;if(M===J.RED){if(g===J.FLOAT)i=J.R32F;if(g===J.HALF_FLOAT)i=J.R16F;if(g===J.UNSIGNED_BYTE)i=J.R8;if(g===J.UNSIGNED_SHORT&&N0)i=N0.R16_EXT;if(g===J.SHORT&&N0)i=N0.R16_SNORM_EXT}if(M===J.RED_INTEGER){if(g===J.UNSIGNED_BYTE)i=J.R8UI;if(g===J.UNSIGNED_SHORT)i=J.R16UI;if(g===J.UNSIGNED_INT)i=J.R32UI;if(g===J.BYTE)i=J.R8I;if(g===J.SHORT)i=J.R16I;if(g===J.INT)i=J.R32I}if(M===J.RG){if(g===J.FLOAT)i=J.RG32F;if(g===J.HALF_FLOAT)i=J.RG16F;if(g===J.UNSIGNED_BYTE)i=J.RG8;if(g===J.UNSIGNED_SHORT&&N0)i=N0.RG16_EXT;if(g===J.SHORT&&N0)i=N0.RG16_SNORM_EXT}if(M===J.RG_INTEGER){if(g===J.UNSIGNED_BYTE)i=J.RG8UI;if(g===J.UNSIGNED_SHORT)i=J.RG16UI;if(g===J.UNSIGNED_INT)i=J.RG32UI;if(g===J.BYTE)i=J.RG8I;if(g===J.SHORT)i=J.RG16I;if(g===J.INT)i=J.RG32I}if(M===J.RGB_INTEGER){if(g===J.UNSIGNED_BYTE)i=J.RGB8UI;if(g===J.UNSIGNED_SHORT)i=J.RGB16UI;if(g===J.UNSIGNED_INT)i=J.RGB32UI;if(g===J.BYTE)i=J.RGB8I;if(g===J.SHORT)i=J.RGB16I;if(g===J.INT)i=J.RGB32I}if(M===J.RGBA_INTEGER){if(g===J.UNSIGNED_BYTE)i=J.RGBA8UI;if(g===J.UNSIGNED_SHORT)i=J.RGBA16UI;if(g===J.UNSIGNED_INT)i=J.RGBA32UI;if(g===J.BYTE)i=J.RGBA8I;if(g===J.SHORT)i=J.RGBA16I;if(g===J.INT)i=J.RGBA32I}if(M===J.RGB){if(g===J.UNSIGNED_SHORT&&N0)i=N0.RGB16_EXT;if(g===J.SHORT&&N0)i=N0.RGB16_SNORM_EXT;if(g===J.UNSIGNED_INT_5_9_9_9_REV)i=J.RGB9_E5;if(g===J.UNSIGNED_INT_10F_11F_11F_REV)i=J.R11F_G11F_B10F}if(M===J.RGBA){let e=H0?_$:s0.getTransfer(Q0);if(g===J.FLOAT)i=J.RGBA32F;if(g===J.HALF_FLOAT)i=J.RGBA16F;if(g===J.UNSIGNED_BYTE)i=e===WJ?J.SRGB8_ALPHA8:J.RGBA8;if(g===J.UNSIGNED_SHORT&&N0)i=N0.RGBA16_EXT;if(g===J.SHORT&&N0)i=N0.RGBA16_SNORM_EXT;if(g===J.UNSIGNED_SHORT_4_4_4_4)i=J.RGBA4;if(g===J.UNSIGNED_SHORT_5_5_5_1)i=J.RGB5_A1}if(i===J.R16F||i===J.R32F||i===J.RG16F||i===J.RG32F||i===J.RGBA16F||i===J.RGBA32F)Q.get("EXT_color_buffer_float");return i}function O(A,M){let g;if(A){if(M===null||M===f9||M===$8)g=J.DEPTH24_STENCIL8;else if(M===V9)g=J.DEPTH32F_STENCIL8;else if(M===L7)g=J.DEPTH24_STENCIL8,v0("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(M===null||M===f9||M===$8)g=J.DEPTH_COMPONENT24;else if(M===V9)g=J.DEPTH_COMPONENT32F;else if(M===L7)g=J.DEPTH_COMPONENT16;return g}function k(A,M){if(I(A)===!0||A.isFramebufferTexture&&A.minFilter!==v9&&A.minFilter!==cJ)return Math.log2(Math.max(M.width,M.height))+1;else if(A.mipmaps.length>0)return A.mipmaps.length;else if(A.isCompressedTexture&&Array.isArray(A.image))return M.mipmaps.length;else return 1}function w(A){let M=new WeakRef(A);W.get(A).__ref=M,R.add(M),B.register(A,M,M)}function d(A){let M=W.get(A).__ref;if(M===void 0)return;R.delete(M),B.unregister(M)}function S(A){m(A.target)}function T(A){P(A.target)}function m(A){if(A.removeEventListener("dispose",S),d(A),u(A),A.isVideoTexture)G.delete(A);if(A.isHTMLTexture)E.delete(A)}function P(A){A.removeEventListener("dispose",T),d(A),$0(A)}function x(){for(let A of R){let M=A.deref();if(M===void 0)continue;if(M.isRenderTarget===!0)P(M);else m(M)}R.clear(),E.clear()}function u(A){let M=W.get(A);if(M.__webglInit===void 0)return;let g=A.source,W0=q.get(g);if(W0){let Q0=W0[M.__cacheKey];if(Q0.usedTimes--,Q0.usedTimes===0)b(A);if(Object.keys(W0).length===0)q.delete(g)}W.remove(A)}function b(A){let M=W.get(A);J.deleteTexture(M.__webglTexture);let g=A.source,W0=q.get(g);delete W0[M.__cacheKey],H.memory.textures--}function $0(A){let M=W.get(A);if(M.__depthDisposeCallback)M.__depthDisposeCallback();let g=A.depthTexture;if(g&&g.renderTarget===A)m(g);if(A.isWebGLCubeRenderTarget)for(let Q0=0;Q0<6;Q0++){if(Array.isArray(M.__webglFramebuffer[Q0]))for(let H0=0;H0<M.__webglFramebuffer[Q0].length;H0++)J.deleteFramebuffer(M.__webglFramebuffer[Q0][H0]);else J.deleteFramebuffer(M.__webglFramebuffer[Q0]);if(M.__webglDepthbuffer)J.deleteRenderbuffer(M.__webglDepthbuffer[Q0])}else{if(Array.isArray(M.__webglFramebuffer))for(let Q0=0;Q0<M.__webglFramebuffer.length;Q0++)J.deleteFramebuffer(M.__webglFramebuffer[Q0]);else J.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer)J.deleteRenderbuffer(M.__webglDepthbuffer);if(M.__webglMultisampledFramebuffer)J.deleteFramebuffer(M.__webglMultisampledFramebuffer);if(M.__webglColorRenderbuffer){for(let Q0=0;Q0<M.__webglColorRenderbuffer.length;Q0++)if(M.__webglColorRenderbuffer[Q0])J.deleteRenderbuffer(M.__webglColorRenderbuffer[Q0])}if(M.__webglDepthRenderbuffer)J.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let W0=A.textures;for(let Q0=0,H0=W0.length;Q0<H0;Q0++){let N0=W.get(W0[Q0]);if(N0.__webglTexture)J.deleteTexture(N0.__webglTexture),H.memory.textures--;W.remove(W0[Q0])}W.remove(A)}let c=0;function r(){c=0}function a(){return c}function s(A){c=A}function h(){let A=c;if(A>=Z.maxTextures)v0("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+Z.maxTextures);return c+=1,A}function J0(A){let M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.mipmapsAutoUpdate),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function X0(A,M){let g=W.get(A);if(A.isVideoTexture)j0(A);if(A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&g.__version!==A.version){let W0=A.image;if(W0===null)v0("WebGLRenderer: Texture marked for update but no image data found.");else if(W0.complete===!1)v0("WebGLRenderer: Texture marked for update but image is incomplete");else{EJ(g,A,M);return}}else if(A.isExternalTexture)g.__webglTexture=A.sourceTexture?A.sourceTexture:null;$.bindTexture(J.TEXTURE_2D,g.__webglTexture,J.TEXTURE0+M)}function V0(A,M){let g=W.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&g.__version!==A.version){EJ(g,A,M);return}else if(A.isExternalTexture)g.__webglTexture=A.sourceTexture?A.sourceTexture:null;$.bindTexture(J.TEXTURE_2D_ARRAY,g.__webglTexture,J.TEXTURE0+M)}function k0(A,M){let g=W.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&g.__version!==A.version){EJ(g,A,M);return}$.bindTexture(J.TEXTURE_3D,g.__webglTexture,J.TEXTURE0+M)}function E0(A,M){let g=W.get(A);if(A.version>0&&g.__version!==A.version){LJ(g,A,M);return}$.bindTexture(J.TEXTURE_CUBE_MAP,g.__webglTexture,J.TEXTURE0+M)}let S0={[R7]:J.REPEAT,[O6]:J.CLAMP_TO_EDGE,[uZ]:J.MIRRORED_REPEAT},y0={[v9]:J.NEAREST,[cZ]:J.NEAREST_MIPMAP_NEAREST,[M7]:J.NEAREST_MIPMAP_LINEAR,[cJ]:J.LINEAR,[R6]:J.LINEAR_MIPMAP_NEAREST,[y9]:J.LINEAR_MIPMAP_LINEAR},T0={[JK]:J.NEVER,[T$]:J.ALWAYS,[QK]:J.LESS,[P$]:J.LEQUAL,[$K]:J.EQUAL,[C$]:J.GEQUAL,[WK]:J.GREATER,[ZK]:J.NOTEQUAL};function u0(A,M){if(M.type===V9&&Q.has("OES_texture_float_linear")===!1&&(M.magFilter===cJ||M.magFilter===R6||M.magFilter===M7||M.magFilter===y9||M.minFilter===cJ||M.minFilter===R6||M.minFilter===M7||M.minFilter===y9))v0("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");if(J.texParameteri(A,J.TEXTURE_WRAP_S,S0[M.wrapS]),J.texParameteri(A,J.TEXTURE_WRAP_T,S0[M.wrapT]),A===J.TEXTURE_3D||A===J.TEXTURE_2D_ARRAY)J.texParameteri(A,J.TEXTURE_WRAP_R,S0[M.wrapR]);if(J.texParameteri(A,J.TEXTURE_MAG_FILTER,y0[M.magFilter]),J.texParameteri(A,J.TEXTURE_MIN_FILTER,y0[M.minFilter]),M.compareFunction)J.texParameteri(A,J.TEXTURE_COMPARE_MODE,J.COMPARE_REF_TO_TEXTURE),J.texParameteri(A,J.TEXTURE_COMPARE_FUNC,T0[M.compareFunction]);if(Q.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===v9)return;if(M.minFilter!==M7&&M.minFilter!==y9)return;if(M.type===V9&&Q.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||W.get(M).__currentAnisotropy){let g=Q.get("EXT_texture_filter_anisotropic");J.texParameterf(A,g.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,Z.getMaxAnisotropy())),W.get(M).__currentAnisotropy=M.anisotropy}}}function _0(A,M){let g=!1;if(A.__webglInit===void 0)A.__webglInit=!0,M.addEventListener("dispose",S),w(M);let W0=M.source,Q0=q.get(W0);if(Q0===void 0)Q0={},q.set(W0,Q0);let H0=J0(M);if(H0!==A.__cacheKey){if(Q0[H0]===void 0)Q0[H0]={texture:J.createTexture(),usedTimes:0},H.memory.textures++,g=!0;Q0[H0].usedTimes++;let N0=Q0[A.__cacheKey];if(N0!==void 0){if(Q0[A.__cacheKey].usedTimes--,N0.usedTimes===0)b(M)}A.__cacheKey=H0,A.__webglTexture=Q0[H0].texture}return g}function i0(A,M,g){return Math.floor(Math.floor(A/g)/M)}function t0(A,M,g,W0){let H0=A.updateRanges;if(H0.length===0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,M.width,M.height,g,W0,M.data);else{H0.sort((j,t)=>j.start-t.start);let N0=0;for(let j=1;j<H0.length;j++){let t=H0[N0],o=H0[j],Z0=t.start+t.count,K0=i0(o.start,M.width,4),q0=i0(t.start,M.width,4);if(o.start<=Z0+1&&K0===q0&&i0(o.start+o.count-1,M.width,4)===K0)t.count=Math.max(t.count,o.start+o.count-t.start);else++N0,H0[N0]=o}H0.length=N0+1;let i=$.getParameter(J.UNPACK_ROW_LENGTH),e=$.getParameter(J.UNPACK_SKIP_PIXELS),Y0=$.getParameter(J.UNPACK_SKIP_ROWS);$.pixelStorei(J.UNPACK_ROW_LENGTH,M.width);for(let j=0,t=H0.length;j<t;j++){let o=H0[j],Z0=Math.floor(o.start/4),K0=Math.ceil(o.count/4),q0=Z0%M.width,C0=Math.floor(Z0/M.width),P0=K0,R0=1;$.pixelStorei(J.UNPACK_SKIP_PIXELS,q0),$.pixelStorei(J.UNPACK_SKIP_ROWS,C0),$.texSubImage2D(J.TEXTURE_2D,0,q0,C0,P0,1,g,W0,M.data)}A.clearUpdateRanges(),$.pixelStorei(J.UNPACK_ROW_LENGTH,i),$.pixelStorei(J.UNPACK_SKIP_PIXELS,e),$.pixelStorei(J.UNPACK_SKIP_ROWS,Y0)}}function EJ(A,M,g){let W0=J.TEXTURE_2D;if(M.isDataArrayTexture||M.isCompressedArrayTexture)W0=J.TEXTURE_2D_ARRAY;if(M.isData3DTexture)W0=J.TEXTURE_3D;let Q0=_0(A,M),H0=M.source;$.bindTexture(W0,A.__webglTexture,J.TEXTURE0+g);let N0=W.get(H0);if(H0.version!==N0.__version||Q0===!0){if($.activeTexture(J.TEXTURE0+g),(typeof ImageBitmap!=="undefined"&&M.image instanceof ImageBitmap)===!1){let R0=s0.getPrimaries(s0.workingColorSpace),w0=M.colorSpace===Z8?null:s0.getPrimaries(M.colorSpace),p0=M.colorSpace===Z8||R0===w0?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,M.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,p0)}$.pixelStorei(J.UNPACK_ALIGNMENT,M.unpackAlignment);let e=z(M.image,!1,Z.maxTextureSize);e=x0(M,e);let Y0=K.convert(M.format,M.colorSpace),j=K.convert(M.type),t=C(M.internalFormat,Y0,j,M.normalized,M.colorSpace,M.isVideoTexture);u0(W0,M);let o,Z0=M.mipmaps,K0=M.isVideoTexture!==!0,q0=N0.__version===void 0||Q0===!0,C0=H0.dataReady,P0=k(M,e);if(M.isDepthTexture){if(t=O(M.format===b9,M.type),q0)if(K0)$.texStorage2D(J.TEXTURE_2D,1,t,e.width,e.height);else $.texImage2D(J.TEXTURE_2D,0,t,e.width,e.height,0,Y0,j,null)}else if(M.isDataTexture)if(Z0.length>0){if(K0&&q0)$.texStorage2D(J.TEXTURE_2D,P0,t,Z0[0].width,Z0[0].height);for(let R0=0,w0=Z0.length;R0<w0;R0++)if(o=Z0[R0],K0){if(C0)$.texSubImage2D(J.TEXTURE_2D,R0,0,0,o.width,o.height,Y0,j,o.data)}else $.texImage2D(J.TEXTURE_2D,R0,t,o.width,o.height,0,Y0,j,o.data);M.generateMipmaps=!1}else if(K0){if(q0)$.texStorage2D(J.TEXTURE_2D,P0,t,e.width,e.height);if(C0)t0(M,e,Y0,j)}else $.texImage2D(J.TEXTURE_2D,0,t,e.width,e.height,0,Y0,j,e.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){if(K0&&q0)$.texStorage3D(J.TEXTURE_2D_ARRAY,P0,t,Z0[0].width,Z0[0].height,e.depth);for(let R0=0,w0=Z0.length;R0<w0;R0++)if(o=Z0[R0],M.format!==k9)if(Y0!==null)if(K0){if(C0)if(M.layerUpdates.size>0){let p0=YW(o.width,o.height,M.format,M.type);for(let M0 of M.layerUpdates){let QJ=o.data.subarray(M0*p0/o.data.BYTES_PER_ELEMENT,(M0+1)*p0/o.data.BYTES_PER_ELEMENT);$.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,R0,0,0,M0,o.width,o.height,1,Y0,QJ)}}else $.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,R0,0,0,0,o.width,o.height,e.depth,Y0,o.data)}else $.compressedTexImage3D(J.TEXTURE_2D_ARRAY,R0,t,o.width,o.height,e.depth,0,o.data,0,0);else v0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(K0){if(C0)$.texSubImage3D(J.TEXTURE_2D_ARRAY,R0,0,0,0,o.width,o.height,e.depth,Y0,j,o.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,R0,t,o.width,o.height,e.depth,0,Y0,j,o.data);if(M.layerUpdates.size>0)M.clearLayerUpdates()}else{if(K0&&q0)$.texStorage2D(J.TEXTURE_2D,P0,t,Z0[0].width,Z0[0].height);for(let R0=0,w0=Z0.length;R0<w0;R0++)if(o=Z0[R0],M.format!==k9)if(Y0!==null)if(K0){if(C0)$.compressedTexSubImage2D(J.TEXTURE_2D,R0,0,0,o.width,o.height,Y0,o.data)}else $.compressedTexImage2D(J.TEXTURE_2D,R0,t,o.width,o.height,0,o.data);else v0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(K0){if(C0)$.texSubImage2D(J.TEXTURE_2D,R0,0,0,o.width,o.height,Y0,j,o.data)}else $.texImage2D(J.TEXTURE_2D,R0,t,o.width,o.height,0,Y0,j,o.data)}else if(M.isDataArrayTexture)if(K0){if(q0)$.texStorage3D(J.TEXTURE_2D_ARRAY,P0,t,e.width,e.height,e.depth);if(C0)if(M.layerUpdates.size>0){let R0=YW(e.width,e.height,M.format,M.type);for(let w0 of M.layerUpdates){let p0=e.data.subarray(w0*R0/e.data.BYTES_PER_ELEMENT,(w0+1)*R0/e.data.BYTES_PER_ELEMENT);$.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,w0,e.width,e.height,1,Y0,j,p0)}M.clearLayerUpdates()}else $.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,Y0,j,e.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,0,t,e.width,e.height,e.depth,0,Y0,j,e.data);else if(M.isData3DTexture)if(K0){if(q0)$.texStorage3D(J.TEXTURE_3D,P0,t,e.width,e.height,e.depth);if(C0)$.texSubImage3D(J.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,Y0,j,e.data)}else $.texImage3D(J.TEXTURE_3D,0,t,e.width,e.height,e.depth,0,Y0,j,e.data);else if(M.isFramebufferTexture){if(q0)if(K0)$.texStorage2D(J.TEXTURE_2D,P0,t,e.width,e.height);else{let{width:R0,height:w0}=e;for(let p0=0;p0<P0;p0++)$.texImage2D(J.TEXTURE_2D,p0,t,R0,w0,0,Y0,j,null),R0>>=1,w0>>=1}}else if(M.isHTMLTexture){if("texElementImage2D"in J){let R0=J.canvas;if(!R0.hasAttribute("layoutsubtree"))R0.setAttribute("layoutsubtree","true");if(e.parentNode!==R0){R0.appendChild(e),E.add(M),R0.onpaint=(w0)=>{let p0=w0.changedElements;for(let M0 of E)if(p0.includes(M0.image))M0.needsUpdate=!0},R0.requestPaint();return}if(J.texElementImage2D.length===3)J.texElementImage2D(J.TEXTURE_2D,J.RGBA8,e);else{let{RGBA:p0,RGBA:M0,UNSIGNED_BYTE:QJ}=J;J.texElementImage2D(J.TEXTURE_2D,0,p0,M0,QJ,e)}J.texParameteri(J.TEXTURE_2D,J.TEXTURE_MIN_FILTER,J.LINEAR),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_S,J.CLAMP_TO_EDGE),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_T,J.CLAMP_TO_EDGE)}}else if(Z0.length>0){if(K0&&q0){let R0=PJ(Z0[0]);$.texStorage2D(J.TEXTURE_2D,P0,t,R0.width,R0.height)}for(let R0=0,w0=Z0.length;R0<w0;R0++)if(o=Z0[R0],K0){if(C0)$.texSubImage2D(J.TEXTURE_2D,R0,0,0,Y0,j,o)}else $.texImage2D(J.TEXTURE_2D,R0,t,Y0,j,o);M.generateMipmaps=!1}else if(K0){if(q0){let R0=PJ(e);$.texStorage2D(J.TEXTURE_2D,P0,t,R0.width,R0.height)}if(C0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,Y0,j,e)}else $.texImage2D(J.TEXTURE_2D,0,t,Y0,j,e);if(I(M)&&M.mipmapsAutoUpdate===!0)V(W0);if(N0.__version=H0.version,M.onUpdate)M.onUpdate(M)}A.__version=M.version}function LJ(A,M,g){if(M.image.length!==6)return;let W0=_0(A,M),Q0=M.source;$.bindTexture(J.TEXTURE_CUBE_MAP,A.__webglTexture,J.TEXTURE0+g);let H0=W.get(Q0);if(Q0.version!==H0.__version||W0===!0){$.activeTexture(J.TEXTURE0+g);let N0=s0.getPrimaries(s0.workingColorSpace),i=M.colorSpace===Z8?null:s0.getPrimaries(M.colorSpace),e=M.colorSpace===Z8||N0===i?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,M.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),$.pixelStorei(J.UNPACK_ALIGNMENT,M.unpackAlignment),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,e);let Y0=M.isCompressedTexture||M.image[0].isCompressedTexture,j=M.image[0]&&M.image[0].isDataTexture,t=[];for(let M0=0;M0<6;M0++){if(!Y0&&!j)t[M0]=z(M.image[M0],!0,Z.maxCubemapSize);else t[M0]=j?M.image[M0].image:M.image[M0];t[M0]=x0(M,t[M0])}let o=t[0],Z0=K.convert(M.format,M.colorSpace),K0=K.convert(M.type),q0=C(M.internalFormat,Z0,K0,M.normalized,M.colorSpace),C0=M.isVideoTexture!==!0,P0=H0.__version===void 0||W0===!0,R0=Q0.dataReady,w0=k(M,o);u0(J.TEXTURE_CUBE_MAP,M);let p0;if(M.isDepthTexture){if(q0=O(M.format===b9,M.type),P0)if(C0)$.texStorage2D(J.TEXTURE_CUBE_MAP,1,q0,o.width,o.height);else for(let M0=0;M0<6;M0++)$.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,q0,o.width,o.height,0,Z0,K0,null)}else if(Y0){if(C0&&P0)$.texStorage2D(J.TEXTURE_CUBE_MAP,w0,q0,o.width,o.height);for(let M0=0;M0<6;M0++){p0=t[M0].mipmaps;for(let QJ=0;QJ<p0.length;QJ++){let BJ=p0[QJ];if(M.format!==k9)if(Z0!==null)if(C0){if(R0)$.compressedTexSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,0,0,BJ.width,BJ.height,Z0,BJ.data)}else $.compressedTexImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,q0,BJ.width,BJ.height,0,BJ.data);else v0("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,0,0,BJ.width,BJ.height,Z0,K0,BJ.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ,q0,BJ.width,BJ.height,0,Z0,K0,BJ.data)}}}else{if(p0=M.mipmaps,C0&&P0){if(p0.length>0)w0++;let M0=PJ(t[0]);$.texStorage2D(J.TEXTURE_CUBE_MAP,w0,q0,M0.width,M0.height)}for(let M0=0;M0<6;M0++)if(j){if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,0,0,t[M0].width,t[M0].height,Z0,K0,t[M0].data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,q0,t[M0].width,t[M0].height,0,Z0,K0,t[M0].data);for(let QJ=0;QJ<p0.length;QJ++){let E9=p0[QJ].image[M0].image;if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,0,0,E9.width,E9.height,Z0,K0,E9.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,q0,E9.width,E9.height,0,Z0,K0,E9.data)}}else{if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,0,0,Z0,K0,t[M0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,0,q0,Z0,K0,t[M0]);for(let QJ=0;QJ<p0.length;QJ++){let BJ=p0[QJ];if(C0){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,0,0,Z0,K0,BJ.image[M0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+M0,QJ+1,q0,Z0,K0,BJ.image[M0])}}}if(I(M)&&M.mipmapsAutoUpdate===!0)V(J.TEXTURE_CUBE_MAP);if(H0.__version=Q0.version,M.onUpdate)M.onUpdate(M)}A.__version=M.version}function ZJ(A,M,g,W0,Q0,H0){let N0=K.convert(g.format,g.colorSpace),i=K.convert(g.type),e=C(g.internalFormat,N0,i,g.normalized,g.colorSpace),Y0=W.get(M),j=W.get(g);if(j.__renderTarget=M,!Y0.__hasExternalTextures){let t=Math.max(1,M.width>>H0),o=Math.max(1,M.height>>H0);if(Q0===J.TEXTURE_3D||Q0===J.TEXTURE_2D_ARRAY)$.texImage3D(Q0,H0,e,t,o,M.depth,0,N0,i,null);else $.texImage2D(Q0,H0,e,t,o,0,N0,i,null)}if($.bindFramebuffer(J.FRAMEBUFFER,A),KJ(M))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,W0,Q0,j.__webglTexture,0,D0(M));else if(Q0===J.TEXTURE_2D||Q0>=J.TEXTURE_CUBE_MAP_POSITIVE_X&&Q0<=J.TEXTURE_CUBE_MAP_NEGATIVE_Z)J.framebufferTexture2D(J.FRAMEBUFFER,W0,Q0,j.__webglTexture,H0);$.bindFramebuffer(J.FRAMEBUFFER,null)}function YJ(A,M,g){if(J.bindRenderbuffer(J.RENDERBUFFER,A),M.depthBuffer){let W0=M.depthTexture,Q0=W0&&W0.isDepthTexture?W0.type:null,H0=O(M.stencilBuffer,Q0),N0=M.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(KJ(M))Y.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,D0(M),H0,M.width,M.height);else if(g)J.renderbufferStorageMultisample(J.RENDERBUFFER,D0(M),H0,M.width,M.height);else J.renderbufferStorage(J.RENDERBUFFER,H0,M.width,M.height);J.framebufferRenderbuffer(J.FRAMEBUFFER,N0,J.RENDERBUFFER,A)}else{let W0=M.textures;for(let Q0=0;Q0<W0.length;Q0++){let H0=W0[Q0],N0=K.convert(H0.format,H0.colorSpace),i=K.convert(H0.type),e=C(H0.internalFormat,N0,i,H0.normalized,H0.colorSpace);if(KJ(M))Y.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,D0(M),e,M.width,M.height);else if(g)J.renderbufferStorageMultisample(J.RENDERBUFFER,D0(M),e,M.width,M.height);else J.renderbufferStorage(J.RENDERBUFFER,e,M.width,M.height)}}J.bindRenderbuffer(J.RENDERBUFFER,null)}function VJ(A,M,g){let W0=M.isWebGLCubeRenderTarget===!0;if($.bindFramebuffer(J.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q0=W.get(M.depthTexture);Q0.__renderTarget=M;let H0=W0?M.depthTexture.image[0]:M.depthTexture.image;if(!Q0.__webglTexture||H0.width!==M.width||H0.height!==M.height)H0.width=M.width,H0.height=M.height,M.depthTexture.needsUpdate=!0;if(W0)E0(M.depthTexture,0);else X0(M.depthTexture,0);let N0=Q0.__webglTexture,i=D0(M),e=W0?J.TEXTURE_CUBE_MAP_POSITIVE_X+g:J.TEXTURE_2D,Y0=M.depthTexture.format===b9?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(M.depthTexture.format===p8)if(KJ(M))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,Y0,e,N0,0,i);else J.framebufferTexture2D(J.FRAMEBUFFER,Y0,e,N0,0);else if(M.depthTexture.format===b9)if(KJ(M))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,Y0,e,N0,0,i);else J.framebufferTexture2D(J.FRAMEBUFFER,Y0,e,N0,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function xJ(A){let M=W.get(A),g=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){let W0=A.depthTexture;if(M.__depthDisposeCallback)M.__depthDisposeCallback();if(W0){let Q0=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,W0.removeEventListener("dispose",Q0)};W0.addEventListener("dispose",Q0),M.__depthDisposeCallback=Q0}M.__boundDepthTexture=W0}if(A.depthTexture&&!M.__autoAllocateDepthBuffer)if(g)for(let W0=0;W0<6;W0++)VJ(M.__webglFramebuffer[W0],A,W0);else if(A.texture.mipmaps.length>0)VJ(M.__webglFramebuffer[0],A,0);else VJ(M.__webglFramebuffer,A,0);else if(g){M.__webglDepthbuffer=[];for(let W0=0;W0<6;W0++)if($.bindFramebuffer(J.FRAMEBUFFER,M.__webglFramebuffer[W0]),M.__webglDepthbuffer[W0]===void 0)M.__webglDepthbuffer[W0]=J.createRenderbuffer(),YJ(M.__webglDepthbuffer[W0],A,!1);else{let Q0=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,H0=M.__webglDepthbuffer[W0];J.bindRenderbuffer(J.RENDERBUFFER,H0),J.framebufferRenderbuffer(J.FRAMEBUFFER,Q0,J.RENDERBUFFER,H0)}}else{if(A.texture.mipmaps.length>0)$.bindFramebuffer(J.FRAMEBUFFER,M.__webglFramebuffer[0]);else $.bindFramebuffer(J.FRAMEBUFFER,M.__webglFramebuffer);if(M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=J.createRenderbuffer(),YJ(M.__webglDepthbuffer,A,!1);else{let Q0=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,H0=M.__webglDepthbuffer;J.bindRenderbuffer(J.RENDERBUFFER,H0),J.framebufferRenderbuffer(J.FRAMEBUFFER,Q0,J.RENDERBUFFER,H0)}}$.bindFramebuffer(J.FRAMEBUFFER,null)}function oJ(A,M,g){let W0=W.get(A);if(M!==void 0)ZJ(W0.__webglFramebuffer,A,A.texture,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,0);if(g!==void 0)xJ(A)}function f(A){let M=A.texture,g=W.get(A),W0=W.get(M);A.addEventListener("dispose",T),w(A);let Q0=A.textures,H0=A.isWebGLCubeRenderTarget===!0,N0=Q0.length>1;if(!N0){if(W0.__webglTexture===void 0)W0.__webglTexture=J.createTexture();W0.__version=M.version,H.memory.textures++}if(H0){g.__webglFramebuffer=[];for(let i=0;i<6;i++)if(M.mipmaps.length>0){g.__webglFramebuffer[i]=[];for(let e=0;e<M.mipmaps.length;e++)g.__webglFramebuffer[i][e]=J.createFramebuffer()}else g.__webglFramebuffer[i]=J.createFramebuffer()}else{if(M.mipmaps.length>0){g.__webglFramebuffer=[];for(let i=0;i<M.mipmaps.length;i++)g.__webglFramebuffer[i]=J.createFramebuffer()}else g.__webglFramebuffer=J.createFramebuffer();if(N0)for(let i=0,e=Q0.length;i<e;i++){let Y0=W.get(Q0[i]);if(Y0.__webglTexture===void 0)Y0.__webglTexture=J.createTexture(),H.memory.textures++}if(A.samples>0&&KJ(A)===!1){g.__webglMultisampledFramebuffer=J.createFramebuffer(),g.__webglColorRenderbuffer=[],$.bindFramebuffer(J.FRAMEBUFFER,g.__webglMultisampledFramebuffer);for(let i=0;i<Q0.length;i++){let e=Q0[i];g.__webglColorRenderbuffer[i]=J.createRenderbuffer(),J.bindRenderbuffer(J.RENDERBUFFER,g.__webglColorRenderbuffer[i]);let Y0=K.convert(e.format,e.colorSpace),j=K.convert(e.type),t=C(e.internalFormat,Y0,j,e.normalized,e.colorSpace,A.isXRRenderTarget===!0),o=D0(A);J.renderbufferStorageMultisample(J.RENDERBUFFER,o,t,A.width,A.height),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+i,J.RENDERBUFFER,g.__webglColorRenderbuffer[i])}if(J.bindRenderbuffer(J.RENDERBUFFER,null),A.depthBuffer)g.__webglDepthRenderbuffer=J.createRenderbuffer(),YJ(g.__webglDepthRenderbuffer,A,!0);$.bindFramebuffer(J.FRAMEBUFFER,null)}}if(H0){$.bindTexture(J.TEXTURE_CUBE_MAP,W0.__webglTexture),u0(J.TEXTURE_CUBE_MAP,M);for(let i=0;i<6;i++)if(M.mipmaps.length>0)for(let e=0;e<M.mipmaps.length;e++)ZJ(g.__webglFramebuffer[i][e],A,M,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+i,e);else ZJ(g.__webglFramebuffer[i],A,M,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);if(I(M))V(J.TEXTURE_CUBE_MAP);else if(M.mipmaps.length>0)J.texParameteri(J.TEXTURE_CUBE_MAP,J.TEXTURE_MAX_LEVEL,M.mipmaps.length-1);$.unbindTexture()}else if(N0){for(let i=0,e=Q0.length;i<e;i++){let Y0=Q0[i],j=W.get(Y0),t=J.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)t=A.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(t,j.__webglTexture),u0(t,Y0),ZJ(g.__webglFramebuffer,A,Y0,J.COLOR_ATTACHMENT0+i,t,0),I(Y0))V(t)}$.unbindTexture()}else{let i=J.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)i=A.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(i,W0.__webglTexture),u0(i,M),M.mipmaps.length>0)for(let e=0;e<M.mipmaps.length;e++)ZJ(g.__webglFramebuffer[e],A,M,J.COLOR_ATTACHMENT0,i,e);else ZJ(g.__webglFramebuffer,A,M,J.COLOR_ATTACHMENT0,i,0);if(I(M))V(i);else if(M.mipmaps.length>0)J.texParameteri(i,J.TEXTURE_MAX_LEVEL,M.mipmaps.length-1);$.unbindTexture()}if(A.depthBuffer)xJ(A)}function aJ(A){let M=A.textures;for(let g=0,W0=M.length;g<W0;g++){let Q0=M[g];if(I(Q0)&&Q0.mipmapsAutoUpdate===!0){let H0=_(A),N0=W.get(Q0).__webglTexture;$.bindTexture(H0,N0),V(H0),$.unbindTexture()}}}let JJ=[];function kJ(A){if(A.samples>0){if(KJ(A)===!1){let{textures:M,width:g,height:W0}=A,Q0=J.COLOR_BUFFER_BIT,H0=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,N0=W.get(A),i=M.length>1;if(i)for(let Y0=0;Y0<M.length;Y0++)$.bindFramebuffer(J.FRAMEBUFFER,N0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+Y0,J.RENDERBUFFER,null),$.bindFramebuffer(J.FRAMEBUFFER,N0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+Y0,J.TEXTURE_2D,null,0);if($.bindFramebuffer(J.READ_FRAMEBUFFER,N0.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0)$.bindFramebuffer(J.DRAW_FRAMEBUFFER,N0.__webglFramebuffer[0]);else $.bindFramebuffer(J.DRAW_FRAMEBUFFER,N0.__webglFramebuffer);for(let Y0=0;Y0<M.length;Y0++){if(A.resolveDepthBuffer){if(A.depthBuffer)Q0|=J.DEPTH_BUFFER_BIT;if(A.stencilBuffer&&A.resolveStencilBuffer)Q0|=J.STENCIL_BUFFER_BIT}if(i){J.framebufferRenderbuffer(J.READ_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.RENDERBUFFER,N0.__webglColorRenderbuffer[Y0]);let j=W.get(M[Y0]).__webglTexture;J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,j,0)}if(J.blitFramebuffer(0,0,g,W0,0,0,g,W0,Q0,J.NEAREST),X===!0){if(JJ.length=0,JJ.push(J.COLOR_ATTACHMENT0+Y0),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1)JJ.push(H0);J.invalidateFramebuffer(J.READ_FRAMEBUFFER,JJ)}}if($.bindFramebuffer(J.READ_FRAMEBUFFER,null),$.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),i)for(let Y0=0;Y0<M.length;Y0++){$.bindFramebuffer(J.FRAMEBUFFER,N0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+Y0,J.RENDERBUFFER,N0.__webglColorRenderbuffer[Y0]);let j=W.get(M[Y0]).__webglTexture;$.bindFramebuffer(J.FRAMEBUFFER,N0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+Y0,J.TEXTURE_2D,j,0)}$.bindFramebuffer(J.DRAW_FRAMEBUFFER,N0.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&X){let M=A.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;J.invalidateFramebuffer(J.DRAW_FRAMEBUFFER,[M])}}}function D0(A){return Math.min(Z.maxSamples,A.samples)}function KJ(A){let M=W.get(A);return A.samples>0&&Q.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function j0(A){let M=H.render.frame;if(G.get(A)!==M)G.set(A,M),A.update()}function x0(A,M){let{colorSpace:g,format:W0,type:Q0}=A;if(A.isCompressedTexture===!0||A.isVideoTexture===!0)return M;if(g!==A$&&g!==Z8)if(s0.getTransfer(g)===WJ){if(W0!==k9||Q0!==$9)v0("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else f0("WebGLTextures: Unsupported texture color space:",g);return M}function PJ(A){if(typeof HTMLImageElement!=="undefined"&&A instanceof HTMLImageElement)U.width=A.naturalWidth||A.width,U.height=A.naturalHeight||A.height;else if(typeof VideoFrame!=="undefined"&&A instanceof VideoFrame)U.width=A.displayWidth,U.height=A.displayHeight;else U.width=A.width,U.height=A.height;return U}this.allocateTextureUnit=h,this.resetTextureUnits=r,this.getTextureUnits=a,this.setTextureUnits=s,this.setTexture2D=X0,this.setTexture2DArray=V0,this.setTexture3D=k0,this.setTextureCube=E0,this.rebindTextures=oJ,this.setupRenderTarget=f,this.updateRenderTargetMipmap=aJ,this.updateMultisampleRenderTarget=kJ,this.setupDepthRenderbuffer=xJ,this.setupFrameBufferTexture=ZJ,this.useMultisampledRTT=KJ,this.dispose=x}function D5(J,Q){function $(W,Z=Z8){let K,H=s0.getTransfer(Z);if(W===$9)return J.UNSIGNED_BYTE;if(W===dQ)return J.UNSIGNED_SHORT_4_4_4_4;if(W===uQ)return J.UNSIGNED_SHORT_5_5_5_1;if(W===iZ)return J.UNSIGNED_INT_5_9_9_9_REV;if(W===oZ)return J.UNSIGNED_INT_10F_11F_11F_REV;if(W===nZ)return J.BYTE;if(W===sZ)return J.SHORT;if(W===L7)return J.UNSIGNED_SHORT;if(W===lQ)return J.INT;if(W===f9)return J.UNSIGNED_INT;if(W===V9)return J.FLOAT;if(W===U9)return J.HALF_FLOAT;if(W===aZ)return J.ALPHA;if(W===rZ)return J.RGB;if(W===k9)return J.RGBA;if(W===p8)return J.DEPTH_COMPONENT;if(W===b9)return J.DEPTH_STENCIL;if(W===tZ)return J.RED;if(W===cQ)return J.RED_INTEGER;if(W===W8)return J.RG;if(W===nQ)return J.RG_INTEGER;if(W===sQ)return J.RGBA_INTEGER;if(W===M6||W===L6||W===V6||W===k6)if(H===WJ)if(K=Q.get("WEBGL_compressed_texture_s3tc_srgb"),K!==null){if(W===M6)return K.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(W===L6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(W===V6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(W===k6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(K=Q.get("WEBGL_compressed_texture_s3tc"),K!==null){if(W===M6)return K.COMPRESSED_RGB_S3TC_DXT1_EXT;if(W===L6)return K.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(W===V6)return K.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(W===k6)return K.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(W===iQ||W===oQ||W===aQ||W===rQ)if(K=Q.get("WEBGL_compressed_texture_pvrtc"),K!==null){if(W===iQ)return K.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(W===oQ)return K.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(W===aQ)return K.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(W===rQ)return K.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(W===tQ||W===eQ||W===J$||W===Q$||W===$$||W===B6||W===W$)if(K=Q.get("WEBGL_compressed_texture_etc"),K!==null){if(W===tQ||W===eQ)return H===WJ?K.COMPRESSED_SRGB8_ETC2:K.COMPRESSED_RGB8_ETC2;if(W===J$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:K.COMPRESSED_RGBA8_ETC2_EAC;if(W===Q$)return K.COMPRESSED_R11_EAC;if(W===$$)return K.COMPRESSED_SIGNED_R11_EAC;if(W===B6)return K.COMPRESSED_RG11_EAC;if(W===W$)return K.COMPRESSED_SIGNED_RG11_EAC}else return null;if(W===Z$||W===K$||W===H$||W===Y$||W===X$||W===U$||W===N$||W===G$||W===E$||W===q$||W===F$||W===D$||W===O$||W===R$)if(K=Q.get("WEBGL_compressed_texture_astc"),K!==null){if(W===Z$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:K.COMPRESSED_RGBA_ASTC_4x4_KHR;if(W===K$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:K.COMPRESSED_RGBA_ASTC_5x4_KHR;if(W===H$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:K.COMPRESSED_RGBA_ASTC_5x5_KHR;if(W===Y$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:K.COMPRESSED_RGBA_ASTC_6x5_KHR;if(W===X$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:K.COMPRESSED_RGBA_ASTC_6x6_KHR;if(W===U$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:K.COMPRESSED_RGBA_ASTC_8x5_KHR;if(W===N$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:K.COMPRESSED_RGBA_ASTC_8x6_KHR;if(W===G$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:K.COMPRESSED_RGBA_ASTC_8x8_KHR;if(W===E$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:K.COMPRESSED_RGBA_ASTC_10x5_KHR;if(W===q$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:K.COMPRESSED_RGBA_ASTC_10x6_KHR;if(W===F$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:K.COMPRESSED_RGBA_ASTC_10x8_KHR;if(W===D$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:K.COMPRESSED_RGBA_ASTC_10x10_KHR;if(W===O$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:K.COMPRESSED_RGBA_ASTC_12x10_KHR;if(W===R$)return H===WJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:K.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(W===M$||W===L$||W===V$)if(K=Q.get("EXT_texture_compression_bptc"),K!==null){if(W===M$)return H===WJ?K.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:K.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(W===L$)return K.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(W===V$)return K.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(W===k$||W===B$||W===z6||W===z$)if(K=Q.get("EXT_texture_compression_rgtc"),K!==null){if(W===k$)return K.COMPRESSED_RED_RGTC1_EXT;if(W===B$)return K.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(W===z6)return K.COMPRESSED_RED_GREEN_RGTC2_EXT;if(W===z$)return K.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(W===$8)return J.UNSIGNED_INT_24_8;return J[W]!==void 0?J[W]:null}return{convert:$}}var O5=`
void main() {

\tgl_Position = vec4( position, 1.0 );

}`,R5=`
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

}`;class XH{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(J,Q){if(this.texture===null){let $=new b6(J.texture);if(J.depthNear!==Q.depthNear||J.depthFar!==Q.depthFar)this.depthNear=J.depthNear,this.depthFar=J.depthFar;this.texture=$}}getMesh(J){if(this.texture!==null){if(this.mesh===null){let Q=J.cameras[0].viewport,$=new A9({vertexShader:O5,fragmentShader:R5,uniforms:{depthColor:{value:this.texture},depthWidth:{value:Q.z},depthHeight:{value:Q.w}}});this.mesh=new GJ(new X8(20,20),$)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class UH extends B9{constructor(J,Q){super();let $=this,W=null,Z=1,K=null,H="local-floor",Y=1,X=null,U=null,G=null,E=null,N=null,q=null,R=typeof XRWebGLBinding!=="undefined",B=new XH,D={},F=Q.getContextAttributes(),z=null,I=null,V=[],_=[],C=new F0,O=null,k=null,w=new hJ;w.viewport=new NJ;let d=new hJ;d.viewport=new NJ;let S=[w,d],T=new ZW,m=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(h){let J0=V[h];if(J0===void 0)J0=new k7,V[h]=J0;return J0.getTargetRaySpace()},this.getControllerGrip=function(h){let J0=V[h];if(J0===void 0)J0=new k7,V[h]=J0;return J0.getGripSpace()},this.getHand=function(h){let J0=V[h];if(J0===void 0)J0=new k7,V[h]=J0;return J0.getHandSpace()};function x(h){let J0=_.indexOf(h.inputSource);if(J0===-1)return;let X0=V[J0];if(X0!==void 0)X0.update(h.inputSource,h.frame,X||K),X0.dispatchEvent({type:h.type,data:h.inputSource})}function u(){W.removeEventListener("select",x),W.removeEventListener("selectstart",x),W.removeEventListener("selectend",x),W.removeEventListener("squeeze",x),W.removeEventListener("squeezestart",x),W.removeEventListener("squeezeend",x),W.removeEventListener("end",u),W.removeEventListener("inputsourceschange",b);for(let h=0;h<V.length;h++){let J0=_[h];if(J0===null)continue;_[h]=null,V[h].disconnect(J0)}m=null,P=null,B.reset();for(let h in D)delete D[h];if(J.setRenderTarget(z),N=null,E=null,G=null,W=null,I=null,s.stop(),$.isPresenting=!1,J.setPixelRatio(O),J.setSize(C.width,C.height,!1),k!==null){let h=k.camera;h.fov=k.fov,h.zoom=k.zoom,h.updateProjectionMatrix(),k=null}$.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(h){if(Z=h,$.isPresenting===!0)v0("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(h){if(H=h,$.isPresenting===!0)v0("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return X||K},this.setReferenceSpace=function(h){X=h},this.getBaseLayer=function(){return E!==null?E:N},this.getBinding=function(){if(G===null&&R)G=new XRWebGLBinding(W,Q);return G},this.getFrame=function(){return q},this.getSession=function(){return W},this.setSession=async function(h){if(W=h,W!==null){if(z=J.getRenderTarget(),W.addEventListener("select",x),W.addEventListener("selectstart",x),W.addEventListener("selectend",x),W.addEventListener("squeeze",x),W.addEventListener("squeezestart",x),W.addEventListener("squeezeend",x),W.addEventListener("end",u),W.addEventListener("inputsourceschange",b),F.xrCompatible!==!0)await Q.makeXRCompatible();if(O=J.getPixelRatio(),J.getSize(C),!(R&&("createProjectionLayer"in XRWebGLBinding.prototype))){let X0={antialias:F.antialias,alpha:!0,depth:F.depth,stencil:F.stencil,framebufferScaleFactor:Z};N=new XRWebGLLayer(W,Q,X0),W.updateRenderState({baseLayer:N}),J.setPixelRatio(1),J.setSize(N.framebufferWidth,N.framebufferHeight,!1),I=new nJ(N.framebufferWidth,N.framebufferHeight,{format:k9,type:$9,colorSpace:J.outputColorSpace,stencilBuffer:F.stencil,resolveDepthBuffer:N.ignoreDepthValues===!1,resolveStencilBuffer:N.ignoreDepthValues===!1,storeMultisampledDepthBuffer:N.ignoreDepthValues===!1,storeMultisampledStencilBuffer:N.ignoreDepthValues===!1})}else{let X0=null,V0=null,k0=null;if(F.depth)k0=F.stencil?Q.DEPTH24_STENCIL8:Q.DEPTH_COMPONENT24,X0=F.stencil?b9:p8,V0=F.stencil?$8:f9;let E0={colorFormat:Q.RGBA8,depthFormat:k0,scaleFactor:Z};G=this.getBinding(),E=G.createProjectionLayer(E0),W.updateRenderState({layers:[E]}),J.setPixelRatio(1),J.setSize(E.textureWidth,E.textureHeight,!1),I=new nJ(E.textureWidth,E.textureHeight,{format:k9,type:$9,depthTexture:new x9(E.textureWidth,E.textureHeight,V0,void 0,void 0,void 0,void 0,void 0,void 0,X0),stencilBuffer:F.stencil,colorSpace:J.outputColorSpace,samples:F.antialias?4:0,resolveDepthBuffer:E.ignoreDepthValues===!1,resolveStencilBuffer:E.ignoreDepthValues===!1,storeMultisampledDepthBuffer:E.ignoreDepthValues===!1,storeMultisampledStencilBuffer:E.ignoreDepthValues===!1})}I.isXRRenderTarget=!0,this.setFoveation(Y),X=null,K=await W.requestReferenceSpace(H),s.setContext(W),s.start(),$.isPresenting=!0,$.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(W!==null)return W.environmentBlendMode},this.getDepthTexture=function(){return B.getDepthTexture()};function b(h){for(let J0=0;J0<h.removed.length;J0++){let X0=h.removed[J0],V0=_.indexOf(X0);if(V0>=0)_[V0]=null,V[V0].disconnect(X0)}for(let J0=0;J0<h.added.length;J0++){let X0=h.added[J0],V0=_.indexOf(X0);if(V0===-1){for(let E0=0;E0<V.length;E0++)if(E0>=_.length){_.push(X0),V0=E0;break}else if(_[E0]===null){_[E0]=X0,V0=E0;break}if(V0===-1)break}let k0=V[V0];if(k0)k0.connect(X0)}}function $0(h,J0){if(J0===null)h.matrixWorld.copy(h.matrix);else h.matrixWorld.multiplyMatrices(J0.matrixWorld,h.matrix);h.matrixWorldInverse.copy(h.matrixWorld).invert()}this.updateCamera=function(h){if(W===null)return;let{near:J0,far:X0}=h;if(B.texture!==null){if(B.depthNear>0)J0=B.depthNear;if(B.depthFar>0)X0=B.depthFar}if(T.near=d.near=w.near=J0,T.far=d.far=w.far=X0,m!==T.near||P!==T.far)W.updateRenderState({depthNear:T.near,depthFar:T.far}),m=T.near,P=T.far;T.layers.mask=h.layers.mask|6,w.layers.mask=T.layers.mask&-5,d.layers.mask=T.layers.mask&-3;let V0=h.parent,k0=T.cameras;$0(T,V0);for(let E0=0;E0<k0.length;E0++)$0(k0[E0],V0);if(T.projectionMatrix.copy(w.projectionMatrix),T.projectionMatrixInverse.copy(w.projectionMatrixInverse),k===null&&h.isPerspectiveCamera)k={camera:h,fov:h.fov,zoom:h.zoom};c(h,T,V0)};function c(h,J0,X0){if(X0===null)h.matrix.copy(J0.matrixWorld);else h.matrix.copy(X0.matrixWorld),h.matrix.invert(),h.matrix.multiply(J0.matrixWorld);if(h.matrix.decompose(h.position,h.quaternion,h.scale),h.updateMatrixWorld(!0),h.projectionMatrix.copy(J0.projectionMatrix),h.projectionMatrixInverse.copy(J0.projectionMatrixInverse),h.isPerspectiveCamera)h.fov=G6*2*Math.atan(1/h.projectionMatrix.elements[5]),h.zoom=1}this.getCamera=function(){return T},this.getFoveation=function(){if(E===null&&N===null)return;return Y},this.setFoveation=function(h){if(Y=h,E!==null)E.fixedFoveation=h;if(N!==null&&N.fixedFoveation!==void 0)N.fixedFoveation=h},this.hasDepthSensing=function(){return B.texture!==null},this.getDepthSensingMesh=function(){return B.getMesh(T)},this.getCameraTexture=function(h){return D[h]};let r=null;function a(h,J0){if(U=J0.getViewerPose(X||K),q=J0,U!==null){let X0=U.views;if(N!==null)J.setRenderTargetFramebuffer(I,N.framebuffer),J.setRenderTarget(I);let V0=!1;if(X0.length!==T.cameras.length)T.cameras.length=0,V0=!0;for(let y0=0;y0<X0.length;y0++){let T0=X0[y0],u0=null;if(N!==null)u0=N.getViewport(T0);else{let i0=G.getViewSubImage(E,T0);if(u0=i0.viewport,y0===0)J.setRenderTargetTextures(I,i0.colorTexture,i0.depthStencilTexture),J.setRenderTarget(I)}let _0=S[y0];if(_0===void 0)_0=new hJ,_0.layers.enable(y0),_0.viewport=new NJ,S[y0]=_0;if(_0.matrix.fromArray(T0.transform.matrix),_0.matrix.decompose(_0.position,_0.quaternion,_0.scale),_0.projectionMatrix.fromArray(T0.projectionMatrix),_0.projectionMatrixInverse.copy(_0.projectionMatrix).invert(),_0.viewport.set(u0.x,u0.y,u0.width,u0.height),y0===0)T.matrix.copy(_0.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale);if(V0===!0)T.cameras.push(_0)}let k0=W.enabledFeatures;if(k0&&k0.includes("depth-sensing")&&W.depthUsage=="gpu-optimized"&&R){G=$.getBinding();let y0=G.getDepthInformation(X0[0]);if(y0&&y0.isValid&&y0.texture)B.init(y0,W.renderState)}if(k0&&k0.includes("camera-access")&&R){J.state.unbindTexture(),G=$.getBinding();for(let y0=0;y0<X0.length;y0++){let T0=X0[y0].camera;if(T0){let u0=D[T0];if(!u0)u0=new b6,D[T0]=u0;let _0=G.getCameraImage(T0);u0.sourceTexture=_0}}}}for(let X0=0;X0<V.length;X0++){let V0=_[X0],k0=V[X0];if(V0!==null&&k0!==void 0)k0.update(V0,J0,X||K)}if(r)r(h,J0);if(J0.detectedPlanes)$.dispatchEvent({type:"planesdetected",data:J0});q=null}let s=new sK;s.setAnimationLoop(a),this.setAnimationLoop=function(h){r=h},this.dispose=function(){}}}var M5=new r0,NH=new h0;NH.set(-1,0,0,0,1,0,0,0,1);function L5(J,Q){function $(D,F){if(D.matrixAutoUpdate===!0)D.updateMatrix();F.value.copy(D.matrix)}function W(D,F){if(F.color.getRGB(D.fogColor.value,u$(J)),F.isFog)D.fogNear.value=F.near,D.fogFar.value=F.far;else if(F.isFogExp2)D.fogDensity.value=F.density}function Z(D,F,z,I,V){if(F.isNodeMaterial)F.uniformsNeedUpdate=!1;else if(F.isMeshBasicMaterial)K(D,F);else if(F.isMeshLambertMaterial){if(K(D,F),F.envMap)D.envMapIntensity.value=F.envMapIntensity}else if(F.isMeshToonMaterial)K(D,F),E(D,F);else if(F.isMeshPhongMaterial){if(K(D,F),G(D,F),F.envMap)D.envMapIntensity.value=F.envMapIntensity}else if(F.isMeshStandardMaterial){if(K(D,F),N(D,F),F.isMeshPhysicalMaterial)q(D,F,V)}else if(F.isMeshMatcapMaterial)K(D,F),R(D,F);else if(F.isMeshDepthMaterial)K(D,F);else if(F.isMeshDistanceMaterial)K(D,F),B(D,F);else if(F.isMeshNormalMaterial)K(D,F);else if(F.isLineBasicMaterial){if(H(D,F),F.isLineDashedMaterial)Y(D,F)}else if(F.isPointsMaterial)X(D,F,z,I);else if(F.isSpriteMaterial)U(D,F);else if(F.isShadowMaterial)D.color.value.copy(F.color),D.opacity.value=F.opacity;else if(F.isShaderMaterial)F.uniformsNeedUpdate=!1}function K(D,F){if(D.opacity.value=F.opacity,F.color)D.diffuse.value.copy(F.color);if(F.emissive)D.emissive.value.copy(F.emissive).multiplyScalar(F.emissiveIntensity);if(F.map)D.map.value=F.map,$(F.map,D.mapTransform);if(F.alphaMap)D.alphaMap.value=F.alphaMap,$(F.alphaMap,D.alphaMapTransform);if(F.bumpMap){if(D.bumpMap.value=F.bumpMap,$(F.bumpMap,D.bumpMapTransform),D.bumpScale.value=F.bumpScale,F.side===vJ)D.bumpScale.value*=-1}if(F.normalMap){if(D.normalMap.value=F.normalMap,$(F.normalMap,D.normalMapTransform),D.normalScale.value.copy(F.normalScale),F.side===vJ)D.normalScale.value.negate()}if(F.displacementMap)D.displacementMap.value=F.displacementMap,$(F.displacementMap,D.displacementMapTransform),D.displacementScale.value=F.displacementScale,D.displacementBias.value=F.displacementBias;if(F.emissiveMap)D.emissiveMap.value=F.emissiveMap,$(F.emissiveMap,D.emissiveMapTransform);if(F.specularMap)D.specularMap.value=F.specularMap,$(F.specularMap,D.specularMapTransform);if(F.alphaTest>0)D.alphaTest.value=F.alphaTest;let z=Q.get(F),I=z.envMap,V=z.envMapRotation;if(I){if(D.envMap.value=I,D.envMapRotation.value.setFromMatrix4(M5.makeRotationFromEuler(V)).transpose(),I.isCubeTexture&&I.isRenderTargetTexture===!1)D.envMapRotation.value.premultiply(NH);D.reflectivity.value=F.reflectivity,D.ior.value=F.ior,D.refractionRatio.value=F.refractionRatio}if(F.lightMap)D.lightMap.value=F.lightMap,D.lightMapIntensity.value=F.lightMapIntensity,$(F.lightMap,D.lightMapTransform);if(F.aoMap)D.aoMap.value=F.aoMap,D.aoMapIntensity.value=F.aoMapIntensity,$(F.aoMap,D.aoMapTransform)}function H(D,F){if(D.diffuse.value.copy(F.color),D.opacity.value=F.opacity,F.map)D.map.value=F.map,$(F.map,D.mapTransform)}function Y(D,F){D.dashSize.value=F.dashSize,D.totalSize.value=F.dashSize+F.gapSize,D.scale.value=F.scale}function X(D,F,z,I){if(D.diffuse.value.copy(F.color),D.opacity.value=F.opacity,D.size.value=F.size*z,D.scale.value=I*0.5,F.map)D.map.value=F.map,$(F.map,D.uvTransform);if(F.alphaMap)D.alphaMap.value=F.alphaMap,$(F.alphaMap,D.alphaMapTransform);if(F.alphaTest>0)D.alphaTest.value=F.alphaTest}function U(D,F){if(D.diffuse.value.copy(F.color),D.opacity.value=F.opacity,D.rotation.value=F.rotation,F.map)D.map.value=F.map,$(F.map,D.mapTransform);if(F.alphaMap)D.alphaMap.value=F.alphaMap,$(F.alphaMap,D.alphaMapTransform);if(F.alphaTest>0)D.alphaTest.value=F.alphaTest}function G(D,F){D.specular.value.copy(F.specular),D.shininess.value=Math.max(F.shininess,0.0001)}function E(D,F){if(F.gradientMap)D.gradientMap.value=F.gradientMap}function N(D,F){if(D.metalness.value=F.metalness,F.metalnessMap)D.metalnessMap.value=F.metalnessMap,$(F.metalnessMap,D.metalnessMapTransform);if(D.roughness.value=F.roughness,F.roughnessMap)D.roughnessMap.value=F.roughnessMap,$(F.roughnessMap,D.roughnessMapTransform);if(F.envMap)D.envMapIntensity.value=F.envMapIntensity}function q(D,F,z){if(D.ior.value=F.ior,F.diffuseRoughness>0){if(D.diffuseRoughness.value=F.diffuseRoughness,F.diffuseRoughnessMap)D.diffuseRoughnessMap.value=F.diffuseRoughnessMap,$(F.diffuseRoughnessMap,D.diffuseRoughnessMapTransform)}if(F.sheen>0){if(D.sheenColor.value.copy(F.sheenColor).multiplyScalar(F.sheen),D.sheenRoughness.value=F.sheenRoughness,F.sheenColorMap)D.sheenColorMap.value=F.sheenColorMap,$(F.sheenColorMap,D.sheenColorMapTransform);if(F.sheenRoughnessMap)D.sheenRoughnessMap.value=F.sheenRoughnessMap,$(F.sheenRoughnessMap,D.sheenRoughnessMapTransform)}if(F.clearcoat>0){if(D.clearcoat.value=F.clearcoat,D.clearcoatRoughness.value=F.clearcoatRoughness,F.clearcoatMap)D.clearcoatMap.value=F.clearcoatMap,$(F.clearcoatMap,D.clearcoatMapTransform);if(F.clearcoatRoughnessMap)D.clearcoatRoughnessMap.value=F.clearcoatRoughnessMap,$(F.clearcoatRoughnessMap,D.clearcoatRoughnessMapTransform);if(F.clearcoatNormalMap){if(D.clearcoatNormalMap.value=F.clearcoatNormalMap,$(F.clearcoatNormalMap,D.clearcoatNormalMapTransform),D.clearcoatNormalScale.value.copy(F.clearcoatNormalScale),F.side===vJ)D.clearcoatNormalScale.value.negate()}}if(F.dispersion>0)D.dispersion.value=F.dispersion;if(F.retroreflectivity>0)D.retroreflectivity.value=F.retroreflectivity;if(F.iridescence>0){if(D.iridescence.value=F.iridescence,D.iridescenceIOR.value=F.iridescenceIOR,D.iridescenceThicknessMinimum.value=F.iridescenceThicknessMinimum,D.iridescenceThicknessMaximum.value=F.iridescenceThicknessMaximum,F.iridescenceMap)D.iridescenceMap.value=F.iridescenceMap,$(F.iridescenceMap,D.iridescenceMapTransform);if(F.iridescenceThicknessMap)D.iridescenceThicknessMap.value=F.iridescenceThicknessMap,$(F.iridescenceThicknessMap,D.iridescenceThicknessMapTransform)}if(F.transmission>0){if(D.transmission.value=F.transmission,D.transmissionSamplerMap.value=z.texture,D.transmissionSamplerSize.value.set(z.width,z.height),F.transmissionMap)D.transmissionMap.value=F.transmissionMap,$(F.transmissionMap,D.transmissionMapTransform);if(D.thickness.value=F.thickness,F.thicknessMap)D.thicknessMap.value=F.thicknessMap,$(F.thicknessMap,D.thicknessMapTransform);D.attenuationDistance.value=F.attenuationDistance,D.attenuationColor.value.copy(F.attenuationColor)}if(F.anisotropy>0){if(D.anisotropyVector.value.set(F.anisotropy*Math.cos(F.anisotropyRotation),F.anisotropy*Math.sin(F.anisotropyRotation)),F.anisotropyMap)D.anisotropyMap.value=F.anisotropyMap,$(F.anisotropyMap,D.anisotropyMapTransform)}if(D.specularIntensity.value=F.specularIntensity,D.specularColor.value.copy(F.specularColor),F.specularColorMap)D.specularColorMap.value=F.specularColorMap,$(F.specularColorMap,D.specularColorMapTransform);if(F.specularIntensityMap)D.specularIntensityMap.value=F.specularIntensityMap,$(F.specularIntensityMap,D.specularIntensityMapTransform)}function R(D,F){if(F.matcap)D.matcap.value=F.matcap}function B(D,F){let z=Q.get(F).light;D.referencePosition.value.setFromMatrixPosition(z.matrixWorld),D.nearDistance.value=z.shadow.camera.near,D.farDistance.value=z.shadow.camera.far}return{refreshFogUniforms:W,refreshMaterialUniforms:Z}}function V5(J,Q,$,W){let Z={},K={};function H(z,I){let V=I.program;W.uniformBlockBinding(z,V,Z[z.id])}function Y(z,I){let V=Z[z.id];if(V===void 0)R(z),V=X(z),Z[z.id]=V,z.addEventListener("dispose",D);let _=I.program;W.updateUBOMapping(z,_);let C=Q.render.frame;if(K[z.id]!==C)U(z),K[z.id]=C}function X(z){let I=J.createBuffer(),V=z.__size,_=z.usage;return J.bindBuffer(J.UNIFORM_BUFFER,I),J.bufferData(J.UNIFORM_BUFFER,V,_),J.bindBuffer(J.UNIFORM_BUFFER,null),I}function U(z){let I=Z[z.id],V=z.uniforms,_=z.__cache;J.bindBuffer(J.UNIFORM_BUFFER,I);for(let C=0,O=V.length;C<O;C++){let k=V[C];if(Array.isArray(k))for(let w=0,d=k.length;w<d;w++)G(k[w],C,w,_);else G(k,C,0,_)}J.bindBuffer(J.UNIFORM_BUFFER,null)}function G(z,I,V,_){if(N(z,I,V,_)===!0){let{__offset:C,value:O}=z;if(Array.isArray(O)){let k=0;for(let w=0;w<O.length;w++){let d=O[w],S=B(d,!0);E(d,z.__data,k),k+=S.storage/Float32Array.BYTES_PER_ELEMENT}}else E(O,z.__data,0);J.bufferSubData(J.UNIFORM_BUFFER,C,z.__data)}}function E(z,I,V){if(typeof z==="number"||typeof z==="boolean")I[V]=z;else if(z.isMatrix3)I[V]=z.elements[0],I[V+1]=z.elements[1],I[V+2]=z.elements[2],I[V+3]=0,I[V+4]=z.elements[3],I[V+5]=z.elements[4],I[V+6]=z.elements[5],I[V+7]=0,I[V+8]=z.elements[6],I[V+9]=z.elements[7],I[V+10]=z.elements[8],I[V+11]=0;else if(ArrayBuffer.isView(z))I.set(z.subarray(0,I.length-V),V);else z.toArray(I,V)}function N(z,I,V,_){let C=z.value,O=I+"_"+V;if(Array.isArray(C)){if(_[O]===void 0)_[O]=[];let k=_[O],w=!1;for(let d=0;d<C.length;d++)if(q(C[d],k,d)===!0)w=!0;return w}return q(C,_,O)}function q(z,I,V){if(I[V]===void 0){if(typeof z==="number"||typeof z==="boolean")I[V]=z;else if(ArrayBuffer.isView(z))I[V]=z.slice();else I[V]=z.clone();return!0}else{let _=I[V];if(typeof z==="number"||typeof z==="boolean"){if(_!==z)return I[V]=z,!0}else if(ArrayBuffer.isView(z))return!0;else if(_.equals(z)===!1)return _.copy(z),!0}return!1}function R(z){let I=z.uniforms,V=0,_=16;for(let O=0,k=I.length;O<k;O++){let w=Array.isArray(I[O])?I[O]:[I[O]];for(let d=0,S=w.length;d<S;d++){let T=w[d],m=Array.isArray(T.value)?T.value:[T.value],P=Array.isArray(I[O])||Array.isArray(T.value),x=V;for(let b=0,$0=m.length;b<$0;b++){let c=m[b],r=B(c,P),a=V%_,s=a%r.boundary,h=a+s;if(V+=s,h!==0&&_-h<r.storage)V+=_-h;if(b===0)x=V;V+=r.storage}let u=T.type==="int"?Int32Array:T.type==="uint"?Uint32Array:Float32Array;T.__data=new u((V-x)/Float32Array.BYTES_PER_ELEMENT),T.__offset=x}}let C=V%_;if(C>0)V+=_-C;return z.__size=V,z.__cache={},this}function B(z,I){let V={boundary:0,storage:0};if(typeof z==="number"||typeof z==="boolean")V.boundary=4,V.storage=4;else if(z.isVector2)V.boundary=8,V.storage=8;else if(z.isVector3||z.isColor)V.boundary=16,V.storage=12;else if(z.isVector4)V.boundary=16,V.storage=16;else if(z.isMatrix3)V.boundary=16,V.storage=48;else if(z.isMatrix4)V.boundary=16,V.storage=64;else if(z.isTexture)v0("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(z))V.boundary=16,V.storage=z.byteLength;else v0("WebGLRenderer: Unsupported uniform value type.",z);if(I===!0)V.boundary=16,V.storage=Math.ceil(V.storage/16)*16;return V}function D(z){let I=z.target;I.removeEventListener("dispose",D),J.deleteBuffer(Z[I.id]),delete Z[I.id],delete K[I.id]}function F(){for(let z in Z)J.deleteBuffer(Z[z]);Z={},K={}}return{bind:H,update:Y,dispose:F}}var k5=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),N9=null;function B5(){if(N9===null)N9=new S6(k5,16,16,W8,U9),N9.name="DFG_LUT",N9.minFilter=cJ,N9.magFilter=cJ,N9.wrapS=O6,N9.wrapT=O6,N9.generateMipmaps=!1,N9.needsUpdate=!0;return N9}class GW{constructor(J={}){let{canvas:Q=KK(),context:$=null,depth:W=!0,stencil:Z=!1,alpha:K=!1,antialias:H=!1,premultipliedAlpha:Y=!0,preserveDrawingBuffer:X=!1,powerPreference:U="default",failIfMajorPerformanceCaveat:G=!1,reversedDepthBuffer:E=!1,outputBufferType:N=$9}=J;this.isWebGLRenderer=!0;let q;if($!==null){if(typeof WebGLRenderingContext!=="undefined"&&$ instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");q=$.getContextAttributes().alpha}else q=K;let R=N,B=new Set([sQ,nQ,cQ]),D=new Set([$9,f9,L7,$8,dQ,uQ]),F=new Uint32Array(4),z=new Int32Array(4),I={textures:[],min:[],max:[],resolution:[]},V=null,_=null,C=[],O=[],k=null;this.domElement=Q,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=X9,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,d=!1,S=null,T=null,m=null,P=null;this._outputColorSpace=I6;let x=0,u=0,b=null,$0=-1,c=null,r=new NJ,a=new NJ,s=null,h=new b0(0),J0=0,X0=Q.width,V0=Q.height,k0=1,E0=null,S0=null,y0=new NJ(0,0,X0,V0),T0=new NJ(0,0,X0,V0),u0=!1,_0=new t9,i0=new j6,t0=!1,EJ=!1,LJ=new r0,ZJ=new y,YJ=new NJ,VJ={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xJ=!1;function oJ(){return b===null?k0:1}let f=$;function aJ(L,v){return Q.getContext(L,v)}let JJ,kJ,D0,KJ,j0,x0,PJ,A,M,g,W0,Q0,H0,N0,i,e,Y0,j,t,o,Z0,K0,q0;try{let L={alpha:!0,depth:W,stencil:Z,antialias:H,premultipliedAlpha:Y,preserveDrawingBuffer:X,powerPreference:U,failIfMajorPerformanceCaveat:G};if("setAttribute"in Q)Q.setAttribute("data-engine",`three.js r${NZ}`);if(Q.addEventListener("webglcontextlost",R0,!1),Q.addEventListener("webglcontextrestored",w0,!1),Q.addEventListener("webglcontextcreationerror",p0,!1),f===null){if(f=aJ("webgl2",L),f===null)if(aJ("webgl2"))throw new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw new Error("THREE.WebGLRenderer: Error creating WebGL context.")}C0()}catch(L){throw Q.removeEventListener("webglcontextlost",R0,!1),Q.removeEventListener("webglcontextrestored",w0,!1),Q.removeEventListener("webglcontextcreationerror",p0,!1),f0("WebGLRenderer: "+L.message),L}function C0(){if(JJ=new vN(f),JJ.init(),Z0=new D5(f,JJ),kJ=new BN(f,JJ,J,Z0),D0=new q5(f,JJ),kJ.reversedDepthBuffer&&E)D0.buffers.depth.setReversed(!0);T=f.createFramebuffer(),m=f.createFramebuffer(),P=f.createFramebuffer(),KJ=new bN(f),j0=new eG,x0=new F5(f,JJ,D0,j0,kJ,Z0,KJ),PJ=new jN(w),A=new xY(f),K0=new VN(f,A),M=new yN(f,A,KJ,K0),g=new xN(f,M,A,K0,KJ),j=new hN(f,kJ,x0),i=new zN(j0),W0=new tG(w,PJ,JJ,kJ,K0,i),Q0=new L5(w,j0),H0=new Q5,N0=new Y5(JJ),Y0=new LN(w,PJ,D0,g,q,Y),e=new E5(w,g,kJ),q0=new V5(f,KJ,kJ,D0),t=new kN(f,JJ,KJ),o=new fN(f,JJ,KJ),KJ.programs=W0.programs,w.capabilities=kJ,w.extensions=JJ,w.properties=j0,w.renderLists=H0,w.shadowMap=e,w.state=D0,w.info=KJ}if(R!==$9)k=new pN(R,Q.width,Q.height,H,W,Z);let P0=new UH(w,f);this.xr=P0,this.getContext=function(){return f},this.getContextAttributes=function(){return f.getContextAttributes()},this.forceContextLoss=function(){let L=JJ.get("WEBGL_lose_context");if(L)L.loseContext()},this.forceContextRestore=function(){let L=JJ.get("WEBGL_lose_context");if(L)L.restoreContext()},this.getPixelRatio=function(){return k0},this.setPixelRatio=function(L){if(L===void 0)return;k0=L,this.setSize(X0,V0,!1)},this.getSize=function(L){return L.set(X0,V0)},this.setSize=function(L,v,n=!0){if(P0.isPresenting){v0("WebGLRenderer: Can't change size while VR device is presenting.");return}if(X0=L,V0=v,Q.width=Math.floor(L*k0),Q.height=Math.floor(v*k0),n===!0)Q.style.width=L+"px",Q.style.height=v+"px";if(k!==null)k.setSize(Q.width,Q.height);this.setViewport(0,0,L,v)},this.getDrawingBufferSize=function(L){return L.set(X0*k0,V0*k0).floor()},this.setDrawingBufferSize=function(L,v,n){X0=L,V0=v,k0=n,Q.width=Math.floor(L*n),Q.height=Math.floor(v*n),this.setViewport(0,0,L,v)},this.setEffects=function(L){if(R===$9){f0("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(L){for(let v=0;v<L.length;v++)if(L[v].isOutputPass===!0){v0("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}k.setEffects(L||[])},this.getCurrentViewport=function(L){return L.copy(r)},this.getViewport=function(L){return L.copy(y0)},this.setViewport=function(L,v,n,p){if(L.isVector4)y0.set(L.x,L.y,L.z,L.w);else y0.set(L,v,n,p);D0.viewport(r.copy(y0).multiplyScalar(oJ()).round())},this.getScissor=function(L){return L.copy(T0)},this.setScissor=function(L,v,n,p){if(L.isVector4)T0.set(L.x,L.y,L.z,L.w);else T0.set(L,v,n,p);D0.scissor(a.copy(T0).multiplyScalar(oJ()).round())},this.getScissorTest=function(){return u0},this.setScissorTest=function(L){D0.setScissorTest(u0=L)},this.setOpaqueSort=function(L){E0=L},this.setTransparentSort=function(L){S0=L},this.getClearColor=function(L){return L.copy(Y0.getClearColor())},this.setClearColor=function(){Y0.setClearColor(...arguments)},this.getClearAlpha=function(){return Y0.getClearAlpha()},this.setClearAlpha=function(){Y0.setClearAlpha(...arguments)},this.clear=function(L=!0,v=!0,n=!0){let p=0;if(L){let l=!1;if(b!==null){let G0=b.texture.format;l=B.has(G0)}if(l){let G0=b.texture.type,B0=D.has(G0),U0=Y0.getClearColor(),L0=Y0.getClearAlpha(),A0=U0.r,g0=U0.g,c0=U0.b;if(B0)F[0]=A0,F[1]=g0,F[2]=c0,F[3]=L0,f.clearBufferuiv(f.COLOR,0,F);else z[0]=A0,z[1]=g0,z[2]=c0,z[3]=L0,f.clearBufferiv(f.COLOR,0,z)}else p|=f.COLOR_BUFFER_BIT}if(v)p|=f.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0);if(n)p|=f.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);if(p!==0)f.clear(p)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(L){L.setRenderer(this),S=L},this.dispose=function(){Q.removeEventListener("webglcontextlost",R0,!1),Q.removeEventListener("webglcontextrestored",w0,!1),Q.removeEventListener("webglcontextcreationerror",p0,!1),Y0.dispose(),H0.dispose(),N0.dispose(),x0.dispose(),j0.dispose(),PJ.dispose(),g.dispose(),M.dispose(),K0.dispose(),q0.dispose(),W0.dispose(),P0.dispose(),P0.removeEventListener("sessionstart",LW),P0.removeEventListener("sessionend",VW),u9.stop()};function R0(L){L.preventDefault(),U7("WebGLRenderer: Context Lost."),d=!0}function w0(){U7("WebGLRenderer: Context Restored."),d=!1;let L=KJ.autoReset,v=e.enabled,n=e.autoUpdate,p=e.needsUpdate,l=e.type;C0(),KJ.autoReset=L,e.enabled=v,e.autoUpdate=n,e.needsUpdate=p,e.type=l}function p0(L){f0("WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function M0(L){let v=L.target;v.removeEventListener("dispose",M0),QJ(v)}function QJ(L){BJ(L),j0.remove(L)}function BJ(L){let v=j0.get(L).programs;if(v!==void 0){if(v.forEach(function(n){W0.releaseProgram(n)}),L.isShaderMaterial)W0.releaseShaderCache(L)}}this.renderBufferDirect=function(L,v,n,p,l,G0){if(v===null)v=VJ;let B0=l.isMesh&&l.matrixWorld.determinantAffine()<0,U0=CH(L,v,n,p,l);D0.setMaterial(p,B0);let L0=n.index,A0=1;if(p.wireframe===!0){if(L0=M.getWireframeAttribute(n),L0===void 0)return;A0=2}let g0=n.drawRange,c0=n.attributes.position,z0=g0.start*A0,n0=(g0.start+g0.count)*A0;if(G0!==null)z0=Math.max(z0,G0.start*A0),n0=Math.min(n0,(G0.start+G0.count)*A0);if(L0!==null)z0=Math.max(z0,0),n0=Math.min(n0,L0.count);else if(c0!==void 0&&c0!==null)z0=Math.max(z0,0),n0=Math.min(n0,c0.count);let FJ=n0-z0;if(FJ<0||FJ===1/0)return;K0.setup(l,p,U0,n,L0);let HJ,$J=t;if(L0!==null)HJ=A.get(L0),$J=o,$J.setIndex(HJ);if(l.isMesh)if(p.wireframe===!0)D0.setLineWidth(p.wireframeLinewidth*oJ()),$J.setMode(f.LINES);else $J.setMode(f.TRIANGLES);else if(l.isLine){let CJ=p.linewidth;if(CJ===void 0)CJ=1;if(D0.setLineWidth(CJ*oJ()),l.isLineSegments)$J.setMode(f.LINES);else if(l.isLineLoop)$J.setMode(f.LINE_LOOP);else $J.setMode(f.LINE_STRIP)}else if(l.isPoints)$J.setMode(f.POINTS);else if(l.isSprite)$J.setMode(f.TRIANGLES);if(l.isBatchedMesh)if(!JJ.get("WEBGL_multi_draw")){let{_multiDrawStarts:CJ,_multiDrawCounts:I0,_multiDrawCount:fJ}=l,a0=L0?A.get(L0).bytesPerElement:1,c9=j0.get(p).currentProgram.getUniforms();for(let TJ=0;TJ<fJ;TJ++)c9.setValue(f,"_gl_DrawID",TJ),$J.render(CJ[TJ]/a0,I0[TJ])}else $J.renderMultiDraw(l._multiDrawStarts,l._multiDrawCounts,l._multiDrawCount);else if(l.isInstancedMesh)$J.renderInstances(z0,FJ,l.count);else if(n.isInstancedBufferGeometry){let CJ=n._maxInstanceCount!==void 0?n._maxInstanceCount:1/0,I0=Math.min(n.instanceCount,CJ);$J.renderInstances(z0,FJ,I0)}else $J.render(z0,FJ)};function E9(L,v,n,p){if(S!==null&&L.isNodeMaterial)S.setObject(p,L);if(t0===!0)i.setState(L,n,!1);if(L.transparent===!0&&L.side===dJ&&L.forceSinglePass===!1)L.side=vJ,L.needsUpdate=!0,o8(L,v,p),L.side=h8,L.needsUpdate=!0,o8(L,v,p),L.side=dJ;else o8(L,v,p)}this.compile=function(L,v,n=null){if(n===null)n=L;if(S!==null)S.renderStart(L,v,n);if(_=N0.get(n),_.init(v),O.push(_),n.traverseVisible(function(l){if(l.isLight&&l.layers.test(v.layers)){if(_.pushLight(l),l.castShadow)_.pushShadow(l)}}),L!==n)L.traverseVisible(function(l){if(l.isLight&&l.layers.test(v.layers)){if(_.pushLight(l),l.castShadow)_.pushShadow(l)}});if(_.setupLights(),S!==null)S.updateLights(_.state.lightsArray);if(EJ=this.localClippingEnabled,t0=i.init(this.clippingPlanes,EJ),t0===!0)i.setGlobalState(this.clippingPlanes,v);if(S!==null)e.render(_.state.shadowsArray,n,v);let p=new Set;if(L.traverse(function(l){if(!(l.isMesh||l.isPoints||l.isLine||l.isSprite))return;let G0=l.material;if(G0)if(Array.isArray(G0))for(let B0=0;B0<G0.length;B0++){let U0=G0[B0];E9(U0,n,v,l),p.add(U0)}else E9(G0,n,v,l),p.add(G0)}),_=O.pop(),S!==null)S.renderEnd();return p},this.compileAsync=function(L,v,n=null){let p=this.compile(L,v,n);return new Promise((l)=>{function G0(){if(p.forEach(function(B0){let L0=j0.get(B0).currentProgram;if(L0===void 0||L0.isReady())p.delete(B0)}),p.size===0){l(L);return}setTimeout(G0,10)}if(JJ.get("KHR_parallel_shader_compile")!==null)G0();else setTimeout(G0,10)})};let QQ=null;function _H(L){if(QQ)QQ(L)}function LW(){u9.stop()}function VW(){u9.start()}let u9=new sK;if(u9.setAnimationLoop(_H),typeof self!=="undefined")u9.setContext(self);this.setAnimationLoop=function(L){QQ=L,P0.setAnimationLoop(L),L===null?u9.stop():u9.start()},P0.addEventListener("sessionstart",LW),P0.addEventListener("sessionend",VW),this.render=function(L,v){if(v!==void 0&&v.isCamera!==!0){f0("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(d===!0)return;if(S!==null)S.renderStart(L,v);let n=P0.enabled===!0&&P0.isPresenting===!0,p=k!==null&&(b===null||n)&&k.begin(w,b);if(L.matrixWorldAutoUpdate===!0)L.updateMatrixWorld();if(v.parent===null&&v.matrixWorldAutoUpdate===!0)v.updateMatrixWorld();if(P0.enabled===!0&&P0.isPresenting===!0&&(k===null||k.isCompositing()===!1)){if(P0.cameraAutoUpdate===!0)P0.updateCamera(v);v=P0.getCamera()}if(L.isScene===!0)L.onBeforeRender(w,L,v,b);if(_=N0.get(L,O.length),_.init(v),_.state.textureUnits=x0.getTextureUnits(),O.push(_),LJ.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse),v.isArrayCamera)i0.setFromArrayCamera(v);else _0.setFromProjectionMatrix(LJ,S$,v.reversedDepth);if(EJ=this.localClippingEnabled,t0=i.init(this.clippingPlanes,EJ),V=H0.get(L,C.length),V.init(),C.push(V),this.info.render.frame++,P0.enabled===!0&&P0.isPresenting===!0){let B0=w.xr.getDepthSensingMesh();if(B0!==null)$Q(B0,v,-1/0,w.sortObjects)}if($Q(L,v,0,w.sortObjects),V.finish(),S!==null)S.updateLights(_.state.lightsArray);if(w.sortObjects===!0)V.sort(E0,S0);if(xJ=P0.enabled===!1||P0.isPresenting===!1||P0.hasDepthSensing()===!1,xJ)Y0.addToRenderList(V,L);if(this.info.autoReset===!0)this.info.reset();if(t0===!0)i.beginShadows();let l=_.state.shadowsArray;if(e.render(l,L,v),t0===!0)i.endShadows();if((p&&k.hasRenderPass())===!1){let{opaque:B0,transmissive:U0}=V;if(_.setupLights(),v.isArrayCamera){let L0=v.cameras;if(U0.length>0)for(let A0=0,g0=L0.length;A0<g0;A0++){let c0=L0[A0];BW(B0,U0,L,c0)}if(xJ)Y0.render(L);for(let A0=0,g0=L0.length;A0<g0;A0++){let c0=L0[A0];kW(V,L,c0,c0.viewport)}}else{if(U0.length>0)BW(B0,U0,L,v);if(xJ)Y0.render(L);kW(V,L,v)}}if(b!==null&&u===0)x0.updateMultisampleRenderTarget(b),x0.updateRenderTargetMipmap(b);if(p)k.end(w);if(L.isScene===!0)L.onAfterRender(w,L,v);if(K0.resetDefaultState(),$0=-1,c=null,O.pop(),O.length>0){if(_=O[O.length-1],x0.setTextureUnits(_.state.textureUnits),t0===!0)i.setGlobalState(w.clippingPlanes,_.state.camera)}else _=null;if(C.pop(),C.length>0)V=C[C.length-1];else V=null;if(S!==null)S.renderEnd()};function $Q(L,v,n,p){if(L.visible===!1)return;if(L.layers.test(v.layers)){if(L.isGroup)n=L.renderOrder;else if(L.isLOD){if(L.autoUpdate===!0)L.update(v)}else if(L.isLight){if(_.pushLight(L),L.castShadow)_.pushShadow(L)}else if(L.isSprite){let B0=v.isArrayCamera?i0:_0;if(!L.frustumCulled||L.intersectsFrustum(B0)){if(p)YJ.setFromMatrixPosition(L.matrixWorld).applyMatrix4(LJ);let U0=g.update(L),L0=L.material;if(L0.visible)V.push(L,U0,L0,n,YJ.z,null,v)}}else if(L.isMesh||L.isLine||L.isPoints){let B0=v.isArrayCamera?i0:_0;if(!L.frustumCulled||L.intersectsFrustum(B0)){let U0=g.update(L),L0=L.material;if(p){if(L.boundingSphere!==void 0){if(L.boundingSphere===null)L.computeBoundingSphere();YJ.copy(L.boundingSphere.center)}else{if(U0.boundingSphere===null)U0.computeBoundingSphere();YJ.copy(U0.boundingSphere.center)}YJ.applyMatrix4(L.matrixWorld).applyMatrix4(LJ)}if(Array.isArray(L0)){let A0=U0.groups;for(let g0=0,c0=A0.length;g0<c0;g0++){let z0=A0[g0],n0=L0[z0.materialIndex];if(n0&&n0.visible)V.push(L,U0,n0,n,YJ.z,z0,v)}}else if(L0.visible)V.push(L,U0,L0,n,YJ.z,null,v)}}}let G0=L.children;for(let B0=0,U0=G0.length;B0<U0;B0++)$Q(G0[B0],v,n,p)}function kW(L,v,n,p){let{opaque:l,transmissive:G0,transparent:B0}=L;if(_.setupLightsView(n),t0===!0)i.setGlobalState(w.clippingPlanes,n);if(p)D0.viewport(r.copy(p));if(l.length>0)h7(l,v,n);if(G0.length>0)h7(G0,v,n);if(B0.length>0)h7(B0,v,n);D0.buffers.depth.setTest(!0),D0.buffers.depth.setMask(!0),D0.buffers.color.setMask(!0),D0.setPolygonOffset(!1)}function BW(L,v,n,p){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[p.id]===void 0){let z0=JJ.has("EXT_color_buffer_half_float")||JJ.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[p.id]=new nJ(1,1,{generateMipmaps:!0,type:z0?U9:$9,minFilter:y9,samples:Math.max(4,kJ.samples),stencilBuffer:Z,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:s0.workingColorSpace})}let G0=_.state.transmissionRenderTarget[p.id],B0=p.viewport||r;G0.setSize(B0.z*w.transmissionResolutionScale,B0.w*w.transmissionResolutionScale);let U0=w.getRenderTarget(),L0=w.getActiveCubeFace(),A0=w.getActiveMipmapLevel();if(w.setRenderTarget(G0),w.getClearColor(h),J0=w.getClearAlpha(),J0<1)w.setClearColor(16777215,0.5);if(w.clear(),xJ)Y0.render(n);let g0=w.toneMapping;w.toneMapping=X9;let c0=p.viewport;if(p.viewport!==void 0)p.viewport=void 0;if(_.setupLightsView(p),t0===!0)i.setGlobalState(w.clippingPlanes,p);if(h7(L,n,p),x0.updateMultisampleRenderTarget(G0),x0.updateRenderTargetMipmap(G0),JJ.has("WEBGL_multisampled_render_to_texture")===!1){let z0=!1;for(let n0=0,FJ=v.length;n0<FJ;n0++){let HJ=v[n0],{object:$J,geometry:CJ,material:I0,group:fJ}=HJ;if(I0.side===dJ&&$J.layers.test(p.layers)){let a0=I0.side;I0.side=vJ,I0.needsUpdate=!0,zW($J,n,p,CJ,I0,fJ),I0.side=a0,I0.needsUpdate=!0,z0=!0}}if(z0===!0)x0.updateMultisampleRenderTarget(G0),x0.updateRenderTargetMipmap(G0)}if(w.setRenderTarget(U0,L0,A0),w.setClearColor(h,J0),c0!==void 0)p.viewport=c0;w.toneMapping=g0}function h7(L,v,n){let p=v.isScene===!0?v.overrideMaterial:null;for(let l=0,G0=L.length;l<G0;l++){let B0=L[l],{object:U0,geometry:L0,group:A0}=B0,g0=B0.material;if(g0.allowOverride===!0&&p!==null)g0=p;if(U0.layers.test(n.layers))zW(U0,v,n,L0,g0,A0)}}function zW(L,v,n,p,l,G0){if(S!==null&&l.isNodeMaterial)S.setObject(L,l);if(L.onBeforeRender(w,v,n,p,l,G0),L.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),l.onBeforeRender(w,v,n,p,L,G0),l.transparent===!0&&l.side===dJ&&l.forceSinglePass===!1)l.side=vJ,l.needsUpdate=!0,w.renderBufferDirect(n,v,p,l,L,G0),l.side=h8,l.needsUpdate=!0,w.renderBufferDirect(n,v,p,l,L,G0),l.side=dJ;else w.renderBufferDirect(n,v,p,l,L,G0);L.onAfterRender(w,v,n,p,l,G0)}function IW(L){let v=0;for(let n of L)if(n.texture!==null)v++;return v}function o8(L,v,n){if(v.isScene!==!0)v=VJ;let p=j0.get(L),l=_.state.lights,G0=_.state.shadowsArray,B0=l.state.version,U0=W0.getParameters(L,l.state,G0,v,n,_.state.lightProbeGridArray),L0=W0.getProgramCacheKey(U0),A0=p.programs;p.environment=L.isMeshStandardMaterial||L.isMeshLambertMaterial||L.isMeshPhongMaterial?v.environment:null,p.fog=v.fog;let g0=L.isMeshStandardMaterial||L.isMeshLambertMaterial&&!L.envMap||L.isMeshPhongMaterial&&!L.envMap;if(p.envMap=PJ.get(L.envMap||p.environment,g0),p.envMapRotation=p.environment!==null&&L.envMap===null?v.environmentRotation:L.envMapRotation,A0===void 0)L.addEventListener("dispose",M0),A0=new Map,p.programs=A0,p.programVariants=new Map;let c0=A0.get(L0);if(c0!==void 0){if(p.currentProgram===c0&&p.lightsStateVersion===B0)return _W(L,U0),c0}else{if(U0.uniforms=W0.getUniforms(L),S!==null&&L.isNodeMaterial)S.build(L,n,U0);L.onBeforeCompile(U0,w),c0=W0.acquireProgram(U0,L0),A0.set(L0,c0),p.uniforms=U0.uniforms}let z0=p.uniforms;if(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)z0.clippingPlanes=i.uniform;if(_W(L,U0),p.needsLights=wH(L),p.lightsStateVersion=B0,p.needsLights)z0.ambientLightColor.value=l.state.ambient,z0.lightProbe.value=l.state.probe,z0.sunLights.value=l.state.sun,z0.sunLightShadows.value=l.state.sunShadow,z0.directionalLights.value=l.state.directional,z0.directionalLightShadows.value=l.state.directionalShadow,z0.spotLights.value=l.state.spot,z0.spotLightShadows.value=l.state.spotShadow,z0.rectAreaLights.value=l.state.rectArea,z0.ltc_1.value=l.state.rectAreaLTC1,z0.ltc_2.value=l.state.rectAreaLTC2,z0.pointLights.value=l.state.point,z0.pointLightShadows.value=l.state.pointShadow,z0.hemisphereLights.value=l.state.hemi,z0.sunShadowMatrix.value=l.state.sunShadowMatrix,z0.sunShadowCascade.value=l.state.sunShadowCascade,z0.directionalShadowMatrix.value=l.state.directionalShadowMatrix,z0.spotLightMatrix.value=l.state.spotLightMatrix,z0.spotLightMap.value=l.state.spotLightMap,z0.pointShadowMatrix.value=l.state.pointShadowMatrix;return p.numLightProbeGrids=IW(_.state.lightProbeGridArray),p.currentProgram=c0,p.uniformsList=null,c0}function PH(L,v,n,p,l){let G0=j0.get(L),B0=G0.currentProgram.id+","+p+","+l,U0=G0.programVariants.get(B0);if(U0===void 0)U0=o8(L,v,n),G0.programVariants.set(B0,U0);else G0.currentProgram=U0,G0.uniformsList=null,G0.outputColorSpace=p,G0.toneMapping=l;return U0}function AW(L){if(L.uniformsList===null){let v=L.currentProgram.getUniforms();L.uniformsList=j7.seqWithValue(v.seq,L.uniforms)}return L.uniformsList}function _W(L,v){let n=j0.get(L);n.outputColorSpace=v.outputColorSpace,n.batching=v.batching,n.batchingColor=v.batchingColor,n.instancing=v.instancing,n.instancingColor=v.instancingColor,n.instancingMorph=v.instancingMorph,n.skinning=v.skinning,n.morphTargets=v.morphTargets,n.morphNormals=v.morphNormals,n.morphColors=v.morphColors,n.morphTargetsCount=v.morphTargetsCount,n.numClippingPlanes=v.numClippingPlanes,n.numIntersection=v.numClipIntersection,n.vertexAlphas=v.vertexAlphas,n.vertexTangents=v.vertexTangents,n.toneMapping=v.toneMapping}function CH(L,v,n,p,l){if(v.isScene!==!0)v=VJ;x0.resetTextureUnits();let G0=v.fog,B0=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?v.environment:null,U0=b===null?w.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:s0.workingColorSpace,L0=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,A0=PJ.get(p.envMap||B0,L0),g0=p.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,c0=!!n.attributes.tangent&&(!!p.normalMap||p.anisotropy>0),z0=!!n.morphAttributes.position,n0=!!n.morphAttributes.normal,FJ=!!n.morphAttributes.color,HJ=X9;if(p.toneMapped){if(b===null||b.isXRRenderTarget===!0)HJ=w.toneMapping}let $J=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,CJ=$J!==void 0?$J.length:0,I0=j0.get(p),fJ=_.state.lights;if(t0===!0){if(EJ===!0||L!==c){let XJ=L===c&&p.id===$0;i.setState(p,L,XJ)}}let a0=!1,c9=!1;if(p.version===I0.__version){if(I0.needsLights&&I0.lightsStateVersion!==fJ.state.version)a0=!0;else if(l.isBatchedMesh&&I0.batching===!1)a0=!0;else if(!l.isBatchedMesh&&I0.batching===!0)a0=!0;else if(l.isBatchedMesh&&I0.batchingColor===!0&&l._colorsTexture===null)a0=!0;else if(l.isBatchedMesh&&I0.batchingColor===!1&&l._colorsTexture!==null)a0=!0;else if(l.isInstancedMesh&&I0.instancing===!1)a0=!0;else if(!l.isInstancedMesh&&I0.instancing===!0)a0=!0;else if(l.isSkinnedMesh&&I0.skinning===!1)a0=!0;else if(!l.isSkinnedMesh&&I0.skinning===!0)a0=!0;else if(l.isInstancedMesh&&I0.instancingColor===!0&&l.instanceColor===null)a0=!0;else if(l.isInstancedMesh&&I0.instancingColor===!1&&l.instanceColor!==null)a0=!0;else if(l.isInstancedMesh&&I0.instancingMorph===!0&&l.morphTexture===null)a0=!0;else if(l.isInstancedMesh&&I0.instancingMorph===!1&&l.morphTexture!==null)a0=!0;else if(I0.envMap!==A0)a0=!0;else if(p.fog===!0&&I0.fog!==G0)a0=!0;else if(I0.numClippingPlanes!==void 0&&(I0.numClippingPlanes!==i.numPlanes||I0.numIntersection!==i.numIntersection))a0=!0;else if(I0.vertexAlphas!==g0)a0=!0;else if(I0.vertexTangents!==c0)a0=!0;else if(I0.morphTargets!==z0)a0=!0;else if(I0.morphNormals!==n0)a0=!0;else if(I0.morphColors!==FJ)a0=!0;else if(I0.morphTargetsCount!==CJ)a0=!0;else if(I0.numLightProbeGrids!==IW(_.state.lightProbeGridArray))a0=!0;else if(I0.outputColorSpace!==U0||I0.toneMapping!==HJ)c9=!0}else a0=!0,I0.__version=p.version;let TJ=I0.currentProgram;if(a0===!0||c9===!0){if(TJ=c9===!0?PH(p,v,l,U0,HJ):o8(p,v,l),S&&p.isNodeMaterial)S.onUpdateProgram(p,TJ,I0)}let x7=!1,P9=!1,n9=!1,o0=TJ.getUniforms(),AJ=I0.uniforms;if(D0.useProgram(TJ.program))x7=!0,P9=!0,n9=!0;if(p.id!==$0)$0=p.id,P9=!0;if(x7||c!==L){if(D0.buffers.depth.getReversed()&&L.reversedDepth!==!0)L._reversedDepth=!0,L.updateProjectionMatrix();o0.setValue(f,"projectionMatrix",L.projectionMatrix),o0.setValue(f,"viewMatrix",L.matrixWorldInverse);let zJ=o0.map.cameraPosition;if(zJ!==void 0)zJ.setValue(f,ZJ.setFromMatrixPosition(L.matrixWorld));if(kJ.logarithmicDepthBuffer)o0.setValue(f,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2));if(p.isMeshPhongMaterial||p.isMeshToonMaterial||p.isMeshLambertMaterial||p.isMeshBasicMaterial||p.isMeshStandardMaterial||p.isShaderMaterial)o0.setValue(f,"isOrthographic",L.isOrthographicCamera===!0);if(c!==L)c=L,P9=!0,n9=!0}if(I0.needsLights){if(fJ.state.sunShadowMap.length>0)o0.setValue(f,"sunShadowMap",fJ.state.sunShadowMap,x0);if(fJ.state.directionalShadowMap.length>0)o0.setValue(f,"directionalShadowMap",fJ.state.directionalShadowMap,x0);if(fJ.state.spotShadowMap.length>0)o0.setValue(f,"spotShadowMap",fJ.state.spotShadowMap,x0);if(fJ.state.pointShadowMap.length>0)o0.setValue(f,"pointShadowMap",fJ.state.pointShadowMap,x0)}if(l.isSkinnedMesh){o0.setOptional(f,l,"bindMatrix"),o0.setOptional(f,l,"bindMatrixInverse");let XJ=l.skeleton;if(XJ){if(XJ.boneTexture===null)XJ.computeBoneTexture();o0.setValue(f,"boneTexture",XJ.boneTexture,x0)}}if(l.isBatchedMesh){if(o0.setOptional(f,l,"batchingTexture"),o0.setValue(f,"batchingTexture",l._matricesTexture,x0),o0.setOptional(f,l,"batchingIdTexture"),o0.setValue(f,"batchingIdTexture",l._indirectTexture,x0),o0.setOptional(f,l,"batchingColorTexture"),l._colorsTexture!==null)o0.setValue(f,"batchingColorTexture",l._colorsTexture,x0)}let rJ=n.morphAttributes;if(rJ.position!==void 0||rJ.normal!==void 0||rJ.color!==void 0)j.update(l,n,TJ);if(P9||I0.receiveShadow!==l.receiveShadow)I0.receiveShadow=l.receiveShadow,o0.setValue(f,"receiveShadow",l.receiveShadow);if((p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial)&&p.envMap===null&&v.environment!==null)AJ.envMapIntensity.value=v.environmentIntensity;if(AJ.dfgLUT!==void 0)AJ.dfgLUT.value=B5();if(P9){if(o0.setValue(f,"toneMappingExposure",w.toneMappingExposure),I0.needsLights)TH(AJ,n9);if(G0&&p.fog===!0)Q0.refreshFogUniforms(AJ,G0);if(Q0.refreshMaterialUniforms(AJ,p,k0,V0,_.state.transmissionRenderTarget[L.id]),I0.needsLights&&I0.numLightProbeGrids>0){let XJ=I,zJ=0;for(let q9 of _.state.lightProbeGridArray){if(q9.texture===null)continue;XJ.textures[zJ]=q9.texture,XJ.min[zJ]=q9.boundingBox.min,XJ.max[zJ]=q9.boundingBox.max,XJ.resolution[zJ]=q9.resolution,zJ++}for(let q9 in XJ)XJ[q9].length=zJ;AJ.probesSH.value=XJ.textures,AJ.probesMin.value=XJ.min,AJ.probesMax.value=XJ.max,AJ.probesResolution.value=XJ.resolution}j7.upload(f,AW(I0),AJ,x0)}if(p.isShaderMaterial&&p.uniformsNeedUpdate===!0)j7.upload(f,AW(I0),AJ,x0),p.uniformsNeedUpdate=!1;if(p.isSpriteMaterial)o0.setValue(f,"center",l.center);if(o0.setValue(f,"modelViewMatrix",l.modelViewMatrix),o0.setValue(f,"normalMatrix",l.normalMatrix),o0.setValue(f,"modelMatrix",l.matrixWorld),p.uniformsGroups!==void 0){let XJ=p.uniformsGroups;for(let zJ=0,q9=XJ.length;zJ<q9;zJ++){let CW=XJ[zJ];q0.update(CW,TJ),q0.bind(CW,TJ)}}return TJ}function TH(L,v){L.ambientLightColor.needsUpdate=v,L.lightProbe.needsUpdate=v,L.sunLights.needsUpdate=v,L.sunLightShadows.needsUpdate=v,L.directionalLights.needsUpdate=v,L.directionalLightShadows.needsUpdate=v,L.pointLights.needsUpdate=v,L.pointLightShadows.needsUpdate=v,L.spotLights.needsUpdate=v,L.spotLightShadows.needsUpdate=v,L.rectAreaLights.needsUpdate=v,L.hemisphereLights.needsUpdate=v}function wH(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return x},this.getActiveMipmapLevel=function(){return u},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(L,v,n){let p=j0.get(L);if(p.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,p.__autoAllocateDepthBuffer===!1)p.__useRenderToTexture=!1;j0.get(L.texture).__webglTexture=v,j0.get(L.depthTexture).__webglTexture=p.__autoAllocateDepthBuffer?void 0:n,p.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,v){let n=j0.get(L);n.__webglFramebuffer=v,n.__useDefaultFramebuffer=v===void 0},this.setRenderTarget=function(L,v=0,n=0){b=L,x=v,u=n;let p=null,l=!1,G0=!1;if(L){let U0=j0.get(L);if(U0.__useDefaultFramebuffer!==void 0){D0.bindFramebuffer(f.FRAMEBUFFER,U0.__webglFramebuffer),r.copy(L.viewport),a.copy(L.scissor),s=L.scissorTest,D0.viewport(r),D0.scissor(a),D0.setScissorTest(s),$0=-1;return}else if(U0.__webglFramebuffer===void 0)x0.setupRenderTarget(L);else if(U0.__hasExternalTextures)x0.rebindTextures(L,j0.get(L.texture).__webglTexture,j0.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){let g0=L.depthTexture;if(U0.__boundDepthTexture!==g0){if(g0!==null&&j0.has(g0)&&(L.width!==g0.image.width||L.height!==g0.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");x0.setupDepthRenderbuffer(L)}}let L0=L.texture;if(L0.isData3DTexture||L0.isDataArrayTexture||L0.isCompressedArrayTexture)G0=!0;let A0=j0.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget){if(Array.isArray(A0[v]))p=A0[v][n];else p=A0[v];l=!0}else if(L.samples>0&&x0.useMultisampledRTT(L)===!1)p=j0.get(L).__webglMultisampledFramebuffer;else if(Array.isArray(A0))p=A0[n];else p=A0;r.copy(L.viewport),a.copy(L.scissor),s=L.scissorTest}else r.copy(y0).multiplyScalar(k0).floor(),a.copy(T0).multiplyScalar(k0).floor(),s=u0;if(n!==0)p=T;if(D0.bindFramebuffer(f.FRAMEBUFFER,p))D0.drawBuffers(L,p);if(D0.viewport(r),D0.scissor(a),D0.setScissorTest(s),l){let U0=j0.get(L.texture);f.framebufferTexture2D(f.FRAMEBUFFER,f.COLOR_ATTACHMENT0,f.TEXTURE_CUBE_MAP_POSITIVE_X+v,U0.__webglTexture,n)}else if(G0){let U0=v;for(let L0=0;L0<L.textures.length;L0++){let A0=j0.get(L.textures[L0]);f.framebufferTextureLayer(f.FRAMEBUFFER,f.COLOR_ATTACHMENT0+L0,A0.__webglTexture,n,U0)}}else if(L!==null&&n!==0){let U0=j0.get(L.texture);f.framebufferTexture2D(f.FRAMEBUFFER,f.COLOR_ATTACHMENT0,f.TEXTURE_2D,U0.__webglTexture,n)}$0=-1};function PW(L){let v=j0.get(L);if(v.__readFormat!==L.format||v.__readType!==L.type)v.__readFormat=L.format,v.__readType=L.type,v.__formatReadable=kJ.textureFormatReadable(L.format),v.__typeReadable=kJ.textureTypeReadable(L.type);return v}if(this.readRenderTargetPixels=function(L,v,n,p,l,G0,B0,U0=0){if(!(L&&L.isWebGLRenderTarget)){f0("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let L0=j0.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&B0!==void 0){if(L0=L0[B0],Array.isArray(L0))L0=L0[0]}if(L0){D0.bindFramebuffer(f.FRAMEBUFFER,L0);try{let A0=L.textures[U0],g0=A0.format,c0=A0.type;if(L.textures.length>1)f.readBuffer(f.COLOR_ATTACHMENT0+U0);let z0=PW(A0);if(z0.__formatReadable===!1){f0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(z0.__typeReadable===!1){f0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(v>=0&&v<=L.width-p&&(n>=0&&n<=L.height-l))f.readPixels(v,n,p,l,Z0.convert(g0),Z0.convert(c0),G0)}finally{let A0=b!==null?j0.get(b).__webglFramebuffer:null;D0.bindFramebuffer(f.FRAMEBUFFER,A0)}}},this.readRenderTargetPixelsAsync=async function(L,v,n,p,l,G0,B0,U0=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let L0=j0.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&B0!==void 0){if(L0=L0[B0],Array.isArray(L0))L0=L0[0]}if(L0)if(v>=0&&v<=L.width-p&&(n>=0&&n<=L.height-l)){D0.bindFramebuffer(f.FRAMEBUFFER,L0);let A0=L.textures[U0],g0=A0.format,c0=A0.type;if(L.textures.length>1)f.readBuffer(f.COLOR_ATTACHMENT0+U0);let z0=PW(A0);if(z0.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(z0.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let n0=f.createBuffer();f.bindBuffer(f.PIXEL_PACK_BUFFER,n0),f.bufferData(f.PIXEL_PACK_BUFFER,G0.byteLength,f.STREAM_READ),f.readPixels(v,n,p,l,Z0.convert(g0),Z0.convert(c0),0),f.bindBuffer(f.PIXEL_PACK_BUFFER,null);let FJ=b!==null?j0.get(b).__webglFramebuffer:null;D0.bindFramebuffer(f.FRAMEBUFFER,FJ);let HJ=f.fenceSync(f.SYNC_GPU_COMMANDS_COMPLETE,0);return f.flush(),await YK(f,HJ,4),f.bindBuffer(f.PIXEL_PACK_BUFFER,n0),f.getBufferSubData(f.PIXEL_PACK_BUFFER,0,G0),f.bindBuffer(f.PIXEL_PACK_BUFFER,null),f.deleteBuffer(n0),f.deleteSync(HJ),G0}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,v=null,n=0){let p=Math.pow(2,-n),l=Math.floor(L.image.width*p),G0=Math.floor(L.image.height*p),B0=v!==null?v.x:0,U0=v!==null?v.y:0;x0.setTexture2D(L,0),f.copyTexSubImage2D(f.TEXTURE_2D,n,0,0,B0,U0,l,G0),D0.unbindTexture()},this.copyTextureToTexture=function(L,v,n=null,p=null,l=0,G0=0){let B0,U0,L0,A0,g0,c0,z0,n0,FJ,HJ=L.isCompressedTexture?L.mipmaps[G0]:L.image;if(n!==null)B0=n.max.x-n.min.x,U0=n.max.y-n.min.y,L0=n.isBox3?n.max.z-n.min.z:1,A0=n.min.x,g0=n.min.y,c0=n.isBox3?n.min.z:0;else{let o0=Math.pow(2,-l);if(B0=Math.floor(HJ.width*o0),U0=Math.floor(HJ.height*o0),L.isDataArrayTexture)L0=HJ.depth;else if(L.isData3DTexture)L0=Math.floor(HJ.depth*o0);else L0=1;A0=0,g0=0,c0=0}if(p!==null)z0=p.x,n0=p.y,FJ=p.z;else z0=0,n0=0,FJ=0;let $J=Z0.convert(v.format),CJ=Z0.convert(v.type),I0;if(v.isData3DTexture)x0.setTexture3D(v,0),I0=f.TEXTURE_3D;else if(v.isDataArrayTexture||v.isCompressedArrayTexture)x0.setTexture2DArray(v,0),I0=f.TEXTURE_2D_ARRAY;else x0.setTexture2D(v,0),I0=f.TEXTURE_2D;D0.activeTexture(f.TEXTURE0),D0.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,v.flipY),D0.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),D0.pixelStorei(f.UNPACK_ALIGNMENT,v.unpackAlignment);let fJ=D0.getParameter(f.UNPACK_ROW_LENGTH),a0=D0.getParameter(f.UNPACK_IMAGE_HEIGHT),c9=D0.getParameter(f.UNPACK_SKIP_PIXELS),TJ=D0.getParameter(f.UNPACK_SKIP_ROWS),x7=D0.getParameter(f.UNPACK_SKIP_IMAGES);D0.pixelStorei(f.UNPACK_ROW_LENGTH,HJ.width),D0.pixelStorei(f.UNPACK_IMAGE_HEIGHT,HJ.height),D0.pixelStorei(f.UNPACK_SKIP_PIXELS,A0),D0.pixelStorei(f.UNPACK_SKIP_ROWS,g0),D0.pixelStorei(f.UNPACK_SKIP_IMAGES,c0);let P9=L.isDataArrayTexture||L.isData3DTexture,n9=v.isDataArrayTexture||v.isData3DTexture;if(L.isDepthTexture){let o0=j0.get(L),AJ=j0.get(v),rJ=j0.get(o0.__renderTarget),XJ=j0.get(AJ.__renderTarget);D0.bindFramebuffer(f.READ_FRAMEBUFFER,rJ.__webglFramebuffer),D0.bindFramebuffer(f.DRAW_FRAMEBUFFER,XJ.__webglFramebuffer);for(let zJ=0;zJ<L0;zJ++){if(P9)f.framebufferTextureLayer(f.READ_FRAMEBUFFER,f.COLOR_ATTACHMENT0,j0.get(L).__webglTexture,l,c0+zJ),f.framebufferTextureLayer(f.DRAW_FRAMEBUFFER,f.COLOR_ATTACHMENT0,j0.get(v).__webglTexture,G0,FJ+zJ);f.blitFramebuffer(A0,g0,A0+B0,g0+U0,z0,n0,z0+B0,n0+U0,f.DEPTH_BUFFER_BIT,f.NEAREST)}D0.bindFramebuffer(f.READ_FRAMEBUFFER,null),D0.bindFramebuffer(f.DRAW_FRAMEBUFFER,null)}else if(l!==0||L.isRenderTargetTexture||j0.has(L)){let o0=j0.get(L),AJ=j0.get(v);D0.bindFramebuffer(f.READ_FRAMEBUFFER,m),D0.bindFramebuffer(f.DRAW_FRAMEBUFFER,P);for(let rJ=0;rJ<L0;rJ++){if(P9)f.framebufferTextureLayer(f.READ_FRAMEBUFFER,f.COLOR_ATTACHMENT0,o0.__webglTexture,l,c0+rJ);else f.framebufferTexture2D(f.READ_FRAMEBUFFER,f.COLOR_ATTACHMENT0,f.TEXTURE_2D,o0.__webglTexture,l);if(n9)f.framebufferTextureLayer(f.DRAW_FRAMEBUFFER,f.COLOR_ATTACHMENT0,AJ.__webglTexture,G0,FJ+rJ);else f.framebufferTexture2D(f.DRAW_FRAMEBUFFER,f.COLOR_ATTACHMENT0,f.TEXTURE_2D,AJ.__webglTexture,G0);if(l!==0)f.blitFramebuffer(A0,g0,A0+B0,g0+U0,z0,n0,z0+B0,n0+U0,f.COLOR_BUFFER_BIT,f.NEAREST);else if(n9)f.copyTexSubImage3D(I0,G0,z0,n0,FJ+rJ,A0,g0,B0,U0);else f.copyTexSubImage2D(I0,G0,z0,n0,A0,g0,B0,U0)}D0.bindFramebuffer(f.READ_FRAMEBUFFER,null),D0.bindFramebuffer(f.DRAW_FRAMEBUFFER,null)}else if(n9)if(L.isDataTexture||L.isData3DTexture)f.texSubImage3D(I0,G0,z0,n0,FJ,B0,U0,L0,$J,CJ,HJ.data);else if(v.isCompressedArrayTexture)f.compressedTexSubImage3D(I0,G0,z0,n0,FJ,B0,U0,L0,$J,HJ.data);else f.texSubImage3D(I0,G0,z0,n0,FJ,B0,U0,L0,$J,CJ,HJ);else if(L.isDataTexture)f.texSubImage2D(f.TEXTURE_2D,G0,z0,n0,B0,U0,$J,CJ,HJ.data);else if(L.isCompressedTexture)f.compressedTexSubImage2D(f.TEXTURE_2D,G0,z0,n0,HJ.width,HJ.height,$J,HJ.data);else f.texSubImage2D(f.TEXTURE_2D,G0,z0,n0,B0,U0,$J,CJ,HJ);if(D0.pixelStorei(f.UNPACK_ROW_LENGTH,fJ),D0.pixelStorei(f.UNPACK_IMAGE_HEIGHT,a0),D0.pixelStorei(f.UNPACK_SKIP_PIXELS,c9),D0.pixelStorei(f.UNPACK_SKIP_ROWS,TJ),D0.pixelStorei(f.UNPACK_SKIP_IMAGES,x7),G0===0&&v.generateMipmaps===!0&&v.mipmapsAutoUpdate===!0)f.generateMipmap(I0);D0.unbindTexture()},this.initRenderTarget=function(L){if(j0.get(L).__webglFramebuffer===void 0)x0.setupRenderTarget(L)},this.initTexture=function(L){if(L.isCubeTexture)x0.setTextureCube(L,0);else if(L.isData3DTexture)x0.setTexture3D(L,0);else if(L.isDataArrayTexture||L.isCompressedArrayTexture)x0.setTexture2DArray(L,0);else x0.setTexture2D(L,0);D0.unbindTexture()},this.resetState=function(){x=0,u=0,b=null,D0.reset(),K0.reset()},typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return S$}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(J){this._outputColorSpace=J;let Q=this.getContext();Q.drawingBufferColorSpace=s0._getDrawingBufferColorSpace(J),Q.unpackColorSpace=s0._getUnpackColorSpace()}}class EW extends m8{constructor(){super();this.name="RoomEnvironment",this.position.y=-3.5;let J=new g9;J.deleteAttribute("uv");let Q=new m9({side:vJ}),$=new m9,W=new s6(16777215,900,28,2);W.position.set(0.418,16.199,0.3),this.add(W);let Z=new GJ(J,Q);Z.position.set(-0.757,13.219,0.717),Z.scale.set(31.713,28.305,28.591),this.add(Z);let K=new d8(J,$,6),H=new qJ;H.position.set(-10.906,2.009,1.846),H.rotation.set(0,-0.195,0),H.scale.set(2.328,7.905,4.651),H.updateMatrix(),K.setMatrixAt(0,H.matrix),H.position.set(-5.607,-0.754,-0.758),H.rotation.set(0,0.994,0),H.scale.set(1.97,1.534,3.955),H.updateMatrix(),K.setMatrixAt(1,H.matrix),H.position.set(6.167,0.857,7.803),H.rotation.set(0,0.561,0),H.scale.set(3.927,6.285,3.687),H.updateMatrix(),K.setMatrixAt(2,H.matrix),H.position.set(-2.017,0.018,6.124),H.rotation.set(0,0.333,0),H.scale.set(2.002,4.566,2.064),H.updateMatrix(),K.setMatrixAt(3,H.matrix),H.position.set(2.291,-0.756,-2.621),H.rotation.set(0,-0.286,0),H.scale.set(1.546,1.552,1.496),H.updateMatrix(),K.setMatrixAt(4,H.matrix),H.position.set(-2.193,-0.369,-5.547),H.rotation.set(0,0.516,0),H.scale.set(3.875,3.487,2.986),H.updateMatrix(),K.setMatrixAt(5,H.matrix),this.add(K);let Y=new GJ(J,s8(50));Y.position.set(-16.116,14.37,8.208),Y.scale.set(0.1,2.428,2.739),this.add(Y);let X=new GJ(J,s8(50));X.position.set(-16.109,18.021,-8.207),X.scale.set(0.1,2.425,2.751),this.add(X);let U=new GJ(J,s8(17));U.position.set(14.904,12.198,-1.832),U.scale.set(0.15,4.265,6.331),this.add(U);let G=new GJ(J,s8(43));G.position.set(-0.462,8.89,14.52),G.scale.set(4.38,5.441,0.088),this.add(G);let E=new GJ(J,s8(20));E.position.set(3.235,11.486,-12.541),E.scale.set(2.5,2,0.1),this.add(E);let N=new GJ(J,s8(100));N.position.set(0,20,0),N.scale.set(1,0.1,1),this.add(N)}dispose(){let J=new Set;this.traverse((Q)=>{if(Q.isMesh)J.add(Q.geometry),J.add(Q.material)});for(let Q of J)Q.dispose()}}function s8(J){return new l6({color:0,emissive:16777215,emissiveIntensity:J})}function i8(J,Q,$,W){let Z=document.createElement("canvas");Z.width=J,Z.height=Q,$(Z.getContext("2d"),J,Q);let K=new y6(Z);if(W)K.colorSpace=I6;return K.wrapS=R7,K.anisotropy=4,K}var qW=(J,Q,$,W,Z,K)=>{J.fillStyle=K,J.beginPath(),J.ellipse(Q,$,W,Z,0,0,Math.PI*2),J.fill()};function GH(J,Q,$,W,Z,K,H){J.fillStyle=Z,J.fillRect(0,Q,W,$-Q);let Y=W*($-Q)/70;for(let X=0;X<Y;X++){let U=H()*W,G=Q+H()*($-Q),E=0.6+H()**3*4;if(H()<0.6)qW(J,U,G,E,E*0.7,_9(Z,-0.2-H()*0.15));else qW(J,U,G-1,E*0.8,E*0.5,_9(Z,0.2+H()*0.2))}if(K==="carrot"){J.strokeStyle="#B5521C",J.lineWidth=2;for(let X=0;X<Y/25;X++){let U=H()*W,G=Q+H()*($-Q);J.beginPath(),J.moveTo(U,G),J.lineTo(U+H()*10-5,G+H()*5-2),J.stroke()}}}function EH(J,Q,$,W,Z){let K=l9("sponge",W.sponge),H=(Y)=>$*(1-Y);GH(J,0,$,Q,K,W.sponge,Z);for(let Y=0;Y<5;Y++){let X=q8[Y],U=q8[Y+1];if(!(Y%2)){J.fillStyle=_9(K,-0.28),J.globalAlpha=0.5,J.fillRect(0,H(X+0.02),Q,$*0.02),J.globalAlpha=1;continue}let G=W.fillings.length?W.fillings[(Y>>1)%W.fillings.length]:"",E=G?l9("filling",G):_9(K,-0.1),N=(q,R)=>Math.sin(q/Q*21+R*30)*$*0.006+Math.sin(q/Q*57+R*17)*$*0.004;J.fillStyle=E,J.beginPath();for(let q=0;q<=Q;q+=8)J.lineTo(q,H(U)+N(q,U));for(let q=Q;q>=0;q-=8)J.lineTo(q,H(X)+N(q,X));J.fill(),J.strokeStyle=_9(E,0.35),J.lineWidth=2,J.beginPath();for(let q=0;q<=Q;q+=8)J.lineTo(q,H(U)+N(q,U)+3);if(J.stroke(),G==="strawberry")for(let q=0;q<Q/40;q++)qW(J,Z()*Q,H(X+(U-X)*(0.3+Z()*0.4)),5+Z()*6,3+Z()*3,"#9E2238")}}function qH(J,Q,$,W){return i8(512,384,(Z,K,H)=>{EH(Z,K,H,J,d9(W)),Z.fillStyle=Q,Z.fillRect(0,0,K,H*($?0.02:0.055)),Z.fillRect(K*($?0.985:0.945),0,K,H)},!0)}function FH(J,Q,$){return i8(1536,384,(W,Z,K)=>{let H=d9($);EH(W,Z,K,J,H),W.fillStyle=Q,W.globalAlpha=0.3,W.fillRect(0,0,Z,K),W.strokeStyle=Q,W.lineCap="round";for(let Y=0;Y<260;Y++){let X=H()*Z,U=H()*K,G=40+H()*180;W.globalAlpha=0.1+H()*0.25,W.lineWidth=5+H()*26;for(let E of[0,-Z])W.beginPath(),W.moveTo(X+E,U),W.quadraticCurveTo(X+E+G/2,U+H()*10-5,X+E+G,U),W.stroke()}W.globalAlpha=1},!0)}function DH(J,Q){let $=i8(512,512,(W,Z,K)=>GH(W,0,K,Z,l9("sponge",J),J,d9(Q)),!0);return $.wrapT=R7,$}function OH(J){if(J!=="whipped"&&J!=="buttercream")return null;return i8(1024,256,(Q,$,W)=>{let Z=d9(5);if(Q.fillStyle="#808080",Q.fillRect(0,0,$,W),Q.lineCap="round",J==="whipped"){for(let K=1;K<10;K++)for(let[H,Y,X]of[[0,"#b4b4b4",12],[11,"#585858",8]]){Q.strokeStyle=Y,Q.lineWidth=X,Q.beginPath();for(let U=0;U<=$;U+=8)Q.lineTo(U,K*W/10+H+Math.sin(U/$*Math.PI*2*5+K*2)*4);Q.stroke()}return}for(let K=0;K<150;K++){let H=Z()*$,Y=Z()*W,X=60+Z()*220,U=Z()*36-18,G=128+Math.round(Z()*90-45);Q.strokeStyle=`rgb(${G},${G},${G})`,Q.lineWidth=6+Z()*18;for(let E of[0,-$])Q.beginPath(),Q.moveTo(H+E,Y),Q.quadraticCurveTo(H+E+X/2,Y+U,H+E+X,Y),Q.stroke()}},!1)}function FW(J){return i8(128,128,(Q,$)=>{let W=Q.createRadialGradient($/2,$/2,0,$/2,$/2,$/2);for(let[Z,K]of J)W.addColorStop(Z,K);Q.fillStyle=W,Q.fillRect(0,0,$,$)},!0)}function RH(){return i8(64,256,(J,Q,$)=>{J.fillStyle="#FBF3E3",J.fillRect(0,0,Q,$),J.strokeStyle="#C29A45",J.lineWidth=12;for(let W=-Q;W<$+Q;W+=44)J.beginPath(),J.moveTo(0,W+Q*0.6),J.lineTo(Q,W),J.stroke()},!0)}var Z9=Math.PI*2,K9=0.045;function b7(J,Q,$,W){let[Z,K]=J(Q),H=1-$/Math.hypot(Z,K);return[Z*H,W,K*H]}function IH(J,Q){let $=[],W=[],Z=[],K=J[0].length;J.forEach((Y,X)=>Y.forEach((U,G)=>{$.push(...U),W.push(...Q(X,G))}));for(let Y=0;Y<J.length-1;Y++)for(let X=0;X<K-1;X++){let U=Y*K+X,G=U+1,E=U+K,N=E+1;Z.push(U,G,E,G,N,E)}let H=new OJ;return H.setAttribute("position",new d0($,3)),H.setAttribute("uv",new d0(W,2)),H.setIndex(Z),H.computeVertexNormals(),H}var RW=(J,Q,$)=>Array.from({length:$+1},(W,Z)=>Q-(Q-J)*Z/$);function MH(J,Q,$,W,Z=K9){let K=[[0,0],[Q*0.33,0],[Q*0.66,0],[Q-Z,0]];for(let Y=1;Y<=5;Y++){let X=Y/5*Math.PI/2;K.push([Q-Z+Z*Math.sin(X),Z*(1-Math.cos(X))])}let H=RW($,W,180);return IH(K.map(([Y,X])=>H.map((U)=>b7(J,U,X,Y))),(Y,X)=>[X/180,K[Y][0]/Q])}function DW(J,Q,$,W,Z){let K=[0,Q,0],H=[0.5,0.5],Y=[];RW($,W,160).forEach((G,E)=>{let N=b7(J,G,Z,Q);if(K.push(...N),H.push(0.5+N[0]/3,0.5-N[2]/3),E)Y.push(0,E,E+1)});let U=new OJ;return U.setAttribute("position",new d0(K,3)),U.setAttribute("uv",new d0(H,2)),U.setIndex(Y),U.computeVertexNormals(),U}function LH(J,Q,$){let W=[[0,0],[1,0],[1,$-K9]],[Z,K]=J(Q),H=Math.hypot(Z,K);for(let E=1;E<=5;E++){let N=E/5*Math.PI/2;W.push([1-K9*(1-Math.cos(N))/H,$-K9+K9*Math.sin(N)])}W.push([0,$]);let Y=[],X=[],U=[];W.forEach(([E,N],q)=>{if(Y.push(Z*E,N,K*E),X.push(E,N/$),q>1)U.push(0,q-1,q)});let G=new OJ;return G.setAttribute("position",new d0(Y,3)),G.setAttribute("uv",new d0(X,2)),G.setIndex(U),G.computeVertexNormals(),G}function z5(J,Q,$,W){let K=RW(Q,$,560),H=[0];for(let G=1;G<=560;G++){let E=J.plan(K[G-1]),N=J.plan(K[G]);H.push(H[G-1]+Math.hypot(N[0]-E[0],N[1]-E[1]))}let Y=[];for(let G=0.06+W()*0.1;G<H[560]-0.05;G+=0.13+W()*0.15)Y.push([G,0.028+W()*0.024,J.h*(0.1+W()**1.5*0.5)]);let X=H.map((G)=>{let E=0.045+0.012*Math.sin(G*23);for(let[N,q,R]of Y){let B=Math.abs(G-N)/q;if(B<1)E=Math.max(E,R*(1-B**4))}return E}),U=14;return IH(Array.from({length:U+1},(G,E)=>K.map((N,q)=>{if(E<5){let D=(4-E)/4*Math.PI/2;return b7(J.plan,N,K9*(1-Math.cos(D))-0.006,J.h-K9+K9*Math.sin(D)+0.006)}let R=(E-4)/(U-4),B=0.006+0.02*Math.sqrt(Math.max(0,1-R**6))*Math.min(1,X[q]*6);return b7(J.plan,N,E===U?0:-B,J.h-K9-X[q]*R)})),(G,E)=>[E/560,1-G/U])}function AH(J,Q){let $=new jJ,W=[],Z=(T)=>{return W.push(T),T},K=new Map,H=(T,m)=>{if(!K.has(T))K.set(T,Z(m()));return K.get(T)},Y=(T,m=0.7,P={})=>{let x=Z(new m9({color:new b0(T),roughness:m,side:dJ}));return Object.assign(x,P),x},X=(T,m=0.22,P=0.8)=>Z(new m6({color:new b0(T),roughness:m,clearcoat:P,clearcoatRoughness:0.18,side:dJ})),U=(T,m,P=$,x=!0)=>{let u=new GJ(Z(T),m);return u.castShadow=x,u.receiveShadow=!0,P.add(u),u},G=l9("color",J.color),E=kH(J.color),N=OH(J.frosting);if(N)Z(N);let q=J.frosting==="ganache"?X(G,0.28):Y(G,J.frosting==="buttercream"?0.55:J.frosting==="whipped"?0.82:0.68,N?{bumpMap:N,bumpScale:J.frosting==="whipped"?0.9:1.4}:{}),R=X(E,0.36,0.3),B=J.tiers.length,D=B?OW[B-1][0]/100+0.3:1.46;w(D);let F=0,z=J.tiers.map((T,m)=>{let P=OW[B-1][m]/100,x=BH[B-1][m]/100,u={r:P,h:x,y:F,plan:zH(J.shape,P)};return F+=x,u}),I=[],V=Q==="cut",_=V?f7:0,C=V?y7+Z9:Z9;if(Q==="layers"){let T=0,m=B>2?0.09:0.13;if(z.forEach((P,x)=>{let u=J.tiers[x],b=H(`sponge-${u.sponge}`,()=>DH(u.sponge,3)),$0=q8.slice(1).map((r,a)=>{let s=u.fillings[(a>>1)%(u.fillings.length||1)];if(!(a%2))return{h:(r-q8[a])*P.h,material:Y("#ffffff",0.9,{map:b})};let h=s?l9("filling",s):_9(l9("sponge",u.sponge),-0.12);return{h:(r-q8[a])*P.h,material:X(h,0.4)}});$0.push({h:0.07,material:J.finish==="drip"?R:q});let c=P.y;for(let r of $0){let a=new jJ,s=Math.min(K9,r.h*0.45);U(MH(P.plan,r.h,0,Z9,s),r.material,a),U(DW(P.plan,r.h,0,Z9,s),r.material,a),U(DW(P.plan,0,0,Z9,0),r.material,a),a.position.y=c,$.add(a),I.push({object:a,from:c,to:c+T}),c+=r.h,T+=m}}),z.length){let P=z[z.length-1],x=new jJ;d([{...P,y:P.y+0.07}],x),$.add(x),I.push({object:x,from:0,to:T-m})}F+=T}else if(z.forEach((T,m)=>{let P=new jJ;P.position.y=T.y,$.add(P);let x=J.tiers[m],u=J.finish==="naked",b=u?Y("#ffffff",0.85,{map:H(`naked-${m}`,()=>FH(x,G,40+m))}):q;if(U(MH(T.plan,T.h,_,C),b,P),U(DW(T.plan,T.h,_,C,K9),J.finish==="drip"?R:q,P),V){let $0=Y("#ffffff",0.88,{map:H(`cut-${m}`,()=>qH(x,J.finish==="drip"?E:G,u,60+m))});U(LH(T.plan,y7,T.h),$0,P),U(LH(T.plan,f7,T.h),$0,P)}if(J.finish==="drip")U(z5(T,_,C,d9(31+m)),R,P);if(J.finish==="smooth"&&(J.frosting==="whipped"||J.frosting==="buttercream"))O(T,P)}),z.length)d(z,$);function O(T,m){let P=[],x=V?f7:0,u=V?y7+Z9:Z9-0.001,b=Math.round((u-x)*T.r/0.068);for(let $0=0;$0<=b;$0++)P.push(new y(...b7(T.plan,x+(u-x)*$0/b,-0.01,0.03)));k(new p9(0.036,14,10),Y(_9(G,0.1),0.6),P.map(($0)=>({p:$0})),m)}function k(T,m,P,x){if(!P.length)return;let u=new d8(Z(T),m,P.length),b=new r0,$0=new W9;P.forEach(({p:c,r,s:a=1,c:s},h)=>{if(b.compose(c,$0.setFromEuler(r||new lJ),new y(a,a,a)),u.setMatrixAt(h,b),s)u.setColorAt(h,new b0(s))}),u.castShadow=!0,u.receiveShadow=!0,Z(u),x.add(u)}function w(T){let m=X("#FBF7F0",0.3),P=Y("#CDA55A",0.28,{metalness:1}),x=(u)=>new Y8(u.map(([b,$0])=>new F0(b,$0)),96);U(x([[0,-0.09],[T-0.02,-0.09],[T,-0.065],[T,-0.015],[T-0.025,0],[0,0]]),m),U(x([[T*0.5,-0.8],[T*0.49,-0.775],[T*0.26,-0.7],[0.24,-0.54],[0.17,-0.34],[0.22,-0.09]]),m);for(let[u,b,$0]of[[T-0.06,0.001,0.006],[T,-0.04,0.012],[T*0.5,-0.795,0.014]]){let c=U(new P7(u,$0,8,128),P,$,!1);c.rotation.x=Math.PI/2,c.position.y=b}}function d(T,m){let P=new Set(J.decorations),x=T[T.length-1],u=d9(7),b=(a,s,h,J0=0)=>{let[X0,V0]=a.plan(s*Math.PI/180);return new y(X0*h,a.y+a.h+J0,V0*h)},$0=(a)=>{let s=(a%360+360)%360*Math.PI/180;return V&&s>y7-0.1&&s<f7+0.1},c=Math.min(1.12,Math.max(0.86,x.r/0.9)),r=P.has("flowers");if(P.has("sprinkles")){let a=["#C9808B","#C29A45","#FFF8EC","#7E9468","#8E3B4A"],s=[];T.forEach((h,J0)=>{let X0=T[J0+1],V0=X0?X0.r/h.r+0.08:0;for(let k0=0;k0<(X0?110:190);k0++){let E0=u()*360,S0=V0+Math.sqrt(u())*(0.92-V0),y0=u()*Z9;if(!$0(E0))s.push({p:b(h,E0,S0,0.012),r:new lJ(Math.PI/2,0,y0),c:a[k0%a.length]})}}),k(new z7(0.009,0.036,3,6),Y("#ffffff",0.45),s,m)}if(P.has("generic")){let a=[];for(let s=0;s<360;s+=12){if($0(s)||r&&s>135&&s<200)continue;let h=s%24?0.65:1;a.push({p:b(x,s,0.86,0.035*h),s:h})}k(new p9(0.038,20,14),Y("#D9B565",0.22,{metalness:0.9}),a,m)}if(P.has("strawberries")){let a=X("#C01F3A",0.35),s=Y("#4F7B3A",0.7),h=new Y8([[0,0],[0.035,0.012],[0.075,0.055],[0.102,0.115],[0.108,0.16],[0.09,0.2],[0.05,0.222],[0,0.214]].map(([k0,E0])=>new F0(k0,E0)),28),J0=new p9(0.006,6,4),X0=Y("#F0CB74",0.5),V0=new u8(VH(0.085,0.032));for(let k0=0;k0<10;k0++){let E0=k0*36+12;if($0(E0)||r&&E0>120&&E0<235)continue;let S0=new jJ;U(h,a,S0);let y0=[];for(let T0=0;T0<34;T0++){let u0=0.2+T0/34*0.68,_0=T0*2.4,i0=u0*0.214,t0=i0<0.115?0.035+(i0-0.012)*0.65:0.108-Math.max(0,i0-0.16)*0.5;y0.push({p:new y(Math.cos(_0)*t0,i0,Math.sin(_0)*t0)})}k(J0,X0,y0,S0);for(let T0=0;T0<6;T0++){let u0=U(V0,s,S0);u0.rotation.set(-Math.PI/2+0.25,0,T0*Z9/6,"YXZ"),u0.position.y=0.22}U(new H8(0.008,0.012,0.06,6),s,S0).position.set(0.006,0.245,0),S0.position.copy(b(x,E0,P.has("generic")?0.6:0.68,-0.012)),S0.rotation.set((u()-0.5)*0.35,u()*Z9,(u()-0.5)*0.35),S0.scale.setScalar(c*(0.9+u()*0.2)),m.add(S0)}}if(r){let a=["#F8C9D0","#F2AEBB"],s=["#FFFBF2","#FBEBD0"],h=I5(),J0=new u8(VH(0.27,0.085),12),X0=Y("#738C5E",0.75),V0=Y("#C29A45",0.4,{metalness:0.6}),k0=(S0)=>{let y0=new jJ,T0=S0.map((_0)=>Y(_0,0.72,{emissive:new b0(_0).multiplyScalar(0.14)}));[[8,1.02,0.32,0],[7,0.88,0.72,1],[6,0.7,1.05,0],[5,0.52,1.3,1],[3,0.38,1.45,0]].forEach(([_0,i0,t0,EJ],LJ)=>{for(let ZJ=0;ZJ<_0;ZJ++){let YJ=new jJ;YJ.rotation.y=ZJ*Z9/_0+LJ*0.5;let VJ=U(h,T0[EJ],YJ);VJ.rotation.x=-t0,VJ.scale.setScalar(i0),VJ.position.y=LJ*0.012,y0.add(YJ)}});let u0=[];for(let _0=0;_0<11;_0++)u0.push({p:new y(Math.cos(_0*2.4)*_0*0.0026,0.088,Math.sin(_0*2.4)*_0*0.0026)});return k(new p9(0.011,8,6),V0,u0,y0),y0},E0=(S0,y0,T0,u0)=>{let _0=new jJ;_0.position.copy(S0),_0.rotation.y=T0,_0.scale.setScalar(y0);for(let t0 of u0?[0.2,2.5,4.3]:[0.4,3.4]){let EJ=U(J0,X0,_0);EJ.rotation.set(-Math.PI/2+0.08,0,t0,"YXZ"),EJ.position.y=0.014}let i0=k0(u0?a:s);if(i0.position.y=0.055,i0.rotation.x=0.6,i0.scale.setScalar(u0?1.15:0.8),_0.add(i0),u0)for(let[t0,EJ,LJ,ZJ]of[[-0.17,0.05,0.66,s],[0.15,0.09,0.6,a]]){let YJ=k0(ZJ);YJ.position.set(t0,0.032,EJ),YJ.rotation.set(0.55,0,-t0*2),YJ.scale.setScalar(LJ),_0.add(YJ)}m.add(_0)};if(E0(b(x,V?188:158,0.55),c*1.55,0.3,!0),E0(b(x,318,0.6),c*1.25,2.1,!1),T.length>1){let S0=T[0];E0(b(S0,24,(1+T[1].r/S0.r)/2),c*1.25,1.1,!0)}}if(P.has("candle")){let a=new jJ;a.position.set(0,x.y+x.h,V?-x.r*0.22:0);let s=Y("#ffffff",0.5,{map:H("candle",RH)});U(new H8(0.028,0.034,0.46,24),s,a).position.y=0.23,U(new H8(0.004,0.004,0.045,6),Y("#3A2418",1),a).position.y=0.48;let h=new Y8([[0,0],[0.026,0.018],[0.034,0.042],[0.022,0.08],[0.006,0.118],[0,0.13]].map(([X0,V0])=>new F0(X0,V0)),24);U(h,Z(new l8({color:"#FFB43A",toneMapped:!1})),a,!1).position.y=0.495;let J0=new w6(Z(new B7({map:H("glow",()=>FW([[0,"rgba(255,214,130,.75)"],[1,"rgba(255,214,130,0)"]])),depthWrite:!1,toneMapped:!1})));J0.position.y=0.55,J0.scale.setScalar(0.42),a.add(J0),m.add(a)}}let S=new GJ(Z(new X8(D*2.1,D*2.1)),Z(new l8({map:H("table",()=>FW([[0,"rgba(74,44,28,.34)"],[0.55,"rgba(74,44,28,.12)"],[1,"rgba(74,44,28,0)"]])),transparent:!0,depthWrite:!1})));return S.rotation.x=-Math.PI/2,S.position.set(0.08,-0.81,0),$.add(S),{group:$,height:(B?F:0.1)+(J.decorations.includes("candle")?0.62:0.26),radius:D,spread(T){for(let m of I)m.object.position.y=m.from+(m.to-m.from)*T},dispose(){for(let T of W)T.dispose()}}}function VH(J,Q){let $=new _7;return $.moveTo(0,0),$.quadraticCurveTo(J*0.45,Q,J,0),$.quadraticCurveTo(J*0.45,-Q,0,0),$}function I5(){let J=new I7(1,24),Q=J.getAttribute("position");for(let $=0;$<Q.count;$++){let W=Q.getX($),K=(Q.getY($)+1)/2,H=W*0.07*(0.35+K*0.8);Q.setXYZ($,H,K**2*0.045+H*H*4,K*0.125)}return J.computeVertexNormals(),J}var MW=0.27,A5=0.08,_5=1.2,P5=0.75,C5=2.2;function U1(J,Q){let $=new GW({canvas:J,antialias:!0,alpha:!0,powerPreference:"low-power"}),W=(navigator.hardwareConcurrency||4)<=4;$.setPixelRatio(Math.min(devicePixelRatio||1,W?1.5:2)),$.toneMapping=D7,$.shadowMap.enabled=!0,$.shadowMap.type=J8,$.shadowMap.autoUpdate=!1;let Z=new m8,K=new EW,H=new c8($),Y=H.fromScene(K,0.04);Z.environment=Y.texture,Z.environmentIntensity=0.52;let X=new o6("#FFF3E2",1.9);X.position.set(-3,5.5,3.5),X.castShadow=!0,X.shadow.mapSize.setScalar(W?1024:2048),X.shadow.bias=-0.0004,X.shadow.normalBias=0.02,X.shadow.radius=4,Object.assign(X.shadow.camera,{left:-2.4,right:2.4,top:4.2,bottom:-1.8,near:1,far:14}),Z.add(X,new u6("#FFF8EF","#B79C86",0.35));let U=new hJ(26,1,0.1,60),G=matchMedia("(prefers-reduced-motion: reduce)"),E,N=0,q=MW,R=1,B=!1,D="whole",F="",z,I=0,V=0,_=0,C=!1;function O(){if(!E)return;let s=-1.08,h=E.height,J0=(s+h)/2,X0=Math.tan(U.fov*Math.PI/360),k0=(Math.max((h-s)/2/X0,E.radius*1.05/(X0*U.aspect))+E.radius*0.45)/R;U.position.set(Math.sin(N)*Math.cos(q)*k0,J0+Math.sin(q)*k0,Math.cos(N)*Math.cos(q)*k0),U.lookAt(0,J0,0)}function k(s){if(I=0,C)return;if(z){let h=Math.min(1,(s-z.start)/z.length);if(z.step(1-(1-Math.max(0,h))**3),$.shadowMap.needsUpdate=!0,_&&s-_>90)V++;if(_=s,h>=1)z=void 0,_=0;if(V>25)return Q.fail()}if(O(),$.render(Z,U),J.dataset.frames=String(Number(J.dataset.frames||0)+1),z)w()}let w=()=>{if(!I&&!C)I=requestAnimationFrame(k)};function d(s,h){if(G.matches)h(1),z=void 0;else z={start:performance.now(),length:s,step:h};$.shadowMap.needsUpdate=!0,w()}function S(){let{clientWidth:s,clientHeight:h}=J;if(!s||!h)return;$.setSize(s,h,!1),U.aspect=s/h,U.updateProjectionMatrix(),w()}let T=new Map,m=0,P=()=>{let[s,h]=[...T.values()];return Math.hypot(s.x-h.x,s.y-h.y)},x=(s)=>{if(!T.size)m=0;T.set(s.pointerId,{x:s.clientX,y:s.clientY}),J.setPointerCapture(s.pointerId)},u=(s)=>{let h=T.get(s.pointerId);if(!h)return;let J0=T.size===2?P():0,X0=s.clientX-h.x,V0=s.clientY-h.y;if(T.set(s.pointerId,{x:s.clientX,y:s.clientY}),m+=Math.abs(X0)+Math.abs(V0),T.size===2){if(B&&J0)a.zoom(P()/J0);return}if(N-=X0*0.01,B||s.pointerType==="mouse")q=Math.min(_5,Math.max(A5,q+V0*0.006));w()},b=(s)=>{if(T.delete(s.pointerId)&&s.type==="pointerup"&&m<8&&!T.size)Q.tap()},$0=(s)=>{if(!B)return;s.preventDefault(),a.zoom(Math.exp(-s.deltaY*0.0015))},c=(s)=>{s.preventDefault(),Q.fail()};J.addEventListener("pointerdown",x),J.addEventListener("pointermove",u),J.addEventListener("pointerup",b),J.addEventListener("pointercancel",b),J.addEventListener("wheel",$0,{passive:!1}),J.addEventListener("webglcontextlost",c);let r=new ResizeObserver(S);r.observe(J);let a={update(s,h){let J0=JSON.stringify([s,h]);if(J0===F)return;let X0=!E,V0=h!==D,k0=E&&JSON.parse(F)[0].tiers.length!==s.tiers.length;if(F=J0,D=h,E)Z.remove(E.group),E.dispose();E=AH(s,h),Z.add(E.group);let E0=E;if(h==="layers")d(V0?700:1,(S0)=>E0.spread(V0?S0:1));else if(X0||k0)d(450,(S0)=>{E0.group.position.y=(1-S0)*0.18,E0.group.scale.setScalar(0.96+0.04*S0)});else z=void 0,$.shadowMap.needsUpdate=!0,w();if(V0&&h==="cut")N=0},resize:S,rotate(s){let h=N;d(280,(J0)=>{N=h+s*J0})},zoom(s){R=Math.min(C5,Math.max(P5,R*s)),w()},reset(){N=0,q=MW,R=1,w()},setFull(s){if(B=s,J.classList.toggle("full",s),!s)q=MW,R=1;S()},dispose(){C=!0,cancelAnimationFrame(I),r.disconnect(),J.removeEventListener("pointerdown",x),J.removeEventListener("pointermove",u),J.removeEventListener("pointerup",b),J.removeEventListener("pointercancel",b),J.removeEventListener("wheel",$0),J.removeEventListener("webglcontextlost",c),E?.dispose(),Y.dispose(),H.dispose(),$.dispose()}};return S(),a}export{U1 as createViewer};
