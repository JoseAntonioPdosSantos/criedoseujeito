import{e as dJ,f as KQ,g as VW,h as AH,i as M8,j as e8,k as J7,l as _H,m as L9,n as N9}from"./chunk-kbcsp6e3.js";var FZ="187";var DZ=0,bQ=1,OZ=2;var k7=1,M6=2,m8=3,l8=0,hJ=1,PJ=2,X8=0,B7=1,hQ=2,xQ=3,gQ=4,RZ=5;var d8=100,MZ=101,LZ=102,VZ=103,kZ=104,BZ=200,zZ=201,IZ=202,AZ=203,_Z=204,PZ=205,CZ=206,TZ=207,wZ=208,SZ=209,jZ=210,vZ=211,yZ=212,fZ=213,bZ=214,hZ=0,xZ=1,gZ=2,pQ=3,pZ=4,mZ=5,lZ=6,dZ=7,uZ=0,cZ=1,nZ=2,F9=0,mQ=1,lQ=2,dQ=3,uQ=4,cQ=5,nQ=6,z7=7;var I7=301,u8=302,L6=303,V6=304,A7=1000,k6=1001,sZ=1002,d9=1003,iZ=1004;var _7=1005;var rJ=1006,B6=1007;var u9=1008;var Y9=1009,oZ=1010,aZ=1011,P7=1012,sQ=1013,c9=1014,C9=1015,D9=1016,iQ=1017,oQ=1018,U8=1020,rZ=35902,tZ=35899,eZ=1021,JK=1022,T9=1023,c8=1026,n9=1027,QK=1028,aQ=1029,N8=1030,rQ=1031;var tQ=1033,z6=33776,I6=33777,A6=33778,_6=33779,eQ=35840,J$=35841,Q$=35842,$$=35843,W$=36196,Z$=37492,K$=37496,H$=37488,Y$=37489,P6=37490,X$=37491,U$=37808,N$=37809,G$=37810,E$=37811,q$=37812,F$=37813,D$=37814,O$=37815,R$=37816,M$=37817,L$=37818,V$=37819,k$=37820,B$=37821,z$=36492,I$=36494,A$=36495,_$=36283,P$=36284,C6=36285,C$=36286;var T$=0,$K=1,G8="",T6="srgb",w$="srgb-linear",S$="linear",HJ="srgb";var WK=512,ZK=513,KK=514,j$=515,HK=516,YK=517,v$=518,y$=519;var f$="300 es",b$=2000;function yH(J){for(let Q=J.length-1;Q>=0;--Q)if(J[Q]>=65535)return!0;return!1}function fH(J){return ArrayBuffer.isView(J)&&!(J instanceof DataView)}function D7(J){return document.createElementNS("http://www.w3.org/1999/xhtml",J)}function XK(){let J=D7("canvas");return J.style.display="block",J}var vW={},g8=null;function O7(...J){let Q="THREE."+J.shift();if(g8)g8("log",Q,...J);else console.log(Q,...J)}function UK(J){let Q=J[0];if(typeof Q==="string"&&Q.startsWith("TSL:")){let $=J[1];if($&&$.isStackTrace)J[0]+=" "+$.getLocation();else J[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return J}function y0(...J){J=UK(J);let Q="THREE."+J.shift();if(g8)g8("warn",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.warn($.getError(Q));else console.warn(Q,...J)}}function f0(...J){J=UK(J);let Q="THREE."+J.shift();if(g8)g8("error",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.error($.getError(Q));else console.error(Q,...J)}}function K8(...J){let Q=J.join(" ");if(Q in vW)return;vW[Q]=!0,y0(...J)}function NK(J,Q,$){return new Promise(function(W,Z){function K(){switch(J.clientWaitSync(Q,J.SYNC_FLUSH_COMMANDS_BIT,0)){case J.WAIT_FAILED:Z();break;case J.TIMEOUT_EXPIRED:setTimeout(K,$);break;default:W()}}setTimeout(K,$)})}var GK={[0]:0,[2]:6,[4]:4,[3]:5,[1]:1,[6]:2,[7]:7,[5]:3};class w9{addEventListener(J,Q){if(this._listeners===void 0)this._listeners={};let $=this._listeners;if($[J]===void 0)$[J]=[];if($[J].indexOf(Q)===-1)$[J].push(Q)}hasEventListener(J,Q){let $=this._listeners;if($===void 0)return!1;return $[J]!==void 0&&$[J].indexOf(Q)!==-1}removeEventListener(J,Q){let $=this._listeners;if($===void 0)return;let W=$[J];if(W!==void 0){let Z=W.indexOf(Q);if(Z!==-1)W.splice(Z,1)}}dispatchEvent(J){let Q=this._listeners;if(Q===void 0)return;let $=Q[J.type];if($!==void 0){J.target=this;let W=$.slice(0);for(let Z=0,K=W.length;Z<K;Z++)W[Z].call(this,J);J.target=null}}}var fJ=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var XQ=Math.PI/180,D6=180/Math.PI;function s9(){let J=Math.random()*4294967295|0,Q=Math.random()*4294967295|0,$=Math.random()*4294967295|0,W=Math.random()*4294967295|0;return(fJ[J&255]+fJ[J>>8&255]+fJ[J>>16&255]+fJ[J>>24&255]+"-"+fJ[Q&255]+fJ[Q>>8&255]+"-"+fJ[Q>>16&15|64]+fJ[Q>>24&255]+"-"+fJ[$&63|128]+fJ[$>>8&255]+"-"+fJ[$>>16&255]+fJ[$>>24&255]+fJ[W&255]+fJ[W>>8&255]+fJ[W>>16&255]+fJ[W>>24&255]).toLowerCase()}function d0(J,Q,$){return Math.max(Q,Math.min($,J))}function bH(J,Q){return(J%Q+Q)%Q}function UQ(J,Q,$){return(1-$)*J+$*Q}function EK(J){return Math.pow(2,Math.floor(Math.log(J)/Math.LN2))}function w6(J){switch(J.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function qK(J,Q){if(Q.constructor===Float32Array)return J;let $=w6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(J/$,-1)}function FK(J,Q){if(Q.constructor===Float32Array)return J;let $=w6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(J*$)}class G0{static{this.prototype.isVector2=!0}constructor(J=0,Q=0){this.x=J,this.y=Q}get width(){return this.x}set width(J){this.x=J}get height(){return this.y}set height(J){this.y=J}set(J,Q){return this.x=J,this.y=Q,this}setScalar(J){return this.x=J,this.y=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;default:throw new Error("THREE.Vector2: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y)}copy(J){return this.x=J.x,this.y=J.y,this}add(J){return this.x+=J.x,this.y+=J.y,this}addScalar(J){return this.x+=J,this.y+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this}subScalar(J){return this.x-=J,this.y-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this}multiply(J){return this.x*=J.x,this.y*=J.y,this}multiplyScalar(J){return this.x*=J,this.y*=J,this}divide(J){return this.x/=J.x,this.y/=J.y,this}divideScalar(J){return this.multiplyScalar(1/J)}applyMatrix3(J){let Q=this.x,$=this.y,W=J.elements;return this.x=W[0]*Q+W[3]*$+W[6],this.y=W[1]*Q+W[4]*$+W[7],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this}clamp(J,Q){return this.x=d0(this.x,J.x,Q.x),this.y=d0(this.y,J.y,Q.y),this}clampScalar(J,Q){return this.x=d0(this.x,J,Q),this.y=d0(this.y,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(d0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(J){return this.x*J.x+this.y*J.y}cross(J){return this.x*J.y-this.y*J.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(d0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y;return Q*Q+$*$}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this}equals(J){return J.x===this.x&&J.y===this.y}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this}rotateAround(J,Q){let $=Math.cos(Q),W=Math.sin(Q),Z=this.x-J.x,K=this.y-J.y;return this.x=Z*$-K*W+J.x,this.y=Z*W+K*$+J.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class X9{constructor(J=0,Q=0,$=0,W=1){this.isQuaternion=!0,this._x=J,this._y=Q,this._z=$,this._w=W}static slerpFlat(J,Q,$,W,Z,K,H){let Y=$[W+0],X=$[W+1],U=$[W+2],E=$[W+3],G=Z[K+0],N=Z[K+1],q=Z[K+2],R=Z[K+3];if(E!==R||Y!==G||X!==N||U!==q){let B=Y*G+X*N+U*q+E*R;if(B<0)G=-G,N=-N,q=-q,R=-R,B=-B;let D=1-H;if(B<0.9995){let F=Math.acos(B),I=Math.sin(F);D=Math.sin(D*F)/I,H=Math.sin(H*F)/I,Y=Y*D+G*H,X=X*D+N*H,U=U*D+q*H,E=E*D+R*H}else{Y=Y*D+G*H,X=X*D+N*H,U=U*D+q*H,E=E*D+R*H;let F=1/Math.sqrt(Y*Y+X*X+U*U+E*E);Y*=F,X*=F,U*=F,E*=F}}J[Q]=Y,J[Q+1]=X,J[Q+2]=U,J[Q+3]=E}static multiplyQuaternionsFlat(J,Q,$,W,Z,K){let H=$[W],Y=$[W+1],X=$[W+2],U=$[W+3],E=Z[K],G=Z[K+1],N=Z[K+2],q=Z[K+3];return J[Q]=H*q+U*E+Y*N-X*G,J[Q+1]=Y*q+U*G+X*E-H*N,J[Q+2]=X*q+U*N+H*G-Y*E,J[Q+3]=U*q-H*E-Y*G-X*N,J}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get w(){return this._w}set w(J){this._w=J,this._onChangeCallback()}set(J,Q,$,W){return this._x=J,this._y=Q,this._z=$,this._w=W,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(J){return this._x=J.x,this._y=J.y,this._z=J.z,this._w=J.w,this._onChangeCallback(),this}setFromEuler(J,Q=!0){let{_x:$,_y:W,_z:Z,_order:K}=J,H=Math.cos,Y=Math.sin,X=H($/2),U=H(W/2),E=H(Z/2),G=Y($/2),N=Y(W/2),q=Y(Z/2);switch(K){case"XYZ":this._x=G*U*E+X*N*q,this._y=X*N*E-G*U*q,this._z=X*U*q+G*N*E,this._w=X*U*E-G*N*q;break;case"YXZ":this._x=G*U*E+X*N*q,this._y=X*N*E-G*U*q,this._z=X*U*q-G*N*E,this._w=X*U*E+G*N*q;break;case"ZXY":this._x=G*U*E-X*N*q,this._y=X*N*E+G*U*q,this._z=X*U*q+G*N*E,this._w=X*U*E-G*N*q;break;case"ZYX":this._x=G*U*E-X*N*q,this._y=X*N*E+G*U*q,this._z=X*U*q-G*N*E,this._w=X*U*E+G*N*q;break;case"YZX":this._x=G*U*E+X*N*q,this._y=X*N*E+G*U*q,this._z=X*U*q-G*N*E,this._w=X*U*E-G*N*q;break;case"XZY":this._x=G*U*E-X*N*q,this._y=X*N*E-G*U*q,this._z=X*U*q+G*N*E,this._w=X*U*E+G*N*q;break;default:y0("Quaternion: .setFromEuler() encountered an unknown order: "+K)}if(Q===!0)this._onChangeCallback();return this}setFromAxisAngle(J,Q){let $=Q/2,W=Math.sin($);return this._x=J.x*W,this._y=J.y*W,this._z=J.z*W,this._w=Math.cos($),this._onChangeCallback(),this}setFromRotationMatrix(J){let Q=J.elements,$=Q[0],W=Q[4],Z=Q[8],K=Q[1],H=Q[5],Y=Q[9],X=Q[2],U=Q[6],E=Q[10],G=$+H+E;if(G>0){let N=0.5/Math.sqrt(G+1);this._w=0.25/N,this._x=(U-Y)*N,this._y=(Z-X)*N,this._z=(K-W)*N}else if($>H&&$>E){let N=2*Math.sqrt(1+$-H-E);this._w=(U-Y)/N,this._x=0.25*N,this._y=(W+K)/N,this._z=(Z+X)/N}else if(H>E){let N=2*Math.sqrt(1+H-$-E);this._w=(Z-X)/N,this._x=(W+K)/N,this._y=0.25*N,this._z=(Y+U)/N}else{let N=2*Math.sqrt(1+E-$-H);this._w=(K-W)/N,this._x=(Z+X)/N,this._y=(Y+U)/N,this._z=0.25*N}return this._onChangeCallback(),this}setFromUnitVectors(J,Q){let $=J.dot(Q)+1;if($<0.00000001)if($=0,Math.abs(J.x)>Math.abs(J.z))this._x=-J.y,this._y=J.x,this._z=0,this._w=$;else this._x=0,this._y=-J.z,this._z=J.y,this._w=$;else this._x=J.y*Q.z-J.z*Q.y,this._y=J.z*Q.x-J.x*Q.z,this._z=J.x*Q.y-J.y*Q.x,this._w=$;return this.normalize()}angleTo(J){return 2*Math.acos(Math.abs(d0(this.dot(J),-1,1)))}rotateTowards(J,Q){let $=this.angleTo(J);if($===0)return this;let W=Math.min(1,Q/$);return this.slerp(J,W),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(J){return this._x*J._x+this._y*J._y+this._z*J._z+this._w*J._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let J=this.length();if(J===0)this._x=0,this._y=0,this._z=0,this._w=1;else J=1/J,this._x=this._x*J,this._y=this._y*J,this._z=this._z*J,this._w=this._w*J;return this._onChangeCallback(),this}multiply(J){return this.multiplyQuaternions(this,J)}premultiply(J){return this.multiplyQuaternions(J,this)}multiplyQuaternions(J,Q){let{_x:$,_y:W,_z:Z,_w:K}=J,H=Q._x,Y=Q._y,X=Q._z,U=Q._w;return this._x=$*U+K*H+W*X-Z*Y,this._y=W*U+K*Y+Z*H-$*X,this._z=Z*U+K*X+$*Y-W*H,this._w=K*U-$*H-W*Y-Z*X,this._onChangeCallback(),this}slerp(J,Q){let{_x:$,_y:W,_z:Z,_w:K}=J,H=this.dot(J);if(H<0)$=-$,W=-W,Z=-Z,K=-K,H=-H;let Y=1-Q;if(H<0.9995){let X=Math.acos(H),U=Math.sin(X);Y=Math.sin(Y*X)/U,Q=Math.sin(Q*X)/U,this._x=this._x*Y+$*Q,this._y=this._y*Y+W*Q,this._z=this._z*Y+Z*Q,this._w=this._w*Y+K*Q,this._onChangeCallback()}else this._x=this._x*Y+$*Q,this._y=this._y*Y+W*Q,this._z=this._z*Y+Z*Q,this._w=this._w*Y+K*Q,this.normalize();return this}slerpQuaternions(J,Q,$){return this.copy(J).slerp(Q,$)}random(){let J=2*Math.PI*Math.random(),Q=2*Math.PI*Math.random(),$=Math.random(),W=Math.sqrt(1-$),Z=Math.sqrt($);return this.set(W*Math.sin(J),W*Math.cos(J),Z*Math.sin(Q),Z*Math.cos(Q))}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._w===this._w}fromArray(J,Q=0){return this._x=J[Q],this._y=J[Q+1],this._z=J[Q+2],this._w=J[Q+3],this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._w,J}fromBufferAttribute(J,Q){return this._x=J.getX(Q),this._y=J.getY(Q),this._z=J.getZ(Q),this._w=J.getW(Q),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class f{static{this.prototype.isVector3=!0}constructor(J=0,Q=0,$=0){this.x=J,this.y=Q,this.z=$}set(J,Q,$){if($===void 0)$=this.z;return this.x=J,this.y=Q,this.z=$,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;default:throw new Error("THREE.Vector3: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this}multiplyVectors(J,Q){return this.x=J.x*Q.x,this.y=J.y*Q.y,this.z=J.z*Q.z,this}applyEuler(J){return this.applyQuaternion(yW.setFromEuler(J))}applyAxisAngle(J,Q){return this.applyQuaternion(yW.setFromAxisAngle(J,Q))}applyMatrix3(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements;return this.x=Z[0]*Q+Z[3]*$+Z[6]*W,this.y=Z[1]*Q+Z[4]*$+Z[7]*W,this.z=Z[2]*Q+Z[5]*$+Z[8]*W,this}applyNormalMatrix(J){return this.applyMatrix3(J).normalize()}applyMatrix4(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements,K=1/(Z[3]*Q+Z[7]*$+Z[11]*W+Z[15]);return this.x=(Z[0]*Q+Z[4]*$+Z[8]*W+Z[12])*K,this.y=(Z[1]*Q+Z[5]*$+Z[9]*W+Z[13])*K,this.z=(Z[2]*Q+Z[6]*$+Z[10]*W+Z[14])*K,this}applyQuaternion(J){let Q=this.x,$=this.y,W=this.z,Z=J.x,K=J.y,H=J.z,Y=J.w,X=2*(K*W-H*$),U=2*(H*Q-Z*W),E=2*(Z*$-K*Q);return this.x=Q+Y*X+K*E-H*U,this.y=$+Y*U+H*X-Z*E,this.z=W+Y*E+Z*U-K*X,this}project(J){return this.applyMatrix4(J.matrixWorldInverse).applyMatrix4(J.projectionMatrix)}unproject(J){return this.applyMatrix4(J.projectionMatrixInverse).applyMatrix4(J.matrixWorld)}transformDirection(J){let Q=this.x,$=this.y,W=this.z,Z=J.elements;return this.x=Z[0]*Q+Z[4]*$+Z[8]*W,this.y=Z[1]*Q+Z[5]*$+Z[9]*W,this.z=Z[2]*Q+Z[6]*$+Z[10]*W,this.normalize()}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this}divideScalar(J){return this.multiplyScalar(1/J)}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this}clamp(J,Q){return this.x=d0(this.x,J.x,Q.x),this.y=d0(this.y,J.y,Q.y),this.z=d0(this.z,J.z,Q.z),this}clampScalar(J,Q){return this.x=d0(this.x,J,Q),this.y=d0(this.y,J,Q),this.z=d0(this.z,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(d0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this}cross(J){return this.crossVectors(this,J)}crossVectors(J,Q){let{x:$,y:W,z:Z}=J,K=Q.x,H=Q.y,Y=Q.z;return this.x=W*Y-Z*H,this.y=Z*K-$*Y,this.z=$*H-W*K,this}projectOnVector(J){let Q=J.lengthSq();if(Q===0)return this.set(0,0,0);let $=J.dot(this)/Q;return this.copy(J).multiplyScalar($)}projectOnPlane(J){return NQ.copy(this).projectOnVector(J),this.sub(NQ)}reflect(J){return this.sub(NQ.copy(J).multiplyScalar(2*this.dot(J)))}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(d0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y,W=this.z-J.z;return Q*Q+$*$+W*W}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)+Math.abs(this.z-J.z)}setFromSpherical(J){return this.setFromSphericalCoords(J.radius,J.phi,J.theta)}setFromSphericalCoords(J,Q,$){let W=Math.sin(Q)*J;return this.x=W*Math.sin($),this.y=Math.cos(Q)*J,this.z=W*Math.cos($),this}setFromCylindrical(J){return this.setFromCylindricalCoords(J.radius,J.theta,J.y)}setFromCylindricalCoords(J,Q,$){return this.x=J*Math.sin(Q),this.y=$,this.z=J*Math.cos(Q),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this}setFromMatrixScale(J){let Q=this.setFromMatrixColumn(J,0).length(),$=this.setFromMatrixColumn(J,1).length(),W=this.setFromMatrixColumn(J,2).length();return this.x=Q,this.y=$,this.z=W,this}setFromMatrixColumn(J,Q){return this.fromArray(J.elements,Q*4)}setFromMatrix3Column(J,Q){return this.fromArray(J.elements,Q*3)}setFromEuler(J){return this.x=J._x,this.y=J._y,this.z=J._z,this}setFromColor(J){return this.x=J.r,this.y=J.g,this.z=J.b,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let J=Math.random()*Math.PI*2,Q=Math.random()*2-1,$=Math.sqrt(1-Q*Q);return this.x=$*Math.cos(J),this.y=Q,this.z=$*Math.sin(J),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var NQ=new f,yW=new X9;class h0{static{this.prototype.isMatrix3=!0}constructor(J,Q,$,W,Z,K,H,Y,X){if(this.elements=[1,0,0,0,1,0,0,0,1],J!==void 0)this.set(J,Q,$,W,Z,K,H,Y,X)}set(J,Q,$,W,Z,K,H,Y,X){let U=this.elements;return U[0]=J,U[1]=W,U[2]=H,U[3]=Q,U[4]=Z,U[5]=Y,U[6]=$,U[7]=K,U[8]=X,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],this}extractBasis(J,Q,$){return J.setFromMatrix3Column(this,0),Q.setFromMatrix3Column(this,1),$.setFromMatrix3Column(this,2),this}setFromMatrix4(J){let Q=J.elements;return this.set(Q[0],Q[4],Q[8],Q[1],Q[5],Q[9],Q[2],Q[6],Q[10]),this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,W=Q.elements,Z=this.elements,K=$[0],H=$[3],Y=$[6],X=$[1],U=$[4],E=$[7],G=$[2],N=$[5],q=$[8],R=W[0],B=W[3],D=W[6],F=W[1],I=W[4],z=W[7],M=W[2],A=W[5],P=W[8];return Z[0]=K*R+H*F+Y*M,Z[3]=K*B+H*I+Y*A,Z[6]=K*D+H*z+Y*P,Z[1]=X*R+U*F+E*M,Z[4]=X*B+U*I+E*A,Z[7]=X*D+U*z+E*P,Z[2]=G*R+N*F+q*M,Z[5]=G*B+N*I+q*A,Z[8]=G*D+N*z+q*P,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[3]*=J,Q[6]*=J,Q[1]*=J,Q[4]*=J,Q[7]*=J,Q[2]*=J,Q[5]*=J,Q[8]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8];return Q*K*U-Q*H*X-$*Z*U+$*H*Y+W*Z*X-W*K*Y}invert(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8],E=U*K-H*X,G=H*Y-U*Z,N=X*Z-K*Y,q=Q*E+$*G+W*N;if(q===0)return this.set(0,0,0,0,0,0,0,0,0);let R=1/q;return J[0]=E*R,J[1]=(W*X-U*$)*R,J[2]=(H*$-W*K)*R,J[3]=G*R,J[4]=(U*Q-W*Y)*R,J[5]=(W*Z-H*Q)*R,J[6]=N*R,J[7]=($*Y-X*Q)*R,J[8]=(K*Q-$*Z)*R,this}transpose(){let J,Q=this.elements;return J=Q[1],Q[1]=Q[3],Q[3]=J,J=Q[2],Q[2]=Q[6],Q[6]=J,J=Q[5],Q[5]=Q[7],Q[7]=J,this}getNormalMatrix(J){return this.setFromMatrix4(J).invert().transpose()}transposeIntoArray(J){let Q=this.elements;return J[0]=Q[0],J[1]=Q[3],J[2]=Q[6],J[3]=Q[1],J[4]=Q[4],J[5]=Q[7],J[6]=Q[2],J[7]=Q[5],J[8]=Q[8],this}setUvTransform(J,Q,$,W,Z,K,H){let Y=Math.cos(Z),X=Math.sin(Z);return this.set($*Y,$*X,-$*(Y*K+X*H)+K+J,-W*X,W*Y,-W*(-X*K+Y*H)+H+Q,0,0,1),this}scale(J,Q){return K8("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(GQ.makeScale(J,Q)),this}rotate(J){return K8("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(GQ.makeRotation(-J)),this}translate(J,Q){return K8("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(GQ.makeTranslation(J,Q)),this}makeTranslation(J,Q){if(J.isVector2)this.set(1,0,J.x,0,1,J.y,0,0,1);else this.set(1,0,J,0,1,Q,0,0,1);return this}makeRotation(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,$,Q,0,0,0,1),this}makeScale(J,Q){return this.set(J,0,0,0,Q,0,0,0,1),this}equals(J){let Q=this.elements,$=J.elements;for(let W=0;W<9;W++)if(Q[W]!==$[W])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<9;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J}clone(){return new this.constructor().fromArray(this.elements)}}var GQ=new h0,fW=new h0().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),bW=new h0().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function hH(){let J={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(Z,K,H){if(this.enabled===!1||K===H||!K||!H)return Z;if(this.spaces[K].transfer==="srgb")Z.r=P9(Z.r),Z.g=P9(Z.g),Z.b=P9(Z.b);if(this.spaces[K].primaries!==this.spaces[H].primaries)Z.applyMatrix3(this.spaces[K].toXYZ),Z.applyMatrix3(this.spaces[H].fromXYZ);if(this.spaces[H].transfer==="srgb")Z.r=h8(Z.r),Z.g=h8(Z.g),Z.b=h8(Z.b);return Z},workingToColorSpace:function(Z,K){return this.convert(Z,this.workingColorSpace,K)},colorSpaceToWorking:function(Z,K){return this.convert(Z,K,this.workingColorSpace)},getPrimaries:function(Z){return this.spaces[Z].primaries},getTransfer:function(Z){if(Z==="")return"linear";return this.spaces[Z].transfer},getToneMappingMode:function(Z){return this.spaces[Z].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(Z,K=this.workingColorSpace){return Z.fromArray(this.spaces[K].luminanceCoefficients)},define:function(Z){Object.assign(this.spaces,Z)},_getMatrix:function(Z,K,H){return Z.copy(this.spaces[H].fromXYZ).multiply(this.spaces[K].toXYZ)},_getDrawingBufferColorSpace:function(Z){return this.spaces[Z].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(Z=this.workingColorSpace){return this.spaces[Z].workingColorSpaceConfig.unpackColorSpace}},Q=[0.64,0.33,0.3,0.6,0.15,0.06],$=[0.2126,0.7152,0.0722],W=[0.3127,0.329];return J.define({["srgb-linear"]:{primaries:Q,whitePoint:W,transfer:"linear",toXYZ:fW,fromXYZ:bW,luminanceCoefficients:$,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:Q,whitePoint:W,transfer:"srgb",toXYZ:fW,fromXYZ:bW,luminanceCoefficients:$,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),J}var i0=hH();function P9(J){return J<0.04045?J*0.0773993808:Math.pow(J*0.9478672986+0.0521327014,2.4)}function h8(J){return J<0.0031308?J*12.92:1.055*Math.pow(J,0.41666)-0.055}var L8;class h${static getDataURL(J,Q="image/png"){if(/^data:/i.test(J.src))return J.src;if(typeof HTMLCanvasElement==="undefined")return J.src;let $;if(J instanceof HTMLCanvasElement)$=J;else{if(L8===void 0)L8=D7("canvas");L8.width=J.width,L8.height=J.height;let W=L8.getContext("2d");if(J instanceof ImageData)W.putImageData(J,0,0);else W.drawImage(J,0,0,J.width,J.height);$=L8}return $.toDataURL(Q)}static sRGBToLinear(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap){let Q=D7("canvas");Q.width=J.width,Q.height=J.height;let $=Q.getContext("2d");$.drawImage(J,0,0,J.width,J.height);let W=$.getImageData(0,0,J.width,J.height),Z=W.data;for(let K=0;K<Z.length;K++)Z[K]=P9(Z[K]/255)*255;return $.putImageData(W,0,0),Q}else if(J.data){let Q=J.data.slice(0);for(let $=0;$<Q.length;$++)if(Q instanceof Uint8Array||Q instanceof Uint8ClampedArray)Q[$]=Math.floor(P9(Q[$]/255)*255);else Q[$]=P9(Q[$]);return{data:Q,width:J.width,height:J.height}}else return y0("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),J}}var xH=0;class C7{constructor(J=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xH++}),this.uuid=s9(),this.data=J,this.dataReady=!0,this.version=0}getSize(J){let Q=this.data;if(typeof HTMLVideoElement!=="undefined"&&Q instanceof HTMLVideoElement)J.set(Q.videoWidth,Q.videoHeight,0);else if(typeof VideoFrame!=="undefined"&&Q instanceof VideoFrame)J.set(Q.displayWidth,Q.displayHeight,0);else if(Q!==null)J.set(Q.width||0,Q.height||0,Q.depth||0);else J.set(0,0,0);return J}set needsUpdate(J){if(J===!0)this.version++}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.images[this.uuid]!==void 0)return J.images[this.uuid];let $={uuid:this.uuid,url:""},W=this.data;if(W!==null){let Z;if(Array.isArray(W)){Z=[];for(let K=0,H=W.length;K<H;K++)if(W[K].isDataTexture)Z.push(EQ(W[K].image));else Z.push(EQ(W[K]))}else Z=EQ(W);$.url=Z}if(!Q)J.images[this.uuid]=$;return $}}function EQ(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap)return h$.getDataURL(J);else if(J.data)return{data:Array.from(J.data),width:J.width,height:J.height,type:J.data.constructor.name};else return y0("Texture: Unable to serialize Texture."),{}}var gH=0,qQ=new f;class wJ extends w9{constructor(J=wJ.DEFAULT_IMAGE,Q=wJ.DEFAULT_MAPPING,$=1001,W=1001,Z=1006,K=1008,H=1023,Y=1009,X=wJ.DEFAULT_ANISOTROPY,U=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:gH++}),this.uuid=s9(),this.name="",this.source=new C7(J),this.mipmaps=[],this.mapping=Q,this.channel=0,this.wrapS=$,this.wrapT=W,this.magFilter=Z,this.minFilter=K,this.anisotropy=X,this.format=H,this.internalFormat=null,this.type=Y,this.offset=new G0(0,0),this.repeat=new G0(1,1),this.center=new G0(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new h0,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=U,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=J&&J.depth&&J.depth>1?!0:!1,this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(qQ).x}get height(){return this.source.getSize(qQ).y}get depth(){return this.source.getSize(qQ).z}get image(){return this.source.data}set image(J){this.source.data=J}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(J){return this.name=J.name,this.source=J.source,this.mipmaps=J.mipmaps.slice(0),this.mapping=J.mapping,this.channel=J.channel,this.wrapS=J.wrapS,this.wrapT=J.wrapT,this.magFilter=J.magFilter,this.minFilter=J.minFilter,this.anisotropy=J.anisotropy,this.format=J.format,this.internalFormat=J.internalFormat,this.type=J.type,this.normalized=J.normalized,this.offset.copy(J.offset),this.repeat.copy(J.repeat),this.center.copy(J.center),this.rotation=J.rotation,this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrix.copy(J.matrix),this.generateMipmaps=J.generateMipmaps,this.mipmapsAutoUpdate=J.mipmapsAutoUpdate,this.premultiplyAlpha=J.premultiplyAlpha,this.flipY=J.flipY,this.unpackAlignment=J.unpackAlignment,this.colorSpace=J.colorSpace,this.renderTarget=J.renderTarget,this.isRenderTargetTexture=J.isRenderTargetTexture,this.isPMREMTexture=J.isPMREMTexture,this.isArrayTexture=J.isArrayTexture,this.userData=JSON.parse(JSON.stringify(J.userData)),this.needsUpdate=!0,this}setValues(J){for(let Q in J){let $=J[Q];if($===void 0){y0(`Texture.setValues(): parameter '${Q}' has value of undefined.`);continue}let W=this[Q];if(W===void 0){y0(`Texture.setValues(): property '${Q}' does not exist.`);continue}if(W&&$&&(W.isVector2&&$.isVector2))W.copy($);else if(W&&$&&(W.isVector3&&$.isVector3))W.copy($);else if(W&&$&&(W.isMatrix3&&$.isMatrix3))W.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.textures[this.uuid]!==void 0)return J.textures[this.uuid];let $={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(J).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)$.userData=this.userData;if(!Q)J.textures[this.uuid]=$;return $}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(J){if(this.mapping!==300)return J;if(J.applyMatrix3(this.matrix),J.x<0||J.x>1)switch(this.wrapS){case 1000:J.x=J.x-Math.floor(J.x);break;case 1001:J.x=J.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.x)%2)===1)J.x=Math.ceil(J.x)-J.x;else J.x=J.x-Math.floor(J.x);break}if(J.y<0||J.y>1)switch(this.wrapT){case 1000:J.y=J.y-Math.floor(J.y);break;case 1001:J.y=J.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.y)%2)===1)J.y=Math.ceil(J.y)-J.y;else J.y=J.y-Math.floor(J.y);break}if(this.flipY)J.y=1-J.y;return J}set needsUpdate(J){if(J===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(J){if(J===!0)this.pmremVersion++}}wJ.DEFAULT_IMAGE=null;wJ.DEFAULT_MAPPING=300;wJ.DEFAULT_ANISOTROPY=1;class qJ{static{this.prototype.isVector4=!0}constructor(J=0,Q=0,$=0,W=1){this.x=J,this.y=Q,this.z=$,this.w=W}get width(){return this.z}set width(J){this.z=J}get height(){return this.w}set height(J){this.w=J}set(J,Q,$,W){return this.x=J,this.y=Q,this.z=$,this.w=W,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this.w=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setW(J){return this.w=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;case 3:this.w=Q;break;default:throw new Error("THREE.Vector4: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this.w=J.w!==void 0?J.w:1,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this.w+=J.w,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this.w+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this.w=J.w+Q.w,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this.w+=J.w*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this.w-=J.w,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this.w-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this.w=J.w-Q.w,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this.w*=J.w,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this.w*=J,this}applyMatrix4(J){let Q=this.x,$=this.y,W=this.z,Z=this.w,K=J.elements;return this.x=K[0]*Q+K[4]*$+K[8]*W+K[12]*Z,this.y=K[1]*Q+K[5]*$+K[9]*W+K[13]*Z,this.z=K[2]*Q+K[6]*$+K[10]*W+K[14]*Z,this.w=K[3]*Q+K[7]*$+K[11]*W+K[15]*Z,this}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this.w/=J.w,this}divideScalar(J){return this.multiplyScalar(1/J)}setAxisAngleFromQuaternion(J){this.w=2*Math.acos(J.w);let Q=Math.sqrt(1-J.w*J.w);if(Q<0.0001)this.x=1,this.y=0,this.z=0;else this.x=J.x/Q,this.y=J.y/Q,this.z=J.z/Q;return this}setAxisAngleFromRotationMatrix(J){let Q,$,W,Z,K=0.01,H=0.1,Y=J.elements,X=Y[0],U=Y[4],E=Y[8],G=Y[1],N=Y[5],q=Y[9],R=Y[2],B=Y[6],D=Y[10];if(Math.abs(U-G)<0.01&&Math.abs(E-R)<0.01&&Math.abs(q-B)<0.01){if(Math.abs(U+G)<0.1&&Math.abs(E+R)<0.1&&Math.abs(q+B)<0.1&&Math.abs(X+N+D-3)<0.1)return this.set(1,0,0,0),this;Q=Math.PI;let I=(X+1)/2,z=(N+1)/2,M=(D+1)/2,A=(U+G)/4,P=(E+R)/4,O=(q+B)/4;if(I>z&&I>M)if(I<0.01)$=0,W=0.707106781,Z=0.707106781;else $=Math.sqrt(I),W=A/$,Z=P/$;else if(z>M)if(z<0.01)$=0.707106781,W=0,Z=0.707106781;else W=Math.sqrt(z),$=A/W,Z=O/W;else if(M<0.01)$=0.707106781,W=0.707106781,Z=0;else Z=Math.sqrt(M),$=P/Z,W=O/Z;return this.set($,W,Z,Q),this}let F=Math.sqrt((B-q)*(B-q)+(E-R)*(E-R)+(G-U)*(G-U));if(Math.abs(F)<0.001)F=1;return this.x=(B-q)/F,this.y=(E-R)/F,this.z=(G-U)/F,this.w=Math.acos((X+N+D-1)/2),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this.w=Q[15],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this.w=Math.min(this.w,J.w),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this.w=Math.max(this.w,J.w),this}clamp(J,Q){return this.x=d0(this.x,J.x,Q.x),this.y=d0(this.y,J.y,Q.y),this.z=d0(this.z,J.z,Q.z),this.w=d0(this.w,J.w,Q.w),this}clampScalar(J,Q){return this.x=d0(this.x,J,Q),this.y=d0(this.y,J,Q),this.z=d0(this.z,J,Q),this.w=d0(this.w,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(d0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z+this.w*J.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this.w+=(J.w-this.w)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this.w=J.w+(Q.w-J.w)*$,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z&&J.w===this.w}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this.w=J[Q+3],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J[Q+3]=this.w,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this.w=J.getW(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class x$ extends w9{constructor(J=1,Q=1,$={}){super();$=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},$),this.isRenderTarget=!0,this.width=J,this.height=Q,this.depth=$.depth,this.scissor=new qJ(0,0,J,Q),this.scissorTest=!1,this.viewport=new qJ(0,0,J,Q),this.textures=[];let W=$.count;for(let Z=0;Z<W;Z++)this.textures[Z]=new wJ({width:J,height:Q,depth:$.depth}),this.textures[Z].isRenderTargetTexture=!0,this.textures[Z].renderTarget=this;this._setTextureOptions($),this.depthBuffer=$.depthBuffer,this.stencilBuffer=$.stencilBuffer,this.resolveColorBuffer=$.resolveColorBuffer,this.resolveDepthBuffer=$.resolveDepthBuffer,this.resolveStencilBuffer=$.resolveStencilBuffer,this.storeMultisampledColorBuffer=$.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=$.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=$.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=$.depthTexture,this.samples=$.samples,this.multiview=$.multiview,this.useArrayDepthTexture=$.useArrayDepthTexture}_setTextureOptions(J={}){let Q={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(J.mapping!==void 0)Q.mapping=J.mapping;if(J.wrapS!==void 0)Q.wrapS=J.wrapS;if(J.wrapT!==void 0)Q.wrapT=J.wrapT;if(J.wrapR!==void 0)Q.wrapR=J.wrapR;if(J.magFilter!==void 0)Q.magFilter=J.magFilter;if(J.minFilter!==void 0)Q.minFilter=J.minFilter;if(J.format!==void 0)Q.format=J.format;if(J.type!==void 0)Q.type=J.type;if(J.anisotropy!==void 0)Q.anisotropy=J.anisotropy;if(J.colorSpace!==void 0)Q.colorSpace=J.colorSpace;if(J.flipY!==void 0)Q.flipY=J.flipY;if(J.generateMipmaps!==void 0)Q.generateMipmaps=J.generateMipmaps;if(J.mipmapsAutoUpdate!==void 0)Q.mipmapsAutoUpdate=J.mipmapsAutoUpdate;if(J.internalFormat!==void 0)Q.internalFormat=J.internalFormat;for(let $=0;$<this.textures.length;$++)this.textures[$].setValues(Q)}get texture(){return this.textures[0]}set texture(J){this.textures[0]=J}set depthTexture(J){if(this._depthTexture!==null&&this._depthTexture.renderTarget===this)this._depthTexture.renderTarget=null;if(J!==null&&J.renderTarget===null)J.renderTarget=this;this._depthTexture=J}get depthTexture(){return this._depthTexture}setSize(J,Q,$=1){if(this.width!==J||this.height!==Q||this.depth!==$){this.width=J,this.height=Q,this.depth=$;for(let W=0,Z=this.textures.length;W<Z;W++)if(this.textures[W].image.width=J,this.textures[W].image.height=Q,this.textures[W].image.depth=$,this.textures[W].isData3DTexture!==!0)this.textures[W].isArrayTexture=this.textures[W].image.depth>1;this.dispose()}this.viewport.set(0,0,J,Q),this.scissor.set(0,0,J,Q)}clone(){return new this.constructor().copy(this)}copy(J){this.width=J.width,this.height=J.height,this.depth=J.depth,this.scissor.copy(J.scissor),this.scissorTest=J.scissorTest,this.viewport.copy(J.viewport),this.textures.length=0;for(let Q=0,$=J.textures.length;Q<$;Q++){this.textures[Q]=J.textures[Q].clone(),this.textures[Q].isRenderTargetTexture=!0,this.textures[Q].renderTarget=this;let W=Object.assign({},J.textures[Q].image);this.textures[Q].source=new C7(W)}if(this.depthBuffer=J.depthBuffer,this.stencilBuffer=J.stencilBuffer,this.resolveColorBuffer=J.resolveColorBuffer,this.resolveDepthBuffer=J.resolveDepthBuffer,this.resolveStencilBuffer=J.resolveStencilBuffer,this.storeMultisampledColorBuffer=J.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=J.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=J.storeMultisampledStencilBuffer,J.depthTexture!==null)if(J.depthTexture.renderTarget===J){let Q=J.depthTexture.clone();Q.renderTarget=null,this.depthTexture=Q}else this.depthTexture=J.depthTexture;else this.depthTexture=null;return this.samples=J.samples,this.multiview=J.multiview,this.useArrayDepthTexture=J.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class tJ extends x${constructor(J=1,Q=1,$={}){super(J,Q,$);this.isWebGLRenderTarget=!0}}class S6 extends wJ{constructor(J=null,Q=1,$=1,W=1){super(null);this.isDataArrayTexture=!0,this.image={data:J,width:Q,height:$,depth:W},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}addLayerUpdate(J){this.layerUpdates.add(J)}clearLayerUpdates(){this.layerUpdates.clear()}}class g$ extends wJ{constructor(J=null,Q=1,$=1,W=1){super(null);this.isData3DTexture=!0,this.image={data:J,width:Q,height:$,depth:W},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}}class JJ{static{this.prototype.isMatrix4=!0}constructor(J,Q,$,W,Z,K,H,Y,X,U,E,G,N,q,R,B){if(this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],J!==void 0)this.set(J,Q,$,W,Z,K,H,Y,X,U,E,G,N,q,R,B)}set(J,Q,$,W,Z,K,H,Y,X,U,E,G,N,q,R,B){let D=this.elements;return D[0]=J,D[4]=Q,D[8]=$,D[12]=W,D[1]=Z,D[5]=K,D[9]=H,D[13]=Y,D[2]=X,D[6]=U,D[10]=E,D[14]=G,D[3]=N,D[7]=q,D[11]=R,D[15]=B,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new JJ().fromArray(this.elements)}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],Q[9]=$[9],Q[10]=$[10],Q[11]=$[11],Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],Q[15]=$[15],this}copyPosition(J){let Q=this.elements,$=J.elements;return Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],this}setFromMatrix3(J){let Q=J.elements;return this.set(Q[0],Q[3],Q[6],0,Q[1],Q[4],Q[7],0,Q[2],Q[5],Q[8],0,0,0,0,1),this}extractBasis(J,Q,$){if(this.determinantAffine()===0)return J.set(1,0,0),Q.set(0,1,0),$.set(0,0,1),this;return J.setFromMatrixColumn(this,0),Q.setFromMatrixColumn(this,1),$.setFromMatrixColumn(this,2),this}makeBasis(J,Q,$){return this.set(J.x,Q.x,$.x,0,J.y,Q.y,$.y,0,J.z,Q.z,$.z,0,0,0,0,1),this}extractRotation(J){if(J.determinantAffine()===0)return this.identity();let Q=this.elements,$=J.elements,W=1/V8.setFromMatrixColumn(J,0).length(),Z=1/V8.setFromMatrixColumn(J,1).length(),K=1/V8.setFromMatrixColumn(J,2).length();return Q[0]=$[0]*W,Q[1]=$[1]*W,Q[2]=$[2]*W,Q[3]=0,Q[4]=$[4]*Z,Q[5]=$[5]*Z,Q[6]=$[6]*Z,Q[7]=0,Q[8]=$[8]*K,Q[9]=$[9]*K,Q[10]=$[10]*K,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromEuler(J){let Q=this.elements,$=J.x,W=J.y,Z=J.z,K=Math.cos($),H=Math.sin($),Y=Math.cos(W),X=Math.sin(W),U=Math.cos(Z),E=Math.sin(Z);if(J.order==="XYZ"){let G=K*U,N=K*E,q=H*U,R=H*E;Q[0]=Y*U,Q[4]=-Y*E,Q[8]=X,Q[1]=N+q*X,Q[5]=G-R*X,Q[9]=-H*Y,Q[2]=R-G*X,Q[6]=q+N*X,Q[10]=K*Y}else if(J.order==="YXZ"){let G=Y*U,N=Y*E,q=X*U,R=X*E;Q[0]=G+R*H,Q[4]=q*H-N,Q[8]=K*X,Q[1]=K*E,Q[5]=K*U,Q[9]=-H,Q[2]=N*H-q,Q[6]=R+G*H,Q[10]=K*Y}else if(J.order==="ZXY"){let G=Y*U,N=Y*E,q=X*U,R=X*E;Q[0]=G-R*H,Q[4]=-K*E,Q[8]=q+N*H,Q[1]=N+q*H,Q[5]=K*U,Q[9]=R-G*H,Q[2]=-K*X,Q[6]=H,Q[10]=K*Y}else if(J.order==="ZYX"){let G=K*U,N=K*E,q=H*U,R=H*E;Q[0]=Y*U,Q[4]=q*X-N,Q[8]=G*X+R,Q[1]=Y*E,Q[5]=R*X+G,Q[9]=N*X-q,Q[2]=-X,Q[6]=H*Y,Q[10]=K*Y}else if(J.order==="YZX"){let G=K*Y,N=K*X,q=H*Y,R=H*X;Q[0]=Y*U,Q[4]=R-G*E,Q[8]=q*E+N,Q[1]=E,Q[5]=K*U,Q[9]=-H*U,Q[2]=-X*U,Q[6]=N*E+q,Q[10]=G-R*E}else if(J.order==="XZY"){let G=K*Y,N=K*X,q=H*Y,R=H*X;Q[0]=Y*U,Q[4]=-E,Q[8]=X*U,Q[1]=G*E+R,Q[5]=K*U,Q[9]=N*E-q,Q[2]=q*E-N,Q[6]=H*U,Q[10]=R*E+G}return Q[3]=0,Q[7]=0,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromQuaternion(J){return this.compose(pH,J,mH)}lookAt(J,Q,$){let W=this.elements;if(uJ.subVectors(J,Q),uJ.lengthSq()===0)uJ.z=1;if(uJ.normalize(),x9.crossVectors($,uJ),x9.lengthSq()===0){if(Math.abs($.z)===1)uJ.x+=0.0001;else uJ.z+=0.0001;uJ.normalize(),x9.crossVectors($,uJ)}return x9.normalize(),d7.crossVectors(uJ,x9),W[0]=x9.x,W[4]=d7.x,W[8]=uJ.x,W[1]=x9.y,W[5]=d7.y,W[9]=uJ.y,W[2]=x9.z,W[6]=d7.z,W[10]=uJ.z,this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,W=Q.elements,Z=this.elements,K=$[0],H=$[4],Y=$[8],X=$[12],U=$[1],E=$[5],G=$[9],N=$[13],q=$[2],R=$[6],B=$[10],D=$[14],F=$[3],I=$[7],z=$[11],M=$[15],A=W[0],P=W[4],O=W[8],k=W[12],T=W[1],p=W[5],w=W[9],b=W[13],s=W[2],C=W[6],a=W[10],x=W[14],j=W[3],c=W[7],g=W[11],u=W[15];return Z[0]=K*A+H*T+Y*s+X*j,Z[4]=K*P+H*p+Y*C+X*c,Z[8]=K*O+H*w+Y*a+X*g,Z[12]=K*k+H*b+Y*x+X*u,Z[1]=U*A+E*T+G*s+N*j,Z[5]=U*P+E*p+G*C+N*c,Z[9]=U*O+E*w+G*a+N*g,Z[13]=U*k+E*b+G*x+N*u,Z[2]=q*A+R*T+B*s+D*j,Z[6]=q*P+R*p+B*C+D*c,Z[10]=q*O+R*w+B*a+D*g,Z[14]=q*k+R*b+B*x+D*u,Z[3]=F*A+I*T+z*s+M*j,Z[7]=F*P+I*p+z*C+M*c,Z[11]=F*O+I*w+z*a+M*g,Z[15]=F*k+I*b+z*x+M*u,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[4]*=J,Q[8]*=J,Q[12]*=J,Q[1]*=J,Q[5]*=J,Q[9]*=J,Q[13]*=J,Q[2]*=J,Q[6]*=J,Q[10]*=J,Q[14]*=J,Q[3]*=J,Q[7]*=J,Q[11]*=J,Q[15]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[4],W=J[8],Z=J[12],K=J[1],H=J[5],Y=J[9],X=J[13],U=J[2],E=J[6],G=J[10],N=J[14],q=J[3],R=J[7],B=J[11],D=J[15],F=Y*N-X*G,I=H*N-X*E,z=H*G-Y*E,M=K*N-X*U,A=K*G-Y*U,P=K*E-H*U;return Q*(R*F-B*I+D*z)-$*(q*F-B*M+D*A)+W*(q*I-R*M+D*P)-Z*(q*z-R*A+B*P)}determinantAffine(){let J=this.elements,Q=J[0],$=J[4],W=J[8],Z=J[1],K=J[5],H=J[9],Y=J[2],X=J[6],U=J[10];return Q*(K*U-H*X)-$*(Z*U-H*Y)+W*(Z*X-K*Y)}transpose(){let J=this.elements,Q;return Q=J[1],J[1]=J[4],J[4]=Q,Q=J[2],J[2]=J[8],J[8]=Q,Q=J[6],J[6]=J[9],J[9]=Q,Q=J[3],J[3]=J[12],J[12]=Q,Q=J[7],J[7]=J[13],J[13]=Q,Q=J[11],J[11]=J[14],J[14]=Q,this}setPosition(J,Q,$){let W=this.elements;if(J.isVector3)W[12]=J.x,W[13]=J.y,W[14]=J.z;else W[12]=J,W[13]=Q,W[14]=$;return this}invert(){let J=this.elements,Q=J[0],$=J[1],W=J[2],Z=J[3],K=J[4],H=J[5],Y=J[6],X=J[7],U=J[8],E=J[9],G=J[10],N=J[11],q=J[12],R=J[13],B=J[14],D=J[15],F=Q*H-$*K,I=Q*Y-W*K,z=Q*X-Z*K,M=$*Y-W*H,A=$*X-Z*H,P=W*X-Z*Y,O=U*R-E*q,k=U*B-G*q,T=U*D-N*q,p=E*B-G*R,w=E*D-N*R,b=G*D-N*B,s=F*b-I*w+z*p+M*T-A*k+P*O;if(s===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/s;return J[0]=(H*b-Y*w+X*p)*C,J[1]=(W*w-$*b-Z*p)*C,J[2]=(R*P-B*A+D*M)*C,J[3]=(G*A-E*P-N*M)*C,J[4]=(Y*T-K*b-X*k)*C,J[5]=(Q*b-W*T+Z*k)*C,J[6]=(B*z-q*P-D*I)*C,J[7]=(U*P-G*z+N*I)*C,J[8]=(K*w-H*T+X*O)*C,J[9]=($*T-Q*w-Z*O)*C,J[10]=(q*A-R*z+D*F)*C,J[11]=(E*z-U*A-N*F)*C,J[12]=(H*k-K*p-Y*O)*C,J[13]=(Q*p-$*k+W*O)*C,J[14]=(R*I-q*M-B*F)*C,J[15]=(U*M-E*I+G*F)*C,this}scale(J){let Q=this.elements,$=J.x,W=J.y,Z=J.z;return Q[0]*=$,Q[4]*=W,Q[8]*=Z,Q[1]*=$,Q[5]*=W,Q[9]*=Z,Q[2]*=$,Q[6]*=W,Q[10]*=Z,Q[3]*=$,Q[7]*=W,Q[11]*=Z,this}getMaxScaleOnAxis(){let J=this.elements,Q=J[0]*J[0]+J[1]*J[1]+J[2]*J[2],$=J[4]*J[4]+J[5]*J[5]+J[6]*J[6],W=J[8]*J[8]+J[9]*J[9]+J[10]*J[10];return Math.sqrt(Math.max(Q,$,W))}makeTranslation(J,Q,$){if(J.isVector3)this.set(1,0,0,J.x,0,1,0,J.y,0,0,1,J.z,0,0,0,1);else this.set(1,0,0,J,0,1,0,Q,0,0,1,$,0,0,0,1);return this}makeRotationX(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(1,0,0,0,0,Q,-$,0,0,$,Q,0,0,0,0,1),this}makeRotationY(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,0,$,0,0,1,0,0,-$,0,Q,0,0,0,0,1),this}makeRotationZ(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,0,$,Q,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(J,Q){let $=Math.cos(Q),W=Math.sin(Q),Z=1-$,K=J.x,H=J.y,Y=J.z,X=Z*K,U=Z*H;return this.set(X*K+$,X*H-W*Y,X*Y+W*H,0,X*H+W*Y,U*H+$,U*Y-W*K,0,X*Y-W*H,U*Y+W*K,Z*Y*Y+$,0,0,0,0,1),this}makeScale(J,Q,$){return this.set(J,0,0,0,0,Q,0,0,0,0,$,0,0,0,0,1),this}makeShear(J,Q,$,W,Z,K){return this.set(1,$,Z,0,J,1,K,0,Q,W,1,0,0,0,0,1),this}compose(J,Q,$){let W=this.elements,Z=Q._x,K=Q._y,H=Q._z,Y=Q._w,X=Z+Z,U=K+K,E=H+H,G=Z*X,N=Z*U,q=Z*E,R=K*U,B=K*E,D=H*E,F=Y*X,I=Y*U,z=Y*E,M=$.x,A=$.y,P=$.z;return W[0]=(1-(R+D))*M,W[1]=(N+z)*M,W[2]=(q-I)*M,W[3]=0,W[4]=(N-z)*A,W[5]=(1-(G+D))*A,W[6]=(B+F)*A,W[7]=0,W[8]=(q+I)*P,W[9]=(B-F)*P,W[10]=(1-(G+R))*P,W[11]=0,W[12]=J.x,W[13]=J.y,W[14]=J.z,W[15]=1,this}decompose(J,Q,$){let W=this.elements;J.x=W[12],J.y=W[13],J.z=W[14];let Z=this.determinantAffine();if(Z===0)return $.set(1,1,1),Q.identity(),this;let K=V8.set(W[0],W[1],W[2]).length(),H=V8.set(W[4],W[5],W[6]).length(),Y=V8.set(W[8],W[9],W[10]).length();if(Z<0)K=-K;W9.copy(this);let X=1/K,U=1/H,E=1/Y;return W9.elements[0]*=X,W9.elements[1]*=X,W9.elements[2]*=X,W9.elements[4]*=U,W9.elements[5]*=U,W9.elements[6]*=U,W9.elements[8]*=E,W9.elements[9]*=E,W9.elements[10]*=E,Q.setFromRotationMatrix(W9),$.x=K,$.y=H,$.z=Y,this}makePerspective(J,Q,$,W,Z,K,H=2000,Y=!1){let X=this.elements,U=2*Z/(Q-J),E=2*Z/($-W),G=(Q+J)/(Q-J),N=($+W)/($-W),q,R;if(Y)q=Z/(K-Z),R=K*Z/(K-Z);else if(H===2000)q=-(K+Z)/(K-Z),R=-2*K*Z/(K-Z);else if(H===2001)q=-K/(K-Z),R=-K*Z/(K-Z);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+H);return X[0]=U,X[4]=0,X[8]=G,X[12]=0,X[1]=0,X[5]=E,X[9]=N,X[13]=0,X[2]=0,X[6]=0,X[10]=q,X[14]=R,X[3]=0,X[7]=0,X[11]=-1,X[15]=0,this}makeOrthographic(J,Q,$,W,Z,K,H=2000,Y=!1){let X=this.elements,U=2/(Q-J),E=2/($-W),G=-(Q+J)/(Q-J),N=-($+W)/($-W),q,R;if(Y)q=1/(K-Z),R=K/(K-Z);else if(H===2000)q=-2/(K-Z),R=-(K+Z)/(K-Z);else if(H===2001)q=-1/(K-Z),R=-Z/(K-Z);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+H);return X[0]=U,X[4]=0,X[8]=0,X[12]=G,X[1]=0,X[5]=E,X[9]=0,X[13]=N,X[2]=0,X[6]=0,X[10]=q,X[14]=R,X[3]=0,X[7]=0,X[11]=0,X[15]=1,this}equals(J){let Q=this.elements,$=J.elements;for(let W=0;W<16;W++)if(Q[W]!==$[W])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<16;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J[Q+9]=$[9],J[Q+10]=$[10],J[Q+11]=$[11],J[Q+12]=$[12],J[Q+13]=$[13],J[Q+14]=$[14],J[Q+15]=$[15],J}}var V8=new f,W9=new JJ,pH=new f(0,0,0),mH=new f(1,1,1),x9=new f,d7=new f,uJ=new f,hW=new JJ,xW=new X9;class sJ{constructor(J=0,Q=0,$=0,W=sJ.DEFAULT_ORDER){this.isEuler=!0,this._x=J,this._y=Q,this._z=$,this._order=W}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get order(){return this._order}set order(J){this._order=J,this._onChangeCallback()}set(J,Q,$,W=this._order){return this._x=J,this._y=Q,this._z=$,this._order=W,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(J){return this._x=J._x,this._y=J._y,this._z=J._z,this._order=J._order,this._onChangeCallback(),this}setFromRotationMatrix(J,Q=this._order,$=!0){let W=J.elements,Z=W[0],K=W[4],H=W[8],Y=W[1],X=W[5],U=W[9],E=W[2],G=W[6],N=W[10];switch(Q){case"XYZ":if(this._y=Math.asin(d0(H,-1,1)),Math.abs(H)<0.9999999)this._x=Math.atan2(-U,N),this._z=Math.atan2(-K,Z);else this._x=Math.atan2(G,X),this._z=0;break;case"YXZ":if(this._x=Math.asin(-d0(U,-1,1)),Math.abs(U)<0.9999999)this._y=Math.atan2(H,N),this._z=Math.atan2(Y,X);else this._y=Math.atan2(-E,Z),this._z=0;break;case"ZXY":if(this._x=Math.asin(d0(G,-1,1)),Math.abs(G)<0.9999999)this._y=Math.atan2(-E,N),this._z=Math.atan2(-K,X);else this._y=0,this._z=Math.atan2(Y,Z);break;case"ZYX":if(this._y=Math.asin(-d0(E,-1,1)),Math.abs(E)<0.9999999)this._x=Math.atan2(G,N),this._z=Math.atan2(Y,Z);else this._x=0,this._z=Math.atan2(-K,X);break;case"YZX":if(this._z=Math.asin(d0(Y,-1,1)),Math.abs(Y)<0.9999999)this._x=Math.atan2(-U,X),this._y=Math.atan2(-E,Z);else this._x=0,this._y=Math.atan2(H,N);break;case"XZY":if(this._z=Math.asin(-d0(K,-1,1)),Math.abs(K)<0.9999999)this._x=Math.atan2(G,X),this._y=Math.atan2(H,Z);else this._x=Math.atan2(-U,N),this._y=0;break;default:y0("Euler: .setFromRotationMatrix() encountered an unknown order: "+Q)}if(this._order=Q,$===!0)this._onChangeCallback();return this}setFromQuaternion(J,Q,$){return hW.makeRotationFromQuaternion(J),this.setFromRotationMatrix(hW,Q,$)}setFromVector3(J,Q=this._order){return this.set(J.x,J.y,J.z,Q)}reorder(J){return xW.setFromEuler(this),this.setFromQuaternion(xW,J)}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._order===this._order}fromArray(J){if(this._x=J[0],this._y=J[1],this._z=J[2],J[3]!==void 0)this._order=J[3];return this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._order,J}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}sJ.DEFAULT_ORDER="XYZ";class j6{constructor(){this.mask=1}set(J){this.mask=(1<<J|0)>>>0}enable(J){this.mask|=1<<J|0}enableAll(){this.mask=-1}toggle(J){this.mask^=1<<J|0}disable(J){this.mask&=~(1<<J|0)}disableAll(){this.mask=0}test(J){return(this.mask&J.mask)!==0}isEnabled(J){return(this.mask&(1<<J|0))!==0}}var lH=0,gW=new f,k8=new X9,B9=new JJ,u7=new f,W7=new f,dH=new f,uH=new X9,pW=new f(1,0,0),mW=new f(0,1,0),lW=new f(0,0,1),dW={type:"added"},cH={type:"removed"},B8={type:"childadded",child:null},FQ={type:"childremoved",child:null};class DJ extends w9{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:lH++}),this.uuid=s9(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=DJ.DEFAULT_UP.clone();let J=new f,Q=new sJ,$=new X9,W=new f(1,1,1);function Z(){$.setFromEuler(Q,!1)}function K(){Q.setFromQuaternion($,void 0,!1)}Q._onChange(Z),$._onChange(K),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:J},rotation:{configurable:!0,enumerable:!0,value:Q},quaternion:{configurable:!0,enumerable:!0,value:$},scale:{configurable:!0,enumerable:!0,value:W},modelViewMatrix:{value:new JJ},normalMatrix:{value:new h0}}),this.matrix=new JJ,this.matrixWorld=new JJ,this.matrixAutoUpdate=DJ.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=DJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new j6,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrix.premultiply(J),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null)this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(J){return this.quaternion.premultiply(J),this}setRotationFromAxisAngle(J,Q){this.quaternion.setFromAxisAngle(J,Q)}setRotationFromEuler(J){this.quaternion.setFromEuler(J,!0)}setRotationFromMatrix(J){this.quaternion.setFromRotationMatrix(J)}setRotationFromQuaternion(J){this.quaternion.copy(J)}rotateOnAxis(J,Q){return k8.setFromAxisAngle(J,Q),this.quaternion.multiply(k8),this}rotateOnWorldAxis(J,Q){return k8.setFromAxisAngle(J,Q),this.quaternion.premultiply(k8),this}rotateX(J){return this.rotateOnAxis(pW,J)}rotateY(J){return this.rotateOnAxis(mW,J)}rotateZ(J){return this.rotateOnAxis(lW,J)}translateOnAxis(J,Q){return gW.copy(J).applyQuaternion(this.quaternion),this.position.add(gW.multiplyScalar(Q)),this}translateX(J){return this.translateOnAxis(pW,J)}translateY(J){return this.translateOnAxis(mW,J)}translateZ(J){return this.translateOnAxis(lW,J)}localToWorld(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(this.matrixWorld)}worldToLocal(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(B9.copy(this.matrixWorld).invert())}lookAt(J,Q,$){if(J.isVector3)u7.copy(J);else u7.set(J,Q,$);let W=this.parent;if(this.updateWorldMatrix(!0,!1),W7.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)B9.lookAt(W7,u7,this.up);else B9.lookAt(u7,W7,this.up);if(this.quaternion.setFromRotationMatrix(B9),W)B9.extractRotation(W.matrixWorld),k8.setFromRotationMatrix(B9),this.quaternion.premultiply(k8.invert())}add(J){if(arguments.length>1){for(let Q=0;Q<arguments.length;Q++)this.add(arguments[Q]);return this}if(J===this)return f0("Object3D.add: object can't be added as a child of itself.",J),this;if(J&&J.isObject3D)J.removeFromParent(),J.parent=this,this.children.push(J),J.dispatchEvent(dW),B8.child=J,this.dispatchEvent(B8),B8.child=null;else f0("Object3D.add: object not an instance of THREE.Object3D.",J);return this}remove(J){if(arguments.length>1){for(let $=0;$<arguments.length;$++)this.remove(arguments[$]);return this}let Q=this.children.indexOf(J);if(Q!==-1)J.parent=null,this.children.splice(Q,1),J.dispatchEvent(cH),FQ.child=J,this.dispatchEvent(FQ),FQ.child=null;return this}removeFromParent(){let J=this.parent;if(J!==null)J.remove(this);return this}clear(){return this.remove(...this.children)}attach(J){if(this.updateWorldMatrix(!0,!1),B9.copy(this.matrixWorld).invert(),J.parent!==null)J.parent.updateWorldMatrix(!0,!1),B9.multiply(J.parent.matrixWorld);return J.applyMatrix4(B9),J.removeFromParent(),J.parent=this,this.children.push(J),J.updateWorldMatrix(!1,!0),J.dispatchEvent(dW),B8.child=J,this.dispatchEvent(B8),B8.child=null,this}getObjectById(J){return this.getObjectByProperty("id",J)}getObjectByName(J){return this.getObjectByProperty("name",J)}getObjectByProperty(J,Q){if(this[J]===Q)return this;for(let $=0,W=this.children.length;$<W;$++){let K=this.children[$].getObjectByProperty(J,Q);if(K!==void 0)return K}return}getObjectsByProperty(J,Q,$=[]){if(this[J]===Q)$.push(this);let W=this.children;for(let Z=0,K=W.length;Z<K;Z++)W[Z].getObjectsByProperty(J,Q,$);return $}getWorldPosition(J){return this.updateWorldMatrix(!0,!1),J.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(W7,J,dH),J}getWorldScale(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(W7,uH,J),J}getWorldDirection(J){this.updateWorldMatrix(!0,!1);let Q=this.matrixWorld.elements;return J.set(Q[8],Q[9],Q[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(J){J(this);let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].traverse(J)}traverseVisible(J){if(this.visible===!1)return;J(this);let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].traverseVisible(J)}traverseAncestors(J){let Q=this.parent;if(Q!==null)J(Q),Q.traverseAncestors(J)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let J=this.pivot;if(J!==null){let{x:Q,y:$,z:W}=J,Z=this.matrix.elements;Z[12]+=Q-Z[0]*Q-Z[4]*$-Z[8]*W,Z[13]+=$-Z[1]*Q-Z[5]*$-Z[9]*W,Z[14]+=W-Z[2]*Q-Z[6]*$-Z[10]*W}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||J){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,J=!0}let Q=this.children;for(let $=0,W=Q.length;$<W;$++)Q[$].updateMatrixWorld(J)}updateWorldMatrix(J,Q,$=!1){let W=this.parent;if(J===!0&&W!==null)W.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||$){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,$=!0}if(Q===!0){let Z=this.children;for(let K=0,H=Z.length;K<H;K++)Z[K].updateWorldMatrix(!1,!0,$)}}toJSON(J){let Q=J===void 0||typeof J==="string",$={};if(Q)J={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},$.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let W={};if(W.uuid=this.uuid,W.type=this.type,W.name=this.name,W.castShadow=this.castShadow,W.receiveShadow=this.receiveShadow,W.visible=this.visible,W.frustumCulled=this.frustumCulled,W.renderOrder=this.renderOrder,W.static=this.static,W.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0)W.userData=this.userData;if(W.layers=this.layers.mask,W.matrix=this.matrix.toArray(),W.up=this.up.toArray(),this.pivot!==null)W.pivot=this.pivot.toArray();if(this.morphTargetDictionary!==void 0)W.morphTargetDictionary=Object.assign({},this.morphTargetDictionary);if(this.morphTargetInfluences!==void 0)W.morphTargetInfluences=this.morphTargetInfluences.slice();if(this.isInstancedMesh){if(W.type="InstancedMesh",W.count=this.count,W.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)W.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(W.type="BatchedMesh",W.perObjectFrustumCulled=this.perObjectFrustumCulled,W.sortObjects=this.sortObjects,W.drawRanges=this._drawRanges,W.reservedRanges=this._reservedRanges,W.geometryInfo=this._geometryInfo.map((H)=>({...H,boundingBox:H.boundingBox?H.boundingBox.toJSON():void 0,boundingSphere:H.boundingSphere?H.boundingSphere.toJSON():void 0})),W.instanceInfo=this._instanceInfo.map((H)=>({...H})),W.availableInstanceIds=this._availableInstanceIds.slice(),W.availableGeometryIds=this._availableGeometryIds.slice(),W.nextIndexStart=this._nextIndexStart,W.nextVertexStart=this._nextVertexStart,W.geometryCount=this._geometryCount,W.maxInstanceCount=this._maxInstanceCount,W.maxVertexCount=this._maxVertexCount,W.maxIndexCount=this._maxIndexCount,W.geometryInitialized=this._geometryInitialized,W.matricesTexture=this._matricesTexture.toJSON(J),W.indirectTexture=this._indirectTexture.toJSON(J),this._colorsTexture!==null)W.colorsTexture=this._colorsTexture.toJSON(J);if(this.boundingSphere!==null)W.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)W.boundingBox=this.boundingBox.toJSON()}function Z(H,Y){if(H[Y.uuid]===void 0)H[Y.uuid]=Y.toJSON(J);return Y.uuid}if(this.isScene){if(this.background){if(this.background.isColor)W.background=this.background.toJSON();else if(this.background.isTexture)W.background=this.background.toJSON(J).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)W.environment=this.environment.toJSON(J).uuid}else if(this.isMesh||this.isLine||this.isPoints){W.geometry=Z(J.geometries,this.geometry);let H=this.geometry.parameters;if(H!==void 0&&H.shapes!==void 0){let Y=H.shapes;if(Array.isArray(Y))for(let X=0,U=Y.length;X<U;X++){let E=Y[X];Z(J.shapes,E)}else Z(J.shapes,Y)}}if(this.isSkinnedMesh){if(W.bindMode=this.bindMode,W.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)Z(J.skeletons,this.skeleton),W.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let H=[];for(let Y=0,X=this.material.length;Y<X;Y++)H.push(Z(J.materials,this.material[Y]));W.material=H}else W.material=Z(J.materials,this.material);if(this.children.length>0){W.children=[];for(let H=0;H<this.children.length;H++)W.children.push(this.children[H].toJSON(J).object)}if(this.animations.length>0){W.animations=[];for(let H=0;H<this.animations.length;H++){let Y=this.animations[H];W.animations.push(Z(J.animations,Y))}}if(Q){let H=K(J.geometries),Y=K(J.materials),X=K(J.textures),U=K(J.images),E=K(J.shapes),G=K(J.skeletons),N=K(J.animations),q=K(J.nodes);if(H.length>0)$.geometries=H;if(Y.length>0)$.materials=Y;if(X.length>0)$.textures=X;if(U.length>0)$.images=U;if(E.length>0)$.shapes=E;if(G.length>0)$.skeletons=G;if(N.length>0)$.animations=N;if(q.length>0)$.nodes=q}return $.object=W,$;function K(H){let Y=[];for(let X in H){let U=H[X];delete U.metadata,Y.push(U)}return Y}}clone(J){return new this.constructor().copy(this,J)}copy(J,Q=!0){if(this.name=J.name,this.up.copy(J.up),this.position.copy(J.position),this.rotation.order=J.rotation.order,this.quaternion.copy(J.quaternion),this.scale.copy(J.scale),this.pivot=J.pivot!==null?J.pivot.clone():null,this.matrix.copy(J.matrix),this.matrixWorld.copy(J.matrixWorld),this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrixWorldAutoUpdate=J.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=J.matrixWorldNeedsUpdate,this.layers.mask=J.layers.mask,this.visible=J.visible,this.castShadow=J.castShadow,this.receiveShadow=J.receiveShadow,this.frustumCulled=J.frustumCulled,this.renderOrder=J.renderOrder,this.static=J.static,this.animations=J.animations.slice(),this.userData=JSON.parse(JSON.stringify(J.userData)),Q===!0)for(let $=0;$<J.children.length;$++){let W=J.children[$];this.add(W.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}DJ.DEFAULT_UP=new f(0,1,0);DJ.DEFAULT_MATRIX_AUTO_UPDATE=!0;DJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class _J extends DJ{constructor(){super();this.isGroup=!0,this.type="Group"}}var nH={type:"move"};class T7{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new _J,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new _J,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new f,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new f;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new _J,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new f,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new f,this._grip.eventsEnabled=!1;return this._grip}dispatchEvent(J){if(this._targetRay!==null)this._targetRay.dispatchEvent(J);if(this._grip!==null)this._grip.dispatchEvent(J);if(this._hand!==null)this._hand.dispatchEvent(J);return this}connect(J){if(J&&J.hand){let Q=this._hand;if(Q)for(let $ of J.hand.values())this._getHandJoint(Q,$)}return this.dispatchEvent({type:"connected",data:J}),this}disconnect(J){if(this.dispatchEvent({type:"disconnected",data:J}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(J,Q,$){let W=null,Z=null,K=null,H=this._targetRay,Y=this._grip,X=this._hand;if(J&&Q.session.visibilityState!=="visible-blurred"){if(X&&J.hand){K=!0;for(let R of J.hand.values()){let B=Q.getJointPose(R,$),D=this._getHandJoint(X,R);if(B!==null)D.matrix.fromArray(B.transform.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale),D.matrixWorldNeedsUpdate=!0,D.jointRadius=B.radius;D.visible=B!==null}let U=X.joints["index-finger-tip"],E=X.joints["thumb-tip"],G=U.position.distanceTo(E.position),N=0.02,q=0.005;if(X.inputState.pinching&&G>N+q)X.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:J.handedness,target:this});else if(!X.inputState.pinching&&G<=N-q)X.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:J.handedness,target:this})}else if(Y!==null&&J.gripSpace){if(Z=Q.getPose(J.gripSpace,$),Z!==null){if(Y.matrix.fromArray(Z.transform.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldNeedsUpdate=!0,Z.linearVelocity)Y.hasLinearVelocity=!0,Y.linearVelocity.copy(Z.linearVelocity);else Y.hasLinearVelocity=!1;if(Z.angularVelocity)Y.hasAngularVelocity=!0,Y.angularVelocity.copy(Z.angularVelocity);else Y.hasAngularVelocity=!1;if(Y.eventsEnabled)Y.dispatchEvent({type:"gripUpdated",data:J,target:this})}}if(H!==null){if(W=Q.getPose(J.targetRaySpace,$),W===null&&Z!==null)W=Z;if(W!==null){if(H.matrix.fromArray(W.transform.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale),H.matrixWorldNeedsUpdate=!0,W.linearVelocity)H.hasLinearVelocity=!0,H.linearVelocity.copy(W.linearVelocity);else H.hasLinearVelocity=!1;if(W.angularVelocity)H.hasAngularVelocity=!0,H.angularVelocity.copy(W.angularVelocity);else H.hasAngularVelocity=!1;this.dispatchEvent(nH)}}}if(H!==null)H.visible=W!==null;if(Y!==null)Y.visible=Z!==null;if(X!==null)X.visible=K!==null;return this}_getHandJoint(J,Q){if(J.joints[Q.jointName]===void 0){let $=new _J;$.matrixAutoUpdate=!1,$.visible=!1,J.joints[Q.jointName]=$,J.add($)}return J.joints[Q.jointName]}}var DK={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},g9={h:0,s:0,l:0},c7={h:0,s:0,l:0};function DQ(J,Q,$){if($<0)$+=1;if($>1)$-=1;if($<0.16666666666666666)return J+(Q-J)*6*$;if($<0.5)return Q;if($<0.6666666666666666)return J+(Q-J)*6*(0.6666666666666666-$);return J}class j0{constructor(J,Q,$){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(J,Q,$)}set(J,Q,$){if(Q===void 0&&$===void 0){let W=J;if(W&&W.isColor)this.copy(W);else if(typeof W==="number")this.setHex(W);else if(typeof W==="string")this.setStyle(W)}else this.setRGB(J,Q,$);return this}setScalar(J){return this.r=J,this.g=J,this.b=J,this}setHex(J,Q="srgb"){return J=Math.floor(J),this.r=(J>>16&255)/255,this.g=(J>>8&255)/255,this.b=(J&255)/255,i0.colorSpaceToWorking(this,Q),this}setRGB(J,Q,$,W=i0.workingColorSpace){return this.r=J,this.g=Q,this.b=$,i0.colorSpaceToWorking(this,W),this}setHSL(J,Q,$,W=i0.workingColorSpace){if(J=bH(J,1),Q=d0(Q,0,1),$=d0($,0,1),Q===0)this.r=this.g=this.b=$;else{let Z=$<=0.5?$*(1+Q):$+Q-$*Q,K=2*$-Z;this.r=DQ(K,Z,J+0.3333333333333333),this.g=DQ(K,Z,J),this.b=DQ(K,Z,J-0.3333333333333333)}return i0.colorSpaceToWorking(this,W),this}setStyle(J,Q="srgb"){function $(Z){if(Z===void 0)return;if(parseFloat(Z)<1)y0("Color: Alpha component of "+J+" will be ignored.")}let W;if(W=/^(\w+)\(([^\)]*)\)/.exec(J)){let Z,K=W[1],H=W[2];switch(K){case"rgb":case"rgba":if(Z=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setRGB(Math.min(255,parseInt(Z[1],10))/255,Math.min(255,parseInt(Z[2],10))/255,Math.min(255,parseInt(Z[3],10))/255,Q);if(Z=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setRGB(Math.min(100,parseFloat(Z[1]))/100,Math.min(100,parseFloat(Z[2]))/100,Math.min(100,parseFloat(Z[3]))/100,Q);break;case"hsl":case"hsla":if(Z=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(H))return $(Z[4]),this.setHSL(parseFloat(Z[1])/360,parseFloat(Z[2])/100,parseFloat(Z[3])/100,Q);break;default:y0("Color: Unknown color model "+J)}}else if(W=/^\#([A-Fa-f\d]+)$/.exec(J)){let Z=W[1],K=Z.length;if(K===3)return this.setRGB(parseInt(Z.charAt(0),16)/15,parseInt(Z.charAt(1),16)/15,parseInt(Z.charAt(2),16)/15,Q);else if(K===6)return this.setHex(parseInt(Z,16),Q);else y0("Color: Invalid hex color "+J)}else if(J&&J.length>0)return this.setColorName(J,Q);return this}setColorName(J,Q="srgb"){let $=DK[J.toLowerCase()];if($!==void 0)this.setHex($,Q);else y0("Color: Unknown color "+J);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(J){return this.r=J.r,this.g=J.g,this.b=J.b,this}copySRGBToLinear(J){return this.r=P9(J.r),this.g=P9(J.g),this.b=P9(J.b),this}copyLinearToSRGB(J){return this.r=h8(J.r),this.g=h8(J.g),this.b=h8(J.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(J="srgb"){return i0.workingToColorSpace(bJ.copy(this),J),Math.round(d0(bJ.r*255,0,255))*65536+Math.round(d0(bJ.g*255,0,255))*256+Math.round(d0(bJ.b*255,0,255))}getHexString(J="srgb"){return("000000"+this.getHex(J).toString(16)).slice(-6)}getHSL(J,Q=i0.workingColorSpace){i0.workingToColorSpace(bJ.copy(this),Q);let{r:$,g:W,b:Z}=bJ,K=Math.max($,W,Z),H=Math.min($,W,Z),Y,X,U=(H+K)/2;if(H===K)Y=0,X=0;else{let E=K-H;switch(X=U<=0.5?E/(K+H):E/(2-K-H),K){case $:Y=(W-Z)/E+(W<Z?6:0);break;case W:Y=(Z-$)/E+2;break;case Z:Y=($-W)/E+4;break}Y/=6}return J.h=Y,J.s=X,J.l=U,J}getRGB(J,Q=i0.workingColorSpace){return i0.workingToColorSpace(bJ.copy(this),Q),J.r=bJ.r,J.g=bJ.g,J.b=bJ.b,J}getStyle(J="srgb"){i0.workingToColorSpace(bJ.copy(this),J);let{r:Q,g:$,b:W}=bJ;if(J!=="srgb")return`color(${J} ${Q.toFixed(3)} ${$.toFixed(3)} ${W.toFixed(3)})`;return`rgb(${Math.round(Q*255)},${Math.round($*255)},${Math.round(W*255)})`}offsetHSL(J,Q,$){return this.getHSL(g9),this.setHSL(g9.h+J,g9.s+Q,g9.l+$)}add(J){return this.r+=J.r,this.g+=J.g,this.b+=J.b,this}addColors(J,Q){return this.r=J.r+Q.r,this.g=J.g+Q.g,this.b=J.b+Q.b,this}addScalar(J){return this.r+=J,this.g+=J,this.b+=J,this}sub(J){return this.r=Math.max(0,this.r-J.r),this.g=Math.max(0,this.g-J.g),this.b=Math.max(0,this.b-J.b),this}multiply(J){return this.r*=J.r,this.g*=J.g,this.b*=J.b,this}multiplyScalar(J){return this.r*=J,this.g*=J,this.b*=J,this}lerp(J,Q){return this.r+=(J.r-this.r)*Q,this.g+=(J.g-this.g)*Q,this.b+=(J.b-this.b)*Q,this}lerpColors(J,Q,$){return this.r=J.r+(Q.r-J.r)*$,this.g=J.g+(Q.g-J.g)*$,this.b=J.b+(Q.b-J.b)*$,this}lerpHSL(J,Q){this.getHSL(g9),J.getHSL(c7);let $=UQ(g9.h,c7.h,Q),W=UQ(g9.s,c7.s,Q),Z=UQ(g9.l,c7.l,Q);return this.setHSL($,W,Z),this}setFromVector3(J){return this.r=J.x,this.g=J.y,this.b=J.z,this}applyMatrix3(J){let Q=this.r,$=this.g,W=this.b,Z=J.elements;return this.r=Z[0]*Q+Z[3]*$+Z[6]*W,this.g=Z[1]*Q+Z[4]*$+Z[7]*W,this.b=Z[2]*Q+Z[5]*$+Z[8]*W,this}equals(J){return J.r===this.r&&J.g===this.g&&J.b===this.b}fromArray(J,Q=0){return this.r=J[Q],this.g=J[Q+1],this.b=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.r,J[Q+1]=this.g,J[Q+2]=this.b,J}fromBufferAttribute(J,Q){return this.r=J.getX(Q),this.g=J.getY(Q),this.b=J.getZ(Q),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var bJ=new j0;j0.NAMES=DK;class n8 extends DJ{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new sJ,this.environmentIntensity=1,this.environmentRotation=new sJ,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(J,Q){return super.copy(J,Q),this.background=J.background!==null?J.background.clone():null,this.environment=J.environment!==null?J.environment.clone():null,this.fog=J.fog!==null?J.fog.clone():null,this.backgroundBlurriness=J.backgroundBlurriness,this.backgroundIntensity=J.backgroundIntensity,this.backgroundRotation.copy(J.backgroundRotation),this.environmentIntensity=J.environmentIntensity,this.environmentRotation.copy(J.environmentRotation),this.overrideMaterial=J.overrideMaterial!==null?J.overrideMaterial.clone():null,this.matrixAutoUpdate=J.matrixAutoUpdate,this}toJSON(J){let Q=super.toJSON(J);if(this.fog!==null)Q.object.fog=this.fog.toJSON();return Q.object.backgroundBlurriness=this.backgroundBlurriness,Q.object.backgroundIntensity=this.backgroundIntensity,Q.object.backgroundRotation=this.backgroundRotation.toArray(),Q.object.environmentIntensity=this.environmentIntensity,Q.object.environmentRotation=this.environmentRotation.toArray(),Q}}var Z9=new f,z9=new f,OQ=new f,I9=new f,z8=new f,I8=new f,uW=new f,RQ=new f,MQ=new f,LQ=new f,VQ=new qJ,kQ=new qJ,BQ=new qJ;class nJ{constructor(J=new f,Q=new f,$=new f){this.a=J,this.b=Q,this.c=$}static getNormal(J,Q,$,W){W.subVectors($,Q),Z9.subVectors(J,Q),W.cross(Z9);let Z=W.lengthSq();if(Z>0)return W.multiplyScalar(1/Math.sqrt(Z));return W.set(0,0,0)}static getBarycoord(J,Q,$,W,Z){Z9.subVectors(W,Q),z9.subVectors($,Q),OQ.subVectors(J,Q);let K=Z9.dot(Z9),H=Z9.dot(z9),Y=Z9.dot(OQ),X=z9.dot(z9),U=z9.dot(OQ),E=K*X-H*H;if(E===0)return Z.set(0,0,0),null;let G=1/E,N=(X*Y-H*U)*G,q=(K*U-H*Y)*G;return Z.set(1-N-q,q,N)}static containsPoint(J,Q,$,W){if(this.getBarycoord(J,Q,$,W,I9)===null)return!1;return I9.x>=0&&I9.y>=0&&I9.x+I9.y<=1}static getInterpolation(J,Q,$,W,Z,K,H,Y){if(this.getBarycoord(J,Q,$,W,I9)===null){if(Y.x=0,Y.y=0,"z"in Y)Y.z=0;if("w"in Y)Y.w=0;return null}return Y.setScalar(0),Y.addScaledVector(Z,I9.x),Y.addScaledVector(K,I9.y),Y.addScaledVector(H,I9.z),Y}static getInterpolatedAttribute(J,Q,$,W,Z,K){return VQ.setScalar(0),kQ.setScalar(0),BQ.setScalar(0),VQ.fromBufferAttribute(J,Q),kQ.fromBufferAttribute(J,$),BQ.fromBufferAttribute(J,W),K.setScalar(0),K.addScaledVector(VQ,Z.x),K.addScaledVector(kQ,Z.y),K.addScaledVector(BQ,Z.z),K}static isFrontFacing(J,Q,$,W){return Z9.subVectors($,Q),z9.subVectors(J,Q),Z9.cross(z9).dot(W)<0}set(J,Q,$){return this.a.copy(J),this.b.copy(Q),this.c.copy($),this}setFromPointsAndIndices(J,Q,$,W){return this.a.copy(J[Q]),this.b.copy(J[$]),this.c.copy(J[W]),this}setFromAttributeAndIndices(J,Q,$,W){return this.a.fromBufferAttribute(J,Q),this.b.fromBufferAttribute(J,$),this.c.fromBufferAttribute(J,W),this}clone(){return new this.constructor().copy(this)}copy(J){return this.a.copy(J.a),this.b.copy(J.b),this.c.copy(J.c),this}getArea(){return Z9.subVectors(this.c,this.b),z9.subVectors(this.a,this.b),Z9.cross(z9).length()*0.5}getMidpoint(J){return J.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(J){return nJ.getNormal(this.a,this.b,this.c,J)}getPlane(J){return J.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(J,Q){return nJ.getBarycoord(J,this.a,this.b,this.c,Q)}getInterpolation(J,Q,$,W,Z){return nJ.getInterpolation(J,this.a,this.b,this.c,Q,$,W,Z)}containsPoint(J){return nJ.containsPoint(J,this.a,this.b,this.c)}isFrontFacing(J){return nJ.isFrontFacing(this.a,this.b,this.c,J)}intersectsBox(J){return J.intersectsTriangle(this)}closestPointToPoint(J,Q){let $=this.a,W=this.b,Z=this.c,K,H;z8.subVectors(W,$),I8.subVectors(Z,$),RQ.subVectors(J,$);let Y=z8.dot(RQ),X=I8.dot(RQ);if(Y<=0&&X<=0)return Q.copy($);MQ.subVectors(J,W);let U=z8.dot(MQ),E=I8.dot(MQ);if(U>=0&&E<=U)return Q.copy(W);let G=Y*E-U*X;if(G<=0&&Y>=0&&U<=0&&Y-U>0)return K=Y/(Y-U),Q.copy($).addScaledVector(z8,K);LQ.subVectors(J,Z);let N=z8.dot(LQ),q=I8.dot(LQ);if(q>=0&&N<=q)return Q.copy(Z);let R=N*X-Y*q;if(R<=0&&X>=0&&q<=0)return H=X/(X-q),Q.copy($).addScaledVector(I8,H);let B=U*q-N*E;if(B<=0&&E-U>=0&&N-q>=0)return uW.subVectors(Z,W),H=(E-U)/(E-U+(N-q)),Q.copy(W).addScaledVector(uW,H);let D=1/(B+R+G);return K=R*D,H=G*D,Q.copy($).addScaledVector(z8,K).addScaledVector(I8,H)}equals(J){return J.a.equals(this.a)&&J.b.equals(this.b)&&J.c.equals(this.c)}}class S9{constructor(J=new f(1/0,1/0,1/0),Q=new f(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=J,this.max=Q}set(J,Q){return this.min.copy(J),this.max.copy(Q),this}setFromArray(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q+=3)this.expandByPoint(K9.fromArray(J,Q));return this}setFromBufferAttribute(J){this.makeEmpty();for(let Q=0,$=J.count;Q<$;Q++)this.expandByPoint(K9.fromBufferAttribute(J,Q));return this}setFromPoints(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q++)this.expandByPoint(J[Q]);return this}setFromCenterAndSize(J,Q){let $=K9.copy(Q).multiplyScalar(0.5);return this.min.copy(J).sub($),this.max.copy(J).add($),this}setFromObject(J,Q=!1){return this.makeEmpty(),this.expandByObject(J,Q)}clone(){return new this.constructor().copy(this)}copy(J){return this.min.copy(J.min),this.max.copy(J.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(J){return this.isEmpty()?J.set(0,0,0):J.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(J){return this.isEmpty()?J.set(0,0,0):J.subVectors(this.max,this.min)}expandByPoint(J){return this.min.min(J),this.max.max(J),this}expandByVector(J){return this.min.sub(J),this.max.add(J),this}expandByScalar(J){return this.min.addScalar(-J),this.max.addScalar(J),this}expandByObject(J,Q=!1){J.updateWorldMatrix(!1,!1);let $=J.geometry;if($!==void 0){let Z=$.getAttribute("position");if(Q===!0&&Z!==void 0&&J.isInstancedMesh!==!0&&J.isBatchedMesh!==!0)for(let K=0,H=Z.count;K<H;K++){if(J.isMesh===!0)J.getVertexPosition(K,K9);else K9.fromBufferAttribute(Z,K);K9.applyMatrix4(J.matrixWorld),this.expandByPoint(K9)}else{if(J.boundingBox!==void 0){if(J.boundingBox===null)J.computeBoundingBox();n7.copy(J.boundingBox)}else{if($.boundingBox===null)$.computeBoundingBox();n7.copy($.boundingBox)}n7.applyMatrix4(J.matrixWorld),this.union(n7)}}let W=J.children;for(let Z=0,K=W.length;Z<K;Z++)this.expandByObject(W[Z],Q);return this}containsPoint(J){return J.x>=this.min.x&&J.x<=this.max.x&&J.y>=this.min.y&&J.y<=this.max.y&&J.z>=this.min.z&&J.z<=this.max.z}containsBox(J){return this.min.x<=J.min.x&&J.max.x<=this.max.x&&this.min.y<=J.min.y&&J.max.y<=this.max.y&&this.min.z<=J.min.z&&J.max.z<=this.max.z}getParameter(J,Q){return Q.set((J.x-this.min.x)/(this.max.x-this.min.x),(J.y-this.min.y)/(this.max.y-this.min.y),(J.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(J){return J.max.x>=this.min.x&&J.min.x<=this.max.x&&J.max.y>=this.min.y&&J.min.y<=this.max.y&&J.max.z>=this.min.z&&J.min.z<=this.max.z}intersectsSphere(J){return this.clampPoint(J.center,K9),K9.distanceToSquared(J.center)<=J.radius*J.radius}intersectsPlane(J){let Q,$;if(J.normal.x>0)Q=J.normal.x*this.min.x,$=J.normal.x*this.max.x;else Q=J.normal.x*this.max.x,$=J.normal.x*this.min.x;if(J.normal.y>0)Q+=J.normal.y*this.min.y,$+=J.normal.y*this.max.y;else Q+=J.normal.y*this.max.y,$+=J.normal.y*this.min.y;if(J.normal.z>0)Q+=J.normal.z*this.min.z,$+=J.normal.z*this.max.z;else Q+=J.normal.z*this.max.z,$+=J.normal.z*this.min.z;return Q<=-J.constant&&$>=-J.constant}intersectsTriangle(J){if(this.isEmpty())return!1;this.getCenter(Z7),s7.subVectors(this.max,Z7),A8.subVectors(J.a,Z7),_8.subVectors(J.b,Z7),P8.subVectors(J.c,Z7),p9.subVectors(_8,A8),m9.subVectors(P8,_8),Q8.subVectors(A8,P8);let Q=[0,-p9.z,p9.y,0,-m9.z,m9.y,0,-Q8.z,Q8.y,p9.z,0,-p9.x,m9.z,0,-m9.x,Q8.z,0,-Q8.x,-p9.y,p9.x,0,-m9.y,m9.x,0,-Q8.y,Q8.x,0];if(!zQ(Q,A8,_8,P8,s7))return!1;if(Q=[1,0,0,0,1,0,0,0,1],!zQ(Q,A8,_8,P8,s7))return!1;return i7.crossVectors(p9,m9),Q=[i7.x,i7.y,i7.z],zQ(Q,A8,_8,P8,s7)}clampPoint(J,Q){return Q.copy(J).clamp(this.min,this.max)}distanceToPoint(J){return this.clampPoint(J,K9).distanceTo(J)}getBoundingSphere(J){if(this.isEmpty())J.makeEmpty();else this.getCenter(J.center),J.radius=this.getSize(K9).length()*0.5;return J}intersect(J){if(this.min.max(J.min),this.max.min(J.max),this.isEmpty())this.makeEmpty();return this}union(J){return this.min.min(J.min),this.max.max(J.max),this}applyMatrix4(J){if(this.isEmpty())return this;return A9[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(J),A9[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(J),A9[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(J),A9[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(J),A9[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(J),A9[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(J),A9[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(J),A9[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(J),this.setFromPoints(A9),this}translate(J){return this.min.add(J),this.max.add(J),this}equals(J){return J.min.equals(this.min)&&J.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(J){return this.min.fromArray(J.min),this.max.fromArray(J.max),this}}var A9=[new f,new f,new f,new f,new f,new f,new f,new f],K9=new f,n7=new S9,A8=new f,_8=new f,P8=new f,p9=new f,m9=new f,Q8=new f,Z7=new f,s7=new f,i7=new f,$8=new f;function zQ(J,Q,$,W,Z){for(let K=0,H=J.length-3;K<=H;K+=3){$8.fromArray(J,K);let Y=Z.x*Math.abs($8.x)+Z.y*Math.abs($8.y)+Z.z*Math.abs($8.z),X=Q.dot($8),U=$.dot($8),E=W.dot($8);if(Math.max(-Math.max(X,U,E),Math.min(X,U,E))>Y)return!1}return!0}var RJ=new f,o7=new G0,sH=0;class H9 extends w9{constructor(J,Q,$=!1){super();if(Array.isArray(J))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:sH++}),this.name="",this.array=J,this.itemSize=Q,this.count=J!==void 0?J.length/Q:0,this.normalized=$,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=J!==void 0?w6(J):void 0}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.name=J.name,this.array=new J.array.constructor(J.array),this.itemSize=J.itemSize,this.count=J.count,this.normalized=J.normalized,this.usage=J.usage,this.gpuType=J.gpuType,this._normalizationScale=J._normalizationScale,this}copyAt(J,Q,$){J*=this.itemSize,$*=Q.itemSize;for(let W=0,Z=this.itemSize;W<Z;W++)this.array[J+W]=Q.array[$+W];return this}copyArray(J){return this.array.set(J),this}applyMatrix3(J){if(this.itemSize===2)for(let Q=0,$=this.count;Q<$;Q++)o7.fromBufferAttribute(this,Q),o7.applyMatrix3(J),this.setXY(Q,o7.x,o7.y);else if(this.itemSize===3)for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.applyMatrix3(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}applyMatrix4(J){for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.applyMatrix4(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.applyNormalMatrix(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)RJ.fromBufferAttribute(this,Q),RJ.transformDirection(J),this.setXYZ(Q,RJ.x,RJ.y,RJ.z);return this}set(J,Q=0){return this.array.set(J,Q),this}getComponent(J,Q){let $=this.array[J*this.itemSize+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.array[J*this.itemSize+Q]=$,this}getX(J){let Q=this.array[J*this.itemSize];if(this.normalized)Q=this._denormalize(Q);return Q}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize]=Q,this}getY(J){let Q=this.array[J*this.itemSize+1];if(this.normalized)Q=this._denormalize(Q);return Q}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+1]=Q,this}getZ(J){let Q=this.array[J*this.itemSize+2];if(this.normalized)Q=this._denormalize(Q);return Q}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+2]=Q,this}getW(J){let Q=this.array[J*this.itemSize+3];if(this.normalized)Q=this._denormalize(Q);return Q}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+3]=Q,this}setXY(J,Q,$){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.array[J+0]=Q,this.array[J+1]=$,this}setXYZ(J,Q,$,W){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=W,this}setXYZW(J,Q,$,W,Z){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W),Z=this._normalize(Z);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=W,this.array[J+3]=Z,this}onUpload(J){return this.onUploadCallback=J,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let J={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return J.name=this.name,J.usage=this.usage,J.gpuType=this.gpuType,J}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):qK(J,this.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):FK(J,this.array)}}class v6 extends H9{constructor(J,Q,$){super(new Uint16Array(J),Q,$)}}class y6 extends H9{constructor(J,Q,$){super(new Uint32Array(J),Q,$)}}class u0 extends H9{constructor(J,Q,$){super(new Float32Array(J),Q,$)}}var iH=new S9,K7=new f,IQ=new f;class E8{constructor(J=new f,Q=-1){this.isSphere=!0,this.center=J,this.radius=Q}set(J,Q){return this.center.copy(J),this.radius=Q,this}setFromPoints(J,Q){let $=this.center;if(Q!==void 0)$.copy(Q);else iH.setFromPoints(J).getCenter($);let W=0;for(let Z=0,K=J.length;Z<K;Z++)W=Math.max(W,$.distanceToSquared(J[Z]));return this.radius=Math.sqrt(W),this}copy(J){return this.center.copy(J.center),this.radius=J.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(J){return J.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(J){return J.distanceTo(this.center)-this.radius}intersectsSphere(J){let Q=this.radius+J.radius;return J.center.distanceToSquared(this.center)<=Q*Q}intersectsBox(J){return J.intersectsSphere(this)}intersectsPlane(J){return Math.abs(J.distanceToPoint(this.center))<=this.radius}clampPoint(J,Q){let $=this.center.distanceToSquared(J);if(Q.copy(J),$>this.radius*this.radius)Q.sub(this.center).normalize(),Q.multiplyScalar(this.radius).add(this.center);return Q}getBoundingBox(J){if(this.isEmpty())return J.makeEmpty(),J;return J.set(this.center,this.center),J.expandByScalar(this.radius),J}applyMatrix4(J){return this.center.applyMatrix4(J),this.radius=this.radius*J.getMaxScaleOnAxis(),this}translate(J){return this.center.add(J),this}expandByPoint(J){if(this.isEmpty())return this.center.copy(J),this.radius=0,this;K7.subVectors(J,this.center);let Q=K7.lengthSq();if(Q>this.radius*this.radius){let $=Math.sqrt(Q),W=($-this.radius)*0.5;this.center.addScaledVector(K7,W/$),this.radius+=W}return this}union(J){if(J.isEmpty())return this;if(this.isEmpty())return this.copy(J),this;if(this.center.equals(J.center)===!0)this.radius=Math.max(this.radius,J.radius);else IQ.subVectors(J.center,this.center).setLength(J.radius),this.expandByPoint(K7.copy(J.center).add(IQ)),this.expandByPoint(K7.copy(J.center).sub(IQ));return this}equals(J){return J.center.equals(this.center)&&J.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(J){return this.radius=J.radius,this.center.fromArray(J.center),this}}var oH=0,aJ=new JJ,AQ=new DJ,C8=new f,cJ=new S9,H7=new S9,AJ=new f;class MJ extends w9{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:oH++}),this.uuid=s9(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(J){if(Array.isArray(J))this.index=new((yH(J))?y6:v6)(J,1);else this.index=J;return this}setIndirect(J,Q=0){return this.indirect=J,this.indirectOffset=Q,this}getIndirect(){return this.indirect}getAttribute(J){return this.attributes[J]}setAttribute(J,Q){return this.attributes[J]=Q,this}deleteAttribute(J){return delete this.attributes[J],this}hasAttribute(J){return this.attributes[J]!==void 0}addGroup(J,Q,$=0){this.groups.push({start:J,count:Q,materialIndex:$})}clearGroups(){this.groups=[]}setDrawRange(J,Q){this.drawRange.start=J,this.drawRange.count=Q}applyMatrix4(J){let Q=this.attributes.position;if(Q!==void 0)Q.applyMatrix4(J),Q.needsUpdate=!0;let $=this.attributes.normal;if($!==void 0){let Z=new h0().getNormalMatrix(J);$.applyNormalMatrix(Z),$.needsUpdate=!0}let W=this.attributes.tangent;if(W!==void 0)W.transformDirection(J),W.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this._transformed=!0,this}applyQuaternion(J){return aJ.makeRotationFromQuaternion(J),this.applyMatrix4(aJ),this}rotateX(J){return aJ.makeRotationX(J),this.applyMatrix4(aJ),this}rotateY(J){return aJ.makeRotationY(J),this.applyMatrix4(aJ),this}rotateZ(J){return aJ.makeRotationZ(J),this.applyMatrix4(aJ),this}translate(J,Q,$){return aJ.makeTranslation(J,Q,$),this.applyMatrix4(aJ),this}scale(J,Q,$){return aJ.makeScale(J,Q,$),this.applyMatrix4(aJ),this}lookAt(J){return AQ.lookAt(J),AQ.updateMatrix(),this.applyMatrix4(AQ.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(C8).negate(),this.translate(C8.x,C8.y,C8.z),this}setFromPoints(J){let Q=this.getAttribute("position");if(Q===void 0){let $=[];for(let W=0,Z=J.length;W<Z;W++){let K=J[W];$.push(K.x,K.y,K.z||0)}this.setAttribute("position",new u0($,3))}else{let $=Math.min(J.length,Q.count);for(let W=0;W<$;W++){let Z=J[W];Q.setXYZ(W,Z.x,Z.y,Z.z||0)}if(J.length>Q.count)y0("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");Q.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new S9;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){f0("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new f(-1/0,-1/0,-1/0),new f(1/0,1/0,1/0));return}if(J!==void 0){if(this.boundingBox.setFromBufferAttribute(J),Q)for(let $=0,W=Q.length;$<W;$++){let Z=Q[$];if(cJ.setFromBufferAttribute(Z),this.morphTargetsRelative)AJ.addVectors(this.boundingBox.min,cJ.min),this.boundingBox.expandByPoint(AJ),AJ.addVectors(this.boundingBox.max,cJ.max),this.boundingBox.expandByPoint(AJ);else this.boundingBox.expandByPoint(cJ.min),this.boundingBox.expandByPoint(cJ.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))f0('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new E8;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){f0("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new f,1/0);return}if(J){let $=this.boundingSphere.center;if(cJ.setFromBufferAttribute(J),Q)for(let Z=0,K=Q.length;Z<K;Z++){let H=Q[Z];if(H7.setFromBufferAttribute(H),this.morphTargetsRelative)AJ.addVectors(cJ.min,H7.min),cJ.expandByPoint(AJ),AJ.addVectors(cJ.max,H7.max),cJ.expandByPoint(AJ);else cJ.expandByPoint(H7.min),cJ.expandByPoint(H7.max)}cJ.getCenter($);let W=0;for(let Z=0,K=J.count;Z<K;Z++)AJ.fromBufferAttribute(J,Z),W=Math.max(W,$.distanceToSquared(AJ));if(Q)for(let Z=0,K=Q.length;Z<K;Z++){let H=Q[Z],Y=this.morphTargetsRelative;for(let X=0,U=H.count;X<U;X++){if(AJ.fromBufferAttribute(H,X),Y)C8.fromBufferAttribute(J,X),AJ.add(C8);W=Math.max(W,$.distanceToSquared(AJ))}}if(this.boundingSphere.radius=Math.sqrt(W),isNaN(this.boundingSphere.radius))f0('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let J=this.index,Q=this.attributes;if(J===null||Q.position===void 0||Q.normal===void 0||Q.uv===void 0){f0("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:$,normal:W,uv:Z}=Q,K=this.getAttribute("tangent");if(K===void 0||K.count!==$.count)K=new H9(new Float32Array(4*$.count),4),this.setAttribute("tangent",K);let H=[],Y=[],X=new Uint8Array($.count);for(let k=0;k<$.count;k++)H[k]=new f,Y[k]=new f;let U=new f,E=new f,G=new f,N=new G0,q=new G0,R=new G0,B=new f,D=new f;function F(k,T,p){X[k]=X[T]=X[p]=1,U.fromBufferAttribute($,k),E.fromBufferAttribute($,T),G.fromBufferAttribute($,p),N.fromBufferAttribute(Z,k),q.fromBufferAttribute(Z,T),R.fromBufferAttribute(Z,p),E.sub(U),G.sub(U),q.sub(N),R.sub(N);let w=1/(q.x*R.y-R.x*q.y);if(!isFinite(w))return;B.copy(E).multiplyScalar(R.y).addScaledVector(G,-q.y).multiplyScalar(w),D.copy(G).multiplyScalar(q.x).addScaledVector(E,-R.x).multiplyScalar(w),H[k].add(B),H[T].add(B),H[p].add(B),Y[k].add(D),Y[T].add(D),Y[p].add(D)}let I=this.groups;if(I.length===0)I=[{start:0,count:J.count}];for(let k=0,T=I.length;k<T;++k){let p=I[k],w=p.start,b=p.count;for(let s=w,C=w+b;s<C;s+=3)F(J.getX(s+0),J.getX(s+1),J.getX(s+2))}let z=new f,M=new f,A=new f,P=new f;function O(k){A.fromBufferAttribute(W,k),P.copy(A);let T=H[k];z.copy(T),z.sub(A.multiplyScalar(A.dot(T))).normalize(),M.crossVectors(P,T);let w=M.dot(Y[k])<0?-1:1;K.setXYZW(k,z.x,z.y,z.z,w)}for(let k=0,T=$.count;k<T;++k)if(X[k])O(k);this._transformed=!0}computeVertexNormals(){let J=this.index,Q=this.getAttribute("position");if(Q!==void 0){let $=this.getAttribute("normal");if($===void 0||$.count!==Q.count)$=new H9(new Float32Array(Q.count*3),3),this.setAttribute("normal",$);else for(let G=0,N=$.count;G<N;G++)$.setXYZ(G,0,0,0);let W=new f,Z=new f,K=new f,H=new f,Y=new f,X=new f,U=new f,E=new f;if(J)for(let G=0,N=J.count;G<N;G+=3){let q=J.getX(G+0),R=J.getX(G+1),B=J.getX(G+2);W.fromBufferAttribute(Q,q),Z.fromBufferAttribute(Q,R),K.fromBufferAttribute(Q,B),U.subVectors(K,Z),E.subVectors(W,Z),U.cross(E),H.fromBufferAttribute($,q),Y.fromBufferAttribute($,R),X.fromBufferAttribute($,B),H.add(U),Y.add(U),X.add(U),$.setXYZ(q,H.x,H.y,H.z),$.setXYZ(R,Y.x,Y.y,Y.z),$.setXYZ(B,X.x,X.y,X.z)}else for(let G=0,N=Q.count;G<N;G+=3)W.fromBufferAttribute(Q,G+0),Z.fromBufferAttribute(Q,G+1),K.fromBufferAttribute(Q,G+2),U.subVectors(K,Z),E.subVectors(W,Z),U.cross(E),$.setXYZ(G+0,U.x,U.y,U.z),$.setXYZ(G+1,U.x,U.y,U.z),$.setXYZ(G+2,U.x,U.y,U.z);this.normalizeNormals(),$.needsUpdate=!0}}normalizeNormals(){let J=this.attributes.normal;for(let Q=0,$=J.count;Q<$;Q++)AJ.fromBufferAttribute(J,Q),AJ.normalize(),J.setXYZ(Q,AJ.x,AJ.y,AJ.z)}toNonIndexed(){function J(H,Y){let{array:X,itemSize:U,normalized:E}=H,G=new X.constructor(Y.length*U),N=0,q=0;for(let R=0,B=Y.length;R<B;R++){if(H.isInterleavedBufferAttribute)N=Y[R]*H.data.stride+H.offset;else N=Y[R]*U;for(let D=0;D<U;D++)G[q++]=X[N++]}return new H9(G,U,E)}if(this.index===null)return y0("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let Q=new MJ,$=this.index.array,W=this.attributes;for(let H in W){let Y=W[H],X=J(Y,$);Q.setAttribute(H,X)}let Z=this.morphAttributes;for(let H in Z){let Y=[],X=Z[H];for(let U=0,E=X.length;U<E;U++){let G=X[U],N=J(G,$);Y.push(N)}Q.morphAttributes[H]=Y}Q.morphTargetsRelative=this.morphTargetsRelative;let K=this.groups;for(let H=0,Y=K.length;H<Y;H++){let X=K[H];Q.addGroup(X.start,X.count,X.materialIndex)}return Q}toJSON(){let J={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(J.uuid=this.uuid,J.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,J.name=this.name,Object.keys(this.userData).length>0)J.userData=this.userData;if(this.parameters!==void 0&&this._transformed!==!0){let Y=this.parameters;for(let X in Y)if(Y[X]!==void 0)J[X]=Y[X];return J}J.data={attributes:{}};let Q=this.index;if(Q!==null)J.data.index={type:Q.array.constructor.name,array:Array.prototype.slice.call(Q.array)};let $=this.attributes;for(let Y in $){let X=$[Y];J.data.attributes[Y]=X.toJSON(J.data)}let W={},Z=!1;for(let Y in this.morphAttributes){let X=this.morphAttributes[Y],U=[];for(let E=0,G=X.length;E<G;E++){let N=X[E];U.push(N.toJSON(J.data))}if(U.length>0)W[Y]=U,Z=!0}if(Z)J.data.morphAttributes=W,J.data.morphTargetsRelative=this.morphTargetsRelative;let K=this.groups;if(K.length>0)J.data.groups=JSON.parse(JSON.stringify(K));let H=this.boundingSphere;if(H!==null)J.data.boundingSphere=H.toJSON();return J}clone(){return new this.constructor().copy(this)}copy(J){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let Q={};this.name=J.name;let $=J.index;if($!==null)this.setIndex($.clone());let W=J.attributes;for(let X in W){let U=W[X];this.setAttribute(X,U.clone(Q))}let Z=J.morphAttributes;for(let X in Z){let U=[],E=Z[X];for(let G=0,N=E.length;G<N;G++)U.push(E[G].clone(Q));this.morphAttributes[X]=U}this.morphTargetsRelative=J.morphTargetsRelative;let K=J.groups;for(let X=0,U=K.length;X<U;X++){let E=K[X];this.addGroup(E.start,E.count,E.materialIndex)}let H=J.boundingBox;if(H!==null)this.boundingBox=H.clone();let Y=J.boundingSphere;if(Y!==null)this.boundingSphere=Y.clone();return this.drawRange.start=J.drawRange.start,this.drawRange.count=J.drawRange.count,this.userData=J.userData,this._transformed=J._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class p${constructor(J,Q){this.isInterleavedBuffer=!0,this.array=J,this.stride=Q,this.count=J!==void 0?J.length/Q:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=s9()}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.array=new J.array.constructor(J.array),this.count=J.count,this.stride=J.stride,this.usage=J.usage,this}copyAt(J,Q,$){J*=this.stride,$*=Q.stride;for(let W=0,Z=this.stride;W<Z;W++)this.array[J+W]=Q.array[$+W];return this}set(J,Q=0){return this.array.set(J,Q),this}clone(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=cW(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=this.array.slice(0).buffer;let $=new this.array.constructor(J.arrayBuffers[Q]),W=new this.constructor($,this.stride);return W.setUsage(this.usage),W}onUpload(J){return this.onUploadCallback=J,this}toJSON(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=cW(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=Array.from(new Uint32Array(this.array.slice(0).buffer));let $={uuid:this.uuid,buffer:Q,type:this.array.constructor.name,stride:this.stride};return $.usage=this.usage,$}}function cW(J){if(J.buffer._uuid===void 0)J.buffer._uuid=s9();if(J.byteOffset===0&&J.byteLength===J.buffer.byteLength)return J.buffer._uuid;return J.buffer._uuid+":"+J.byteOffset+":"+J.byteLength}var mJ=new f;class R7{constructor(J,Q,$,W=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=J,this.itemSize=Q,this.offset=$,this.normalized=W,this._normalizationScale=J!==void 0?w6(J.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(J){this.data.needsUpdate=J}applyMatrix4(J){for(let Q=0,$=this.data.count;Q<$;Q++)mJ.fromBufferAttribute(this,Q),mJ.applyMatrix4(J),this.setXYZ(Q,mJ.x,mJ.y,mJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)mJ.fromBufferAttribute(this,Q),mJ.applyNormalMatrix(J),this.setXYZ(Q,mJ.x,mJ.y,mJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)mJ.fromBufferAttribute(this,Q),mJ.transformDirection(J),this.setXYZ(Q,mJ.x,mJ.y,mJ.z);return this}getComponent(J,Q){let $=this.array[J*this.data.stride+this.offset+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.data.array[J*this.data.stride+this.offset+Q]=$,this}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset]=Q,this}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+1]=Q,this}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+2]=Q,this}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+3]=Q,this}getX(J){let Q=this.data.array[J*this.data.stride+this.offset];if(this.normalized)Q=this._denormalize(Q);return Q}getY(J){let Q=this.data.array[J*this.data.stride+this.offset+1];if(this.normalized)Q=this._denormalize(Q);return Q}getZ(J){let Q=this.data.array[J*this.data.stride+this.offset+2];if(this.normalized)Q=this._denormalize(Q);return Q}getW(J){let Q=this.data.array[J*this.data.stride+this.offset+3];if(this.normalized)Q=this._denormalize(Q);return Q}setXY(J,Q,$){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this}setXYZ(J,Q,$,W){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=W,this}setXYZW(J,Q,$,W,Z){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),W=this._normalize(W),Z=this._normalize(Z);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=W,this.data.array[J+3]=Z,this}clone(J){if(J===void 0){O7("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let W=$*this.data.stride+this.offset;for(let Z=0;Z<this.itemSize;Z++)Q.push(this.data.array[W+Z])}return new H9(new this.array.constructor(Q),this.itemSize,this.normalized)}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.clone(J);return new R7(J.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(J){if(J===void 0){O7("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let W=$*this.data.stride+this.offset;for(let Z=0;Z<this.itemSize;Z++)Q.push(this.data.array[W+Z])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:Q,normalized:this.normalized}}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.toJSON(J);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):qK(J,this.data.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):FK(J,this.data.array)}}var _Q=new f,aH=new f,rH=new h0;class q9{constructor(J=new f(1,0,0),Q=0){this.isPlane=!0,this.normal=J,this.constant=Q}set(J,Q){return this.normal.copy(J),this.constant=Q,this}setComponents(J,Q,$,W){return this.normal.set(J,Q,$),this.constant=W,this}setFromNormalAndCoplanarPoint(J,Q){return this.normal.copy(J),this.constant=-Q.dot(this.normal),this}setFromCoplanarPoints(J,Q,$){let W=_Q.subVectors($,Q).cross(aH.subVectors(J,Q)).normalize();return this.setFromNormalAndCoplanarPoint(W,J),this}copy(J){return this.normal.copy(J.normal),this.constant=J.constant,this}normalize(){let J=1/this.normal.length();return this.normal.multiplyScalar(J),this.constant*=J,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(J){return this.normal.dot(J)+this.constant}distanceToSphere(J){return this.distanceToPoint(J.center)-J.radius}projectPoint(J,Q){return Q.copy(J).addScaledVector(this.normal,-this.distanceToPoint(J))}intersectLine(J,Q,$=!0){let W=J.delta(_Q),Z=this.normal.dot(W);if(Z===0){if(this.distanceToPoint(J.start)===0)return Q.copy(J.start);return null}let K=-(J.start.dot(this.normal)+this.constant)/Z;if($===!0&&(K<0||K>1))return null;return Q.copy(J.start).addScaledVector(W,K)}intersectsLine(J){let Q=this.distanceToPoint(J.start),$=this.distanceToPoint(J.end);return Q<0&&$>0||$<0&&Q>0}intersectsBox(J){return J.intersectsPlane(this)}intersectsSphere(J){return J.intersectsPlane(this)}coplanarPoint(J){return J.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(J,Q){let $=Q||rH.getNormalMatrix(J),W=this.coplanarPoint(_Q).applyMatrix4(J),Z=this.normal.applyMatrix3($).normalize();return this.constant=-W.dot(Z),this}translate(J){return this.constant-=J.dot(this.normal),this}equals(J){return J.normal.equals(this.normal)&&J.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(J){return this.normal.fromArray(J.normal),this.constant=J.constant,this}}var tH=0;class j9 extends w9{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:tH++}),this.uuid=s9(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new j0(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(J){if(this._alphaTest>0!==J>0)this.version++;this._alphaTest=J}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(J){if(J===void 0)return;for(let Q in J){let $=J[Q];if($===void 0){y0(`Material: parameter '${Q}' has value of undefined.`);continue}let W=this[Q];if(W===void 0){y0(`Material: '${Q}' is not a property of THREE.${this.type}.`);continue}if(W&&W.isColor)W.set($);else if(W&&W.isVector2&&($&&$.isVector2)||W&&W.isEuler&&($&&$.isEuler)||W&&W.isVector3&&($&&$.isVector3))W.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(Q)J={textures:{},images:{}};let $={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if($.uuid=this.uuid,$.type=this.type,$.blending=this.blending,$.side=this.side,$.shadowSide=this.shadowSide,$.vertexColors=this.vertexColors,$.opacity=this.opacity,$.transparent=this.transparent,$.blendSrc=this.blendSrc,$.blendDst=this.blendDst,$.blendEquation=this.blendEquation,$.blendSrcAlpha=this.blendSrcAlpha,$.blendDstAlpha=this.blendDstAlpha,$.blendEquationAlpha=this.blendEquationAlpha,$.blendColor=this.blendColor.getHex(),$.blendAlpha=this.blendAlpha,$.depthFunc=this.depthFunc,$.depthTest=this.depthTest,$.depthWrite=this.depthWrite,$.colorWrite=this.colorWrite,$.clipIntersection=this.clipIntersection,$.clipShadows=this.clipShadows,$.stencilWriteMask=this.stencilWriteMask,$.stencilFunc=this.stencilFunc,$.stencilRef=this.stencilRef,$.stencilFuncMask=this.stencilFuncMask,$.stencilFail=this.stencilFail,$.stencilZFail=this.stencilZFail,$.stencilZPass=this.stencilZPass,$.stencilWrite=this.stencilWrite,$.polygonOffset=this.polygonOffset,$.polygonOffsetFactor=this.polygonOffsetFactor,$.polygonOffsetUnits=this.polygonOffsetUnits,$.dithering=this.dithering,$.alphaTest=this.alphaTest,$.alphaHash=this.alphaHash,$.alphaToCoverage=this.alphaToCoverage,$.premultipliedAlpha=this.premultipliedAlpha,$.forceSinglePass=this.forceSinglePass,$.allowOverride=this.allowOverride,$.visible=this.visible,$.toneMapped=this.toneMapped,$.name=this.name,this.color&&this.color.isColor)$.color=this.color.getHex();if(this.roughness!==void 0)$.roughness=this.roughness;if(this.metalness!==void 0)$.metalness=this.metalness;if(this.sheen!==void 0)$.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)$.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)$.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)$.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0)$.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)$.specular=this.specular.getHex();if(this.specularIntensity!==void 0)$.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)$.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)$.shininess=this.shininess;if(this.clearcoat!==void 0)$.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)$.clearcoatRoughness=this.clearcoatRoughness;if(this.diffuseRoughness!==void 0)$.diffuseRoughness=this.diffuseRoughness;if(this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture)$.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(J).uuid;if(this.clearcoatMap&&this.clearcoatMap.isTexture)$.clearcoatMap=this.clearcoatMap.toJSON(J).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)$.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(J).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)$.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(J).uuid,$.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)$.sheenColorMap=this.sheenColorMap.toJSON(J).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)$.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(J).uuid;if(this.dispersion!==void 0)$.dispersion=this.dispersion;if(this.retroreflectivity!==void 0)$.retroreflectivity=this.retroreflectivity;if(this.iridescence!==void 0)$.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)$.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessMinimum!==void 0)$.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum;if(this.iridescenceThicknessMaximum!==void 0)$.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum;if(this.iridescenceMap&&this.iridescenceMap.isTexture)$.iridescenceMap=this.iridescenceMap.toJSON(J).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)$.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(J).uuid;if(this.anisotropy!==void 0)$.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)$.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)$.anisotropyMap=this.anisotropyMap.toJSON(J).uuid;if(this.map&&this.map.isTexture)$.map=this.map.toJSON(J).uuid;if(this.matcap&&this.matcap.isTexture)$.matcap=this.matcap.toJSON(J).uuid;if(this.alphaMap&&this.alphaMap.isTexture)$.alphaMap=this.alphaMap.toJSON(J).uuid;if(this.lightMap&&this.lightMap.isTexture)$.lightMap=this.lightMap.toJSON(J).uuid,$.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)$.aoMap=this.aoMap.toJSON(J).uuid,$.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)$.bumpMap=this.bumpMap.toJSON(J).uuid,$.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)$.normalMap=this.normalMap.toJSON(J).uuid,$.normalMapType=this.normalMapType,$.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)$.displacementMap=this.displacementMap.toJSON(J).uuid,$.displacementScale=this.displacementScale,$.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)$.roughnessMap=this.roughnessMap.toJSON(J).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)$.metalnessMap=this.metalnessMap.toJSON(J).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)$.emissiveMap=this.emissiveMap.toJSON(J).uuid;if(this.specularMap&&this.specularMap.isTexture)$.specularMap=this.specularMap.toJSON(J).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)$.specularIntensityMap=this.specularIntensityMap.toJSON(J).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)$.specularColorMap=this.specularColorMap.toJSON(J).uuid;if(this.envMap&&this.envMap.isTexture){if($.envMap=this.envMap.toJSON(J).uuid,this.combine!==void 0)$.combine=this.combine}if(this.envMapRotation!==void 0)$.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)$.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)$.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)$.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)$.gradientMap=this.gradientMap.toJSON(J).uuid;if(this.transmission!==void 0)$.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)$.transmissionMap=this.transmissionMap.toJSON(J).uuid;if(this.thickness!==void 0)$.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)$.thicknessMap=this.thicknessMap.toJSON(J).uuid;if(this.attenuationDistance!==void 0)$.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)$.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)$.size=this.size;if(this.sizeAttenuation!==void 0)$.sizeAttenuation=this.sizeAttenuation;if(Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0)$.clippingPlanes=this.clippingPlanes.map((Z)=>Z.toJSON());if(this.rotation!==void 0)$.rotation=this.rotation;if(this.depthPacking!==void 0)$.depthPacking=this.depthPacking;if(this.linewidth!==void 0)$.linewidth=this.linewidth;if(this.linecap!==void 0)$.linecap=this.linecap;if(this.linejoin!==void 0)$.linejoin=this.linejoin;if(this.dashSize!==void 0)$.dashSize=this.dashSize;if(this.gapSize!==void 0)$.gapSize=this.gapSize;if(this.scale!==void 0)$.scale=this.scale;if(this.wireframe!==void 0)$.wireframe=this.wireframe;if(this.wireframeLinewidth!==void 0)$.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!==void 0)$.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!==void 0)$.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading!==void 0)$.flatShading=this.flatShading;if(this.fog!==void 0)$.fog=this.fog;if(Object.keys(this.userData).length>0)$.userData=this.userData;function W(Z){let K=[];for(let H in Z){let Y=Z[H];delete Y.metadata,K.push(Y)}return K}if(Q){let Z=W(J.textures),K=W(J.images);if(Z.length>0)$.textures=Z;if(K.length>0)$.images=K}return $}fromJSON(J,Q){if(J.uuid!==void 0)this.uuid=J.uuid;if(J.name!==void 0)this.name=J.name;if(J.color!==void 0&&this.color!==void 0)this.color.setHex(J.color);if(J.roughness!==void 0)this.roughness=J.roughness;if(J.metalness!==void 0)this.metalness=J.metalness;if(J.sheen!==void 0)this.sheen=J.sheen;if(J.sheenColor!==void 0)this.sheenColor=new j0().setHex(J.sheenColor);if(J.sheenRoughness!==void 0)this.sheenRoughness=J.sheenRoughness;if(J.emissive!==void 0&&this.emissive!==void 0)this.emissive.setHex(J.emissive);if(J.specular!==void 0&&this.specular!==void 0)this.specular.setHex(J.specular);if(J.specularIntensity!==void 0)this.specularIntensity=J.specularIntensity;if(J.specularColor!==void 0&&this.specularColor!==void 0)this.specularColor.setHex(J.specularColor);if(J.shininess!==void 0)this.shininess=J.shininess;if(J.clearcoat!==void 0)this.clearcoat=J.clearcoat;if(J.clearcoatRoughness!==void 0)this.clearcoatRoughness=J.clearcoatRoughness;if(J.diffuseRoughness!==void 0)this.diffuseRoughness=J.diffuseRoughness;if(J.dispersion!==void 0)this.dispersion=J.dispersion;if(J.retroreflectivity!==void 0)this.retroreflectivity=J.retroreflectivity;if(J.iridescence!==void 0)this.iridescence=J.iridescence;if(J.iridescenceIOR!==void 0)this.iridescenceIOR=J.iridescenceIOR;if(J.iridescenceThicknessMinimum!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum;if(J.iridescenceThicknessMaximum!==void 0)this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum;if(J.iridescenceThicknessRange!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=J.iridescenceThicknessRange[1];if(J.transmission!==void 0)this.transmission=J.transmission;if(J.thickness!==void 0)this.thickness=J.thickness;if(J.attenuationDistance!==void 0)this.attenuationDistance=J.attenuationDistance;if(J.attenuationColor!==void 0&&this.attenuationColor!==void 0)this.attenuationColor.setHex(J.attenuationColor);if(J.anisotropy!==void 0)this.anisotropy=J.anisotropy;if(J.anisotropyRotation!==void 0)this.anisotropyRotation=J.anisotropyRotation;if(J.fog!==void 0)this.fog=J.fog;if(J.flatShading!==void 0)this.flatShading=J.flatShading;if(J.blending!==void 0)this.blending=J.blending;if(J.combine!==void 0)this.combine=J.combine;if(J.side!==void 0)this.side=J.side;if(J.shadowSide!==void 0)this.shadowSide=J.shadowSide;if(J.opacity!==void 0)this.opacity=J.opacity;if(J.transparent!==void 0)this.transparent=J.transparent;if(J.alphaTest!==void 0)this.alphaTest=J.alphaTest;if(J.alphaHash!==void 0)this.alphaHash=J.alphaHash;if(J.depthFunc!==void 0)this.depthFunc=J.depthFunc;if(J.depthTest!==void 0)this.depthTest=J.depthTest;if(J.depthWrite!==void 0)this.depthWrite=J.depthWrite;if(J.colorWrite!==void 0)this.colorWrite=J.colorWrite;if(J.clippingPlanes!==void 0)this.clippingPlanes=J.clippingPlanes.map(($)=>new q9().fromJSON($));if(J.clipIntersection!==void 0)this.clipIntersection=J.clipIntersection;if(J.clipShadows!==void 0)this.clipShadows=J.clipShadows;if(J.depthPacking!==void 0)this.depthPacking=J.depthPacking;if(J.blendSrc!==void 0)this.blendSrc=J.blendSrc;if(J.blendDst!==void 0)this.blendDst=J.blendDst;if(J.blendEquation!==void 0)this.blendEquation=J.blendEquation;if(J.blendSrcAlpha!==void 0)this.blendSrcAlpha=J.blendSrcAlpha;if(J.blendDstAlpha!==void 0)this.blendDstAlpha=J.blendDstAlpha;if(J.blendEquationAlpha!==void 0)this.blendEquationAlpha=J.blendEquationAlpha;if(J.blendColor!==void 0&&this.blendColor!==void 0)this.blendColor.setHex(J.blendColor);if(J.blendAlpha!==void 0)this.blendAlpha=J.blendAlpha;if(J.stencilWriteMask!==void 0)this.stencilWriteMask=J.stencilWriteMask;if(J.stencilFunc!==void 0)this.stencilFunc=J.stencilFunc;if(J.stencilRef!==void 0)this.stencilRef=J.stencilRef;if(J.stencilFuncMask!==void 0)this.stencilFuncMask=J.stencilFuncMask;if(J.stencilFail!==void 0)this.stencilFail=J.stencilFail;if(J.stencilZFail!==void 0)this.stencilZFail=J.stencilZFail;if(J.stencilZPass!==void 0)this.stencilZPass=J.stencilZPass;if(J.stencilWrite!==void 0)this.stencilWrite=J.stencilWrite;if(J.wireframe!==void 0)this.wireframe=J.wireframe;if(J.wireframeLinewidth!==void 0)this.wireframeLinewidth=J.wireframeLinewidth;if(J.wireframeLinecap!==void 0)this.wireframeLinecap=J.wireframeLinecap;if(J.wireframeLinejoin!==void 0)this.wireframeLinejoin=J.wireframeLinejoin;if(J.rotation!==void 0)this.rotation=J.rotation;if(J.linewidth!==void 0)this.linewidth=J.linewidth;if(J.linecap!==void 0)this.linecap=J.linecap;if(J.linejoin!==void 0)this.linejoin=J.linejoin;if(J.dashSize!==void 0)this.dashSize=J.dashSize;if(J.gapSize!==void 0)this.gapSize=J.gapSize;if(J.scale!==void 0)this.scale=J.scale;if(J.polygonOffset!==void 0)this.polygonOffset=J.polygonOffset;if(J.polygonOffsetFactor!==void 0)this.polygonOffsetFactor=J.polygonOffsetFactor;if(J.polygonOffsetUnits!==void 0)this.polygonOffsetUnits=J.polygonOffsetUnits;if(J.dithering!==void 0)this.dithering=J.dithering;if(J.alphaToCoverage!==void 0)this.alphaToCoverage=J.alphaToCoverage;if(J.premultipliedAlpha!==void 0)this.premultipliedAlpha=J.premultipliedAlpha;if(J.forceSinglePass!==void 0)this.forceSinglePass=J.forceSinglePass;if(J.allowOverride!==void 0)this.allowOverride=J.allowOverride;if(J.visible!==void 0)this.visible=J.visible;if(J.toneMapped!==void 0)this.toneMapped=J.toneMapped;if(J.userData!==void 0)this.userData=J.userData;if(J.vertexColors!==void 0)if(typeof J.vertexColors==="number")this.vertexColors=J.vertexColors>0;else this.vertexColors=J.vertexColors;if(J.size!==void 0)this.size=J.size;if(J.sizeAttenuation!==void 0)this.sizeAttenuation=J.sizeAttenuation;if(J.map!==void 0)this.map=Q[J.map]||null;if(J.matcap!==void 0)this.matcap=Q[J.matcap]||null;if(J.alphaMap!==void 0)this.alphaMap=Q[J.alphaMap]||null;if(J.bumpMap!==void 0)this.bumpMap=Q[J.bumpMap]||null;if(J.bumpScale!==void 0)this.bumpScale=J.bumpScale;if(J.normalMap!==void 0)this.normalMap=Q[J.normalMap]||null;if(J.normalMapType!==void 0)this.normalMapType=J.normalMapType;if(J.normalScale!==void 0){let $=J.normalScale;if(Array.isArray($)===!1)$=[$,$];this.normalScale=new G0().fromArray($)}if(J.displacementMap!==void 0)this.displacementMap=Q[J.displacementMap]||null;if(J.displacementScale!==void 0)this.displacementScale=J.displacementScale;if(J.displacementBias!==void 0)this.displacementBias=J.displacementBias;if(J.roughnessMap!==void 0)this.roughnessMap=Q[J.roughnessMap]||null;if(J.metalnessMap!==void 0)this.metalnessMap=Q[J.metalnessMap]||null;if(J.emissiveMap!==void 0)this.emissiveMap=Q[J.emissiveMap]||null;if(J.emissiveIntensity!==void 0)this.emissiveIntensity=J.emissiveIntensity;if(J.specularMap!==void 0)this.specularMap=Q[J.specularMap]||null;if(J.specularIntensityMap!==void 0)this.specularIntensityMap=Q[J.specularIntensityMap]||null;if(J.specularColorMap!==void 0)this.specularColorMap=Q[J.specularColorMap]||null;if(J.envMap!==void 0)this.envMap=Q[J.envMap]||null;if(J.envMapRotation!==void 0)this.envMapRotation.fromArray(J.envMapRotation);if(J.envMapIntensity!==void 0)this.envMapIntensity=J.envMapIntensity;if(J.reflectivity!==void 0)this.reflectivity=J.reflectivity;if(J.refractionRatio!==void 0)this.refractionRatio=J.refractionRatio;if(J.lightMap!==void 0)this.lightMap=Q[J.lightMap]||null;if(J.lightMapIntensity!==void 0)this.lightMapIntensity=J.lightMapIntensity;if(J.aoMap!==void 0)this.aoMap=Q[J.aoMap]||null;if(J.aoMapIntensity!==void 0)this.aoMapIntensity=J.aoMapIntensity;if(J.gradientMap!==void 0)this.gradientMap=Q[J.gradientMap]||null;if(J.clearcoatMap!==void 0)this.clearcoatMap=Q[J.clearcoatMap]||null;if(J.clearcoatRoughnessMap!==void 0)this.clearcoatRoughnessMap=Q[J.clearcoatRoughnessMap]||null;if(J.clearcoatNormalMap!==void 0)this.clearcoatNormalMap=Q[J.clearcoatNormalMap]||null;if(J.clearcoatNormalScale!==void 0)this.clearcoatNormalScale=new G0().fromArray(J.clearcoatNormalScale);if(J.diffuseRoughnessMap!==void 0)this.diffuseRoughnessMap=Q[J.diffuseRoughnessMap]||null;if(J.iridescenceMap!==void 0)this.iridescenceMap=Q[J.iridescenceMap]||null;if(J.iridescenceThicknessMap!==void 0)this.iridescenceThicknessMap=Q[J.iridescenceThicknessMap]||null;if(J.transmissionMap!==void 0)this.transmissionMap=Q[J.transmissionMap]||null;if(J.thicknessMap!==void 0)this.thicknessMap=Q[J.thicknessMap]||null;if(J.anisotropyMap!==void 0)this.anisotropyMap=Q[J.anisotropyMap]||null;if(J.sheenColorMap!==void 0)this.sheenColorMap=Q[J.sheenColorMap]||null;if(J.sheenRoughnessMap!==void 0)this.sheenRoughnessMap=Q[J.sheenRoughnessMap]||null;return this}clone(){return new this.constructor().copy(this)}copy(J){this.name=J.name,this.blending=J.blending,this.side=J.side,this.vertexColors=J.vertexColors,this.opacity=J.opacity,this.transparent=J.transparent,this.blendSrc=J.blendSrc,this.blendDst=J.blendDst,this.blendEquation=J.blendEquation,this.blendSrcAlpha=J.blendSrcAlpha,this.blendDstAlpha=J.blendDstAlpha,this.blendEquationAlpha=J.blendEquationAlpha,this.blendColor.copy(J.blendColor),this.blendAlpha=J.blendAlpha,this.depthFunc=J.depthFunc,this.depthTest=J.depthTest,this.depthWrite=J.depthWrite,this.stencilWriteMask=J.stencilWriteMask,this.stencilFunc=J.stencilFunc,this.stencilRef=J.stencilRef,this.stencilFuncMask=J.stencilFuncMask,this.stencilFail=J.stencilFail,this.stencilZFail=J.stencilZFail,this.stencilZPass=J.stencilZPass,this.stencilWrite=J.stencilWrite;let Q=J.clippingPlanes,$=null;if(Q!==null){let W=Q.length;$=new Array(W);for(let Z=0;Z!==W;++Z)$[Z]=Q[Z].clone()}return this.clippingPlanes=$,this.clipIntersection=J.clipIntersection,this.clipShadows=J.clipShadows,this.shadowSide=J.shadowSide,this.colorWrite=J.colorWrite,this.precision=J.precision,this.polygonOffset=J.polygonOffset,this.polygonOffsetFactor=J.polygonOffsetFactor,this.polygonOffsetUnits=J.polygonOffsetUnits,this.dithering=J.dithering,this.alphaTest=J.alphaTest,this.alphaHash=J.alphaHash,this.alphaToCoverage=J.alphaToCoverage,this.premultipliedAlpha=J.premultipliedAlpha,this.forceSinglePass=J.forceSinglePass,this.allowOverride=J.allowOverride,this.visible=J.visible,this.toneMapped=J.toneMapped,this.userData=JSON.parse(JSON.stringify(J.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(J){if(J===!0)this.version++}}class w7 extends j9{constructor(J){super();this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new j0(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.alphaMap=J.alphaMap,this.rotation=J.rotation,this.sizeAttenuation=J.sizeAttenuation,this.fog=J.fog,this}}var T8,Y7=new f,w8=new f,S8=new f,j8=new G0,X7=new G0,OK=new JJ,a7=new f,U7=new f,r7=new f,nW=new G0,PQ=new G0,sW=new G0;class f6 extends DJ{constructor(J=new w7){super();if(this.isSprite=!0,this.type="Sprite",T8===void 0){T8=new MJ;let Q=new Float32Array([-0.5,-0.5,0,0,0,0.5,-0.5,0,1,0,0.5,0.5,0,1,1,-0.5,0.5,0,0,1]),$=new p$(Q,5);T8.setIndex([0,1,2,0,2,3]),T8.setAttribute("position",new R7($,3,0,!1)),T8.setAttribute("uv",new R7($,2,3,!1))}this.geometry=T8,this.material=J,this.center=new G0(0.5,0.5),this.count=1}intersectsFrustum(J){return J.intersectsSprite(this)}raycast(J,Q){if(J.camera===null)f0('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.');if(w8.setFromMatrixScale(this.matrixWorld),OK.copy(J.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(J.camera.matrixWorldInverse,this.matrixWorld),S8.setFromMatrixPosition(this.modelViewMatrix),J.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1)w8.multiplyScalar(-S8.z);let $=this.material.rotation,W,Z;if($!==0)Z=Math.cos($),W=Math.sin($);let K=this.center;t7(a7.set(-0.5,-0.5,0),S8,K,w8,W,Z),t7(U7.set(0.5,-0.5,0),S8,K,w8,W,Z),t7(r7.set(0.5,0.5,0),S8,K,w8,W,Z),nW.set(0,0),PQ.set(1,0),sW.set(1,1);let H=J.ray.intersectTriangle(a7,U7,r7,!1,Y7);if(H===null){if(t7(U7.set(-0.5,0.5,0),S8,K,w8,W,Z),PQ.set(0,1),H=J.ray.intersectTriangle(a7,r7,U7,!1,Y7),H===null)return}let Y=J.ray.origin.distanceTo(Y7);if(Y<J.near||Y>J.far)return;Q.push({distance:Y,point:Y7.clone(),uv:nJ.getInterpolation(Y7,a7,U7,r7,nW,PQ,sW,new G0),face:null,object:this})}copy(J,Q){if(super.copy(J,Q),J.center!==void 0)this.center.copy(J.center);return this.material=J.material,this}toJSON(J){let Q=super.toJSON(J);return Q.object.center=this.center.toArray(),Q}}function t7(J,Q,$,W,Z,K){if(j8.subVectors(J,$).addScalar(0.5).multiply(W),Z!==void 0)X7.x=K*j8.x-Z*j8.y,X7.y=Z*j8.x+K*j8.y;else X7.copy(j8);J.copy(Q),J.x+=X7.x,J.y+=X7.y,J.applyMatrix4(OK)}var _9=new f,CQ=new f,e7=new f,J6=new f;class m${constructor(J=new f,Q=new f(0,0,-1)){this.origin=J,this.direction=Q}set(J,Q){return this.origin.copy(J),this.direction.copy(Q),this}copy(J){return this.origin.copy(J.origin),this.direction.copy(J.direction),this}at(J,Q){return Q.copy(this.origin).addScaledVector(this.direction,J)}lookAt(J){return this.direction.copy(J).sub(this.origin).normalize(),this}recast(J){return this.origin.copy(this.at(J,_9)),this}closestPointToPoint(J,Q){Q.subVectors(J,this.origin);let $=Q.dot(this.direction);if($<0)return Q.copy(this.origin);return Q.copy(this.origin).addScaledVector(this.direction,$)}distanceToPoint(J){return Math.sqrt(this.distanceSqToPoint(J))}distanceSqToPoint(J){let Q=_9.subVectors(J,this.origin).dot(this.direction);if(Q<0)return this.origin.distanceToSquared(J);return _9.copy(this.origin).addScaledVector(this.direction,Q),_9.distanceToSquared(J)}distanceSqToSegment(J,Q,$,W){CQ.copy(J).add(Q).multiplyScalar(0.5),e7.copy(Q).sub(J).normalize(),J6.copy(this.origin).sub(CQ);let Z=J.distanceTo(Q)*0.5,K=-this.direction.dot(e7),H=J6.dot(this.direction),Y=-J6.dot(e7),X=J6.lengthSq(),U=Math.abs(1-K*K),E,G,N,q;if(U>0)if(E=K*Y-H,G=K*H-Y,q=Z*U,E>=0)if(G>=-q)if(G<=q){let R=1/U;E*=R,G*=R,N=E*(E+K*G+2*H)+G*(K*E+G+2*Y)+X}else G=Z,E=Math.max(0,-(K*G+H)),N=-E*E+G*(G+2*Y)+X;else G=-Z,E=Math.max(0,-(K*G+H)),N=-E*E+G*(G+2*Y)+X;else if(G<=-q)E=Math.max(0,-(-K*Z+H)),G=E>0?-Z:Math.min(Math.max(-Z,-Y),Z),N=-E*E+G*(G+2*Y)+X;else if(G<=q)E=0,G=Math.min(Math.max(-Z,-Y),Z),N=G*(G+2*Y)+X;else E=Math.max(0,-(K*Z+H)),G=E>0?Z:Math.min(Math.max(-Z,-Y),Z),N=-E*E+G*(G+2*Y)+X;else G=K>0?-Z:Z,E=Math.max(0,-(K*G+H)),N=-E*E+G*(G+2*Y)+X;if($)$.copy(this.origin).addScaledVector(this.direction,E);if(W)W.copy(CQ).addScaledVector(e7,G);return N}intersectSphere(J,Q){if(J.radius<0)return null;_9.subVectors(J.center,this.origin);let $=_9.dot(this.direction),W=_9.dot(_9)-$*$,Z=J.radius*J.radius;if(W>Z)return null;let K=Math.sqrt(Z-W),H=$-K,Y=$+K;if(Y<0)return null;if(H<0)return this.at(Y,Q);return this.at(H,Q)}intersectsSphere(J){if(J.radius<0)return!1;return this.distanceSqToPoint(J.center)<=J.radius*J.radius}distanceToPlane(J){let Q=J.normal.dot(this.direction);if(Q===0){if(J.distanceToPoint(this.origin)===0)return 0;return null}let $=-(this.origin.dot(J.normal)+J.constant)/Q;return $>=0?$:null}intersectPlane(J,Q){let $=this.distanceToPlane(J);if($===null)return null;return this.at($,Q)}intersectsPlane(J){let Q=J.distanceToPoint(this.origin);if(Q===0)return!0;if(J.normal.dot(this.direction)*Q<0)return!0;return!1}intersectBox(J,Q){let $,W,Z,K,H,Y,X=1/this.direction.x,U=1/this.direction.y,E=1/this.direction.z,G=this.origin;if(X>=0)$=(J.min.x-G.x)*X,W=(J.max.x-G.x)*X;else $=(J.max.x-G.x)*X,W=(J.min.x-G.x)*X;if(U>=0)Z=(J.min.y-G.y)*U,K=(J.max.y-G.y)*U;else Z=(J.max.y-G.y)*U,K=(J.min.y-G.y)*U;if($>K||Z>W)return null;if(Z>$||isNaN($))$=Z;if(K<W||isNaN(W))W=K;if(E>=0)H=(J.min.z-G.z)*E,Y=(J.max.z-G.z)*E;else H=(J.max.z-G.z)*E,Y=(J.min.z-G.z)*E;if($>Y||H>W)return null;if(H>$||$!==$)$=H;if(Y<W||W!==W)W=Y;if(W<0)return null;return this.at($>=0?$:W,Q)}intersectsBox(J){return this.intersectBox(J,_9)!==null}intersectTriangle(J,Q,$,W,Z){let K=this.origin,H=this.direction,Y=H.x,X=H.y,U=H.z,E=J.x-K.x,G=J.y-K.y,N=J.z-K.z,q=Q.x-K.x,R=Q.y-K.y,B=Q.z-K.z,D=$.x-K.x,F=$.y-K.y,I=$.z-K.z,z=Math.abs(Y),M=Math.abs(X),A=Math.abs(U),P,O,k,T,p,w,b,s,C,a,x,j;if(z>=M&&z>=A)if(k=Y,w=E,C=q,j=D,Y>=0)P=X,O=U,T=G,p=N,b=R,s=B,a=F,x=I;else P=U,O=X,T=N,p=G,b=B,s=R,a=I,x=F;else if(M>=A)if(k=X,w=G,C=R,j=F,X>=0)P=U,O=Y,T=N,p=E,b=B,s=q,a=I,x=D;else P=Y,O=U,T=E,p=N,b=q,s=B,a=D,x=I;else if(k=U,w=N,C=B,j=I,U>=0)P=Y,O=X,T=E,p=G,b=q,s=R,a=D,x=F;else P=X,O=Y,T=G,p=E,b=R,s=q,a=F,x=D;if(k===0)return null;let c=P/k,g=O/k,u=1/k,e=T-c*w,K0=p-g*w,h=b-c*C,i=s-g*C,Q0=a-c*j,Z0=x-g*j,O0=Q0*i-Z0*h,F0=e*Z0-K0*Q0,b0=h*K0-i*e;if(W){if(O0<0||F0<0||b0<0)return null}else if((O0<0||F0<0||b0<0)&&(O0>0||F0>0||b0>0))return null;let C0=O0+F0+b0;if(C0===0)return null;let T0=u*(O0*w+F0*C+b0*j);if(C0>0?T0<0:T0>0)return null;return this.at(T0/C0,Z)}applyMatrix4(J){return this.origin.applyMatrix4(J),this.direction.transformDirection(J),this}equals(J){return J.origin.equals(this.origin)&&J.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class i9 extends j9{constructor(J){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new j0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sJ,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.fog=J.fog,this}}var iW=new JJ,W8=new m$,Q6=new E8,oW=new f,$6=new f,W6=new f,Z6=new f,TQ=new f,K6=new f,aW=new f,H6=new f;class NJ extends DJ{constructor(J=new MJ,Q=new i9){super();this.isMesh=!0,this.type="Mesh",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(J,Q){if(super.copy(J,Q),J.morphTargetInfluences!==void 0)this.morphTargetInfluences=J.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(J.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},J.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let W=Q[$[0]];if(W!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let Z=0,K=W.length;Z<K;Z++){let H=W[Z].name||String(Z);this.morphTargetInfluences.push(0),this.morphTargetDictionary[H]=Z}}}}getVertexPosition(J,Q){let $=this.geometry,W=$.attributes.position,Z=$.morphAttributes.position,K=$.morphTargetsRelative;Q.fromBufferAttribute(W,J);let H=this.morphTargetInfluences;if(Z&&H){K6.set(0,0,0);for(let Y=0,X=Z.length;Y<X;Y++){let U=H[Y],E=Z[Y];if(U===0)continue;if(TQ.fromBufferAttribute(E,J),K)K6.addScaledVector(TQ,U);else K6.addScaledVector(TQ.sub(Q),U)}Q.add(K6)}return Q}intersectsFrustum(J){return J.intersectsObject(this)}raycast(J,Q){let $=this.geometry,W=this.material,Z=this.matrixWorld;if(W===void 0)return;if($.boundingSphere===null)$.computeBoundingSphere();if(Q6.copy($.boundingSphere),Q6.applyMatrix4(Z),W8.copy(J.ray).recast(J.near),Q6.containsPoint(W8.origin)===!1){if(W8.intersectSphere(Q6,oW)===null)return;if(W8.origin.distanceToSquared(oW)>(J.far-J.near)**2)return}if(iW.copy(Z).invert(),W8.copy(J.ray).applyMatrix4(iW),$.boundingBox!==null){if(W8.intersectsBox($.boundingBox)===!1)return}this._computeIntersections(J,Q,W8)}_computeIntersections(J,Q,$){let W,Z=this.geometry,K=this.material,H=Z.index,Y=Z.attributes.position,X=Z.attributes.uv,U=Z.attributes.uv1,E=Z.attributes.normal,G=Z.groups,N=Z.drawRange;if(H!==null)if(Array.isArray(K))for(let q=0,R=G.length;q<R;q++){let B=G[q],D=K[B.materialIndex],F=Math.max(B.start,N.start),I=Math.min(H.count,Math.min(B.start+B.count,N.start+N.count));for(let z=F,M=I;z<M;z+=3){let A=H.getX(z),P=H.getX(z+1),O=H.getX(z+2);if(W=Y6(this,D,J,$,X,U,E,A,P,O),W)W.faceIndex=Math.floor(z/3),W.face.materialIndex=B.materialIndex,Q.push(W)}}else{let q=Math.max(0,N.start),R=Math.min(H.count,N.start+N.count);for(let B=q,D=R;B<D;B+=3){let F=H.getX(B),I=H.getX(B+1),z=H.getX(B+2);if(W=Y6(this,K,J,$,X,U,E,F,I,z),W)W.faceIndex=Math.floor(B/3),Q.push(W)}}else if(Y!==void 0)if(Array.isArray(K))for(let q=0,R=G.length;q<R;q++){let B=G[q],D=K[B.materialIndex],F=Math.max(B.start,N.start),I=Math.min(Y.count,Math.min(B.start+B.count,N.start+N.count));for(let z=F,M=I;z<M;z+=3){let A=z,P=z+1,O=z+2;if(W=Y6(this,D,J,$,X,U,E,A,P,O),W)W.faceIndex=Math.floor(z/3),W.face.materialIndex=B.materialIndex,Q.push(W)}}else{let q=Math.max(0,N.start),R=Math.min(Y.count,N.start+N.count);for(let B=q,D=R;B<D;B+=3){let F=B,I=B+1,z=B+2;if(W=Y6(this,K,J,$,X,U,E,F,I,z),W)W.faceIndex=Math.floor(B/3),Q.push(W)}}}}function eH(J,Q,$,W,Z,K,H,Y){let X;if(Q.side===1)X=W.intersectTriangle(H,K,Z,!0,Y);else X=W.intersectTriangle(Z,K,H,Q.side===0,Y);if(X===null)return null;H6.copy(Y),H6.applyMatrix4(J.matrixWorld);let U=$.ray.origin.distanceTo(H6);if(U<$.near||U>$.far)return null;return{distance:U,point:H6.clone(),object:J}}function Y6(J,Q,$,W,Z,K,H,Y,X,U){J.getVertexPosition(Y,$6),J.getVertexPosition(X,W6),J.getVertexPosition(U,Z6);let E=eH(J,Q,$,W,$6,W6,Z6,aW);if(E){let G=new f;if(nJ.getBarycoord(aW,$6,W6,Z6,G),Z)E.uv=nJ.getInterpolatedAttribute(Z,Y,X,U,G,new G0);if(K)E.uv1=nJ.getInterpolatedAttribute(K,Y,X,U,G,new G0);if(H){if(E.normal=nJ.getInterpolatedAttribute(H,Y,X,U,G,new f),E.normal.dot(W.direction)>0)E.normal.multiplyScalar(-1)}let N={a:Y,b:X,c:U,normal:new f,materialIndex:0};nJ.getNormal($6,W6,Z6,N.normal),E.face=N,E.barycoord=G}return E}class b6 extends wJ{constructor(J=null,Q=1,$=1,W,Z,K,H,Y,X=1003,U=1003,E,G){super(null,K,H,Y,X,U,W,Z,E,G);this.isDataTexture=!0,this.image={data:J,width:Q,height:$},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class O6 extends H9{constructor(J,Q,$,W=1){super(J,Q,$);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=W}copy(J){return super.copy(J),this.meshPerAttribute=J.meshPerAttribute,this}toJSON(){let J=super.toJSON();return J.meshPerAttribute=this.meshPerAttribute,J.isInstancedBufferAttribute=!0,J}}var v8=new JJ,rW=new JJ,X6=[],tW=new S9,JY=new JJ,N7=new NJ,G7=new E8;class s8 extends NJ{constructor(J,Q,$){super(J,Q);this.isInstancedMesh=!0,this.instanceMatrix=new O6(new Float32Array($*16),16),this.instanceColor=null,this.morphTexture=null,this.count=$,this.boundingBox=null,this.boundingSphere=null;for(let W=0;W<$;W++)this.setMatrixAt(W,JY)}computeBoundingBox(){let J=this.geometry,Q=this.count;if(this.boundingBox===null)this.boundingBox=new S9;if(J.boundingBox===null)J.computeBoundingBox();this.boundingBox.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,v8),tW.copy(J.boundingBox).applyMatrix4(v8),this.boundingBox.union(tW)}computeBoundingSphere(){let J=this.geometry,Q=this.count;if(this.boundingSphere===null)this.boundingSphere=new E8;if(J.boundingSphere===null)J.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,v8),G7.copy(J.boundingSphere).applyMatrix4(v8),this.boundingSphere.union(G7)}copy(J,Q){return super.copy(J,Q),this.instanceMatrix.copy(J.instanceMatrix),this.morphTexture=J.morphTexture!==null?J.morphTexture.clone():null,this.instanceColor=J.instanceColor!==null?J.instanceColor.clone():null,this.count=J.count,this.boundingBox=J.boundingBox!==null?J.boundingBox.clone():null,this.boundingSphere=J.boundingSphere!==null?J.boundingSphere.clone():null,this}getColorAt(J,Q){if(this.instanceColor===null)return Q.setRGB(1,1,1);else return Q.fromArray(this.instanceColor.array,J*3)}getMatrixAt(J,Q){return Q.fromArray(this.instanceMatrix.array,J*16)}getMorphAt(J,Q){let $=Q.morphTargetInfluences,W=this.morphTexture.source.data.data,Z=$.length+1,K=J*Z+1;for(let H=0;H<$.length;H++)$[H]=W[K+H]}raycast(J,Q){let $=this.matrixWorld,W=this.count;if(N7.geometry=this.geometry,N7.material=this.material,N7.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(G7.copy(this.boundingSphere),G7.applyMatrix4($),J.ray.intersectsSphere(G7)===!1)return;for(let Z=0;Z<W;Z++){this.getMatrixAt(Z,v8),rW.multiplyMatrices($,v8),N7.matrixWorld=rW,N7.raycast(J,X6);for(let K=0,H=X6.length;K<H;K++){let Y=X6[K];Y.instanceId=Z,Y.object=this,Q.push(Y)}X6.length=0}}setColorAt(J,Q){if(this.instanceColor===null)this.instanceColor=new O6(new Float32Array(this.instanceMatrix.count*3).fill(1),3);return Q.toArray(this.instanceColor.array,J*3),this}setMatrixAt(J,Q){return Q.toArray(this.instanceMatrix.array,J*16),this}setMorphAt(J,Q){let $=Q.morphTargetInfluences,W=$.length+1;if(this.morphTexture===null)this.morphTexture=new b6(new Float32Array(W*this.count),W,this.count,1028,1015);let Z=this.morphTexture.source.data.data,K=0;for(let X=0;X<$.length;X++)K+=$[X];let H=this.geometry.morphTargetsRelative?1:1-K,Y=W*J;return Z[Y]=H,Z.set($,Y+1),this}updateMorphTargets(){}dispose(){if(super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null)this.instanceColor.dispose();if(this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null}}var Z8=new E8,QY=new G0(0.5,0.5),U6=new f;class H8{constructor(J=new q9,Q=new q9,$=new q9,W=new q9,Z=new q9,K=new q9){this.planes=[J,Q,$,W,Z,K]}set(J,Q,$,W,Z,K){let H=this.planes;return H[0].copy(J),H[1].copy(Q),H[2].copy($),H[3].copy(W),H[4].copy(Z),H[5].copy(K),this}copy(J){let Q=this.planes;for(let $=0;$<6;$++)Q[$].copy(J.planes[$]);return this}setFromProjectionMatrix(J,Q=2000,$=!1){let W=this.planes,Z=J.elements,K=Z[0],H=Z[1],Y=Z[2],X=Z[3],U=Z[4],E=Z[5],G=Z[6],N=Z[7],q=Z[8],R=Z[9],B=Z[10],D=Z[11],F=Z[12],I=Z[13],z=Z[14],M=Z[15];if(W[0].setComponents(X-K,N-U,D-q,M-F).normalize(),W[1].setComponents(X+K,N+U,D+q,M+F).normalize(),W[2].setComponents(X+H,N+E,D+R,M+I).normalize(),W[3].setComponents(X-H,N-E,D-R,M-I).normalize(),$)W[4].setComponents(Y,G,B,z).normalize(),W[5].setComponents(X-Y,N-G,D-B,M-z).normalize();else if(W[4].setComponents(X-Y,N-G,D-B,M-z).normalize(),Q===2000)W[5].setComponents(X+Y,N+G,D+B,M+z).normalize();else if(Q===2001)W[5].setComponents(Y,G,B,z).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+Q);return this}intersectsObject(J){if(J.boundingSphere!==void 0){if(J.boundingSphere===null)J.computeBoundingSphere();Z8.copy(J.boundingSphere).applyMatrix4(J.matrixWorld)}else{let Q=J.geometry;if(Q.boundingSphere===null)Q.computeBoundingSphere();Z8.copy(Q.boundingSphere).applyMatrix4(J.matrixWorld)}return this.intersectsSphere(Z8)}intersectsSprite(J){Z8.center.set(0,0,0);let Q=QY.distanceTo(J.center);return Z8.radius=0.7071067811865476+Q,Z8.applyMatrix4(J.matrixWorld),this.intersectsSphere(Z8)}intersectsSphere(J){let Q=this.planes,$=J.center,W=-J.radius;for(let Z=0;Z<6;Z++)if(Q[Z].distanceToPoint($)<W)return!1;return!0}intersectsBox(J){let Q=this.planes;for(let $=0;$<6;$++){let W=Q[$];if(U6.x=W.normal.x>0?J.max.x:J.min.x,U6.y=W.normal.y>0?J.max.y:J.min.y,U6.z=W.normal.z>0?J.max.z:J.min.z,W.distanceToPoint(U6)<0)return!1}return!0}containsPoint(J){let Q=this.planes;for(let $=0;$<6;$++)if(Q[$].distanceToPoint(J)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}var eW=new JJ;class h6{constructor(){this.coordinateSystem=2000,this._frustums=[],this._count=0}setFromArrayCamera(J){let Q=J.cameras,$=this._frustums;for(let W=0;W<Q.length;W++){let Z=Q[W];if(eW.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),$[W]===void 0)$[W]=new H8;$[W].setFromProjectionMatrix(eW,Z.coordinateSystem,Z.reversedDepth)}return this._count=Q.length,this}getFrustum(J){return this._frustums[J]}intersectsObject(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsObject(J))return!0;return!1}intersectsSprite(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSprite(J))return!0;return!1}intersectsSphere(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSphere(J))return!0;return!1}intersectsBox(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsBox(J))return!0;return!1}containsPoint(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].containsPoint(J))return!0;return!1}copy(J){this.coordinateSystem=J.coordinateSystem;let Q=this._frustums,$=J._frustums;for(let W=0;W<J._count;W++){if(Q[W]===void 0)Q[W]=new H8;Q[W].copy($[W])}return this._count=J._count,this}clone(){return new h6().copy(this)}}class x6 extends wJ{constructor(J=[],Q=301,$,W,Z,K,H,Y,X,U){super(J,Q,$,W,Z,K,H,Y,X,U);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(J){this.image=J}}class g6 extends wJ{constructor(J,Q,$,W,Z,K,H,Y,X){super(J,Q,$,W,Z,K,H,Y,X);this.isCanvasTexture=!0,this.needsUpdate=!0}}class o9 extends wJ{constructor(J,Q,$=1014,W,Z,K,H=1003,Y=1003,X,U=1026,E=1){if(U!==1026&&U!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let G={width:J,height:Q,depth:E};super(G,W,Z,K,H,Y,U,$,X);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(J){return super.copy(J),this.source=new C7(Object.assign({},J.image)),this.compareFunction=J.compareFunction,this}toJSON(J){let Q=super.toJSON(J);return Q.compareFunction=this.compareFunction,Q}}class p6 extends o9{constructor(J,Q=1014,$=301,W,Z,K=1003,H=1003,Y,X=1026){let U={width:J,height:J,depth:1},E=[U,U,U,U,U,U];super(J,J,Q,$,W,Z,K,H,Y,X);this.image=E,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(J){this.image=J}}class m6 extends wJ{constructor(J=null){super();this.sourceTexture=J,this.isExternalTexture=!0}copy(J){return super.copy(J),this.sourceTexture=J.sourceTexture,this}}class SJ extends MJ{constructor(J=1,Q=1,$=1,W=1,Z=1,K=1){super();this.type="BoxGeometry",this.parameters={width:J,height:Q,depth:$,widthSegments:W,heightSegments:Z,depthSegments:K};let H=this;W=Math.floor(W),Z=Math.floor(Z),K=Math.floor(K);let Y=[],X=[],U=[],E=[],G=0,N=0;q("z","y","x",-1,-1,$,Q,J,K,Z,0),q("z","y","x",1,-1,$,Q,-J,K,Z,1),q("x","z","y",1,1,J,$,Q,W,K,2),q("x","z","y",1,-1,J,$,-Q,W,K,3),q("x","y","z",1,-1,J,Q,$,W,Z,4),q("x","y","z",-1,-1,J,Q,-$,W,Z,5),this.setIndex(Y),this.setAttribute("position",new u0(X,3)),this.setAttribute("normal",new u0(U,3)),this.setAttribute("uv",new u0(E,2));function q(R,B,D,F,I,z,M,A,P,O,k){let T=z/P,p=M/O,w=z/2,b=M/2,s=A/2,C=P+1,a=O+1,x=0,j=0,c=new f;for(let g=0;g<a;g++){let u=g*p-b;for(let e=0;e<C;e++){let K0=e*T-w;c[R]=K0*F,c[B]=u*I,c[D]=s,X.push(c.x,c.y,c.z),c[R]=0,c[B]=0,c[D]=A>0?1:-1,U.push(c.x,c.y,c.z),E.push(e/P),E.push(1-g/O),x+=1}}for(let g=0;g<O;g++)for(let u=0;u<P;u++){let e=G+u+C*g,K0=G+u+C*(g+1),h=G+(u+1)+C*(g+1),i=G+(u+1)+C*g;Y.push(e,K0,i),Y.push(K0,h,i),j+=6}H.addGroup(N,j,k),N+=j,G+=x}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new SJ(J.width,J.height,J.depth,J.widthSegments,J.heightSegments,J.depthSegments)}}class a9 extends MJ{constructor(J=1,Q=1,$=4,W=8,Z=1){super();this.type="CapsuleGeometry",this.parameters={radius:J,height:Q,capSegments:$,radialSegments:W,heightSegments:Z},Q=Math.max(0,Q),$=Math.max(1,Math.floor($)),W=Math.max(3,Math.floor(W)),Z=Math.max(1,Math.floor(Z));let K=[],H=[],Y=[],X=[],U=Q/2,E=Math.PI/2*J,G=Q,N=2*E+G,q=$*2+Z,R=W+1,B=new f,D=new f;for(let F=0;F<=q;F++){let I=0,z=0,M=0,A=0;if(F<=$){let k=F/$,T=k*Math.PI/2;z=-U-J*Math.cos(T),M=J*Math.sin(T),A=-J*Math.cos(T),I=k*E}else if(F<=$+Z){let k=(F-$)/Z;z=-U+k*Q,M=J,A=0,I=E+k*G}else{let k=(F-$-Z)/$,T=k*Math.PI/2;z=U+J*Math.sin(T),M=J*Math.cos(T),A=J*Math.sin(T),I=E+G+k*E}let P=Math.max(0,Math.min(1,I/N)),O=0;if(F===0)O=0.5/W;else if(F===q)O=-0.5/W;for(let k=0;k<=W;k++){let T=k/W,p=T*Math.PI*2,w=Math.sin(p),b=Math.cos(p);D.x=-M*b,D.y=z,D.z=M*w,H.push(D.x,D.y,D.z),B.set(-M*b,A,M*w),B.normalize(),Y.push(B.x,B.y,B.z),X.push(T+O,P)}if(F>0){let k=(F-1)*R;for(let T=0;T<W;T++){let p=k+T,w=k+T+1,b=F*R+T,s=F*R+T+1;K.push(p,w,b),K.push(w,s,b)}}}this.setIndex(K),this.setAttribute("position",new u0(H,3)),this.setAttribute("normal",new u0(Y,3)),this.setAttribute("uv",new u0(X,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new a9(J.radius,J.height,J.capSegments,J.radialSegments,J.heightSegments)}}class q8 extends MJ{constructor(J=1,Q=32,$=0,W=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:J,segments:Q,thetaStart:$,thetaLength:W},Q=Math.max(3,Q);let Z=[],K=[],H=[],Y=[],X=new f,U=new G0;K.push(0,0,0),H.push(0,0,1),Y.push(0.5,0.5);for(let E=0,G=3;E<=Q;E++,G+=3){let N=$+E/Q*W;X.x=J*Math.cos(N),X.y=J*Math.sin(N),K.push(X.x,X.y,X.z),H.push(0,0,1),U.x=(K[G]/J+1)/2,U.y=(K[G+1]/J+1)/2,Y.push(U.x,U.y)}for(let E=1;E<=Q;E++)Z.push(E,E+1,0);this.setIndex(Z),this.setAttribute("position",new u0(K,3)),this.setAttribute("normal",new u0(H,3)),this.setAttribute("uv",new u0(Y,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new q8(J.radius,J.segments,J.thetaStart,J.thetaLength)}}class v9 extends MJ{constructor(J=1,Q=1,$=1,W=32,Z=1,K=!1,H=0,Y=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:J,radiusBottom:Q,height:$,radialSegments:W,heightSegments:Z,openEnded:K,thetaStart:H,thetaLength:Y};let X=this;W=Math.floor(W),Z=Math.floor(Z);let U=[],E=[],G=[],N=[],q=0,R=[],B=$/2,D=0;if(F(),K===!1){if(J>0)I(!0);if(Q>0)I(!1)}this.setIndex(U),this.setAttribute("position",new u0(E,3)),this.setAttribute("normal",new u0(G,3)),this.setAttribute("uv",new u0(N,2));function F(){let z=new f,M=new f,A=0,P=(Q-J)/$;for(let O=0;O<=Z;O++){let k=[],T=O/Z,p=T*(Q-J)+J;for(let w=0;w<=W;w++){let b=w/W,s=b*Y+H,C=Math.sin(s),a=Math.cos(s);M.x=p*C,M.y=-T*$+B,M.z=p*a,E.push(M.x,M.y,M.z),z.set(C,P,a).normalize(),G.push(z.x,z.y,z.z),N.push(b,1-T),k.push(q++)}R.push(k)}for(let O=0;O<W;O++)for(let k=0;k<Z;k++){let T=R[k][O],p=R[k+1][O],w=R[k+1][O+1],b=R[k][O+1];if(J>0||k!==0)U.push(T,p,b),A+=3;if(Q>0||k!==Z-1)U.push(p,w,b),A+=3}X.addGroup(D,A,0),D+=A}function I(z){let M=q,A=new G0,P=new f,O=0,k=z===!0?J:Q,T=z===!0?1:-1;for(let w=1;w<=W;w++)E.push(0,B*T,0),G.push(0,T,0),N.push(0.5,0.5),q++;let p=q;for(let w=0;w<=W;w++){let s=w/W*Y+H,C=Math.cos(s),a=Math.sin(s);P.x=k*a,P.y=B*T,P.z=k*C,E.push(P.x,P.y,P.z),G.push(0,T,0),A.x=C*0.5+0.5,A.y=a*0.5*T+0.5,N.push(A.x,A.y),q++}for(let w=0;w<W;w++){let b=M+w,s=p+w;if(z===!0)U.push(s,s+1,b);else U.push(s+1,s,b);O+=3}X.addGroup(D,O,z===!0?1:2),D+=O}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new v9(J.radiusTop,J.radiusBottom,J.height,J.radialSegments,J.heightSegments,J.openEnded,J.thetaStart,J.thetaLength)}}class eJ{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){y0("Curve: .getPoint() not implemented.")}getPointAt(J,Q){let $=this.getUtoTmapping(J);return this.getPoint($,Q)}getPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));return Q}getSpacedPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPointAt($/J));return Q}getLength(){let J=this.getLengths();return J[J.length-1]}getLengths(J=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===J+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let Q=[],$,W=this.getPoint(0),Z=0;Q.push(0);for(let K=1;K<=J;K++)$=this.getPoint(K/J),Z+=$.distanceTo(W),Q.push(Z),W=$;return this.cacheArcLengths=Q,Q}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(J,Q=null){let $=this.getLengths(),W=0,Z=$.length,K;if(Q)K=Q;else K=J*$[Z-1];let H=0,Y=Z-1,X;while(H<=Y)if(W=Math.floor(H+(Y-H)/2),X=$[W]-K,X<0)H=W+1;else if(X>0)Y=W-1;else{Y=W;break}if(W=Y,$[W]===K)return W/(Z-1);let U=$[W],G=$[W+1]-U,N=(K-U)/G;return(W+N)/(Z-1)}getTangent(J,Q){let W=J-0.0001,Z=J+0.0001;if(W<0)W=0;if(Z>1)Z=1;let K=this.getPoint(W),H=this.getPoint(Z),Y=Q||(K.isVector2?new G0:new f);return Y.copy(H).sub(K).normalize(),Y}getTangentAt(J,Q){let $=this.getUtoTmapping(J);return this.getTangent($,Q)}computeFrenetFrames(J,Q=!1){let $=new f,W=[],Z=[],K=[],H=new f,Y=new JJ;for(let N=0;N<=J;N++){let q=N/J;W[N]=this.getTangentAt(q,new f)}Z[0]=new f,K[0]=new f;let X=Number.MAX_VALUE,U=Math.abs(W[0].x),E=Math.abs(W[0].y),G=Math.abs(W[0].z);if(U<=X)X=U,$.set(1,0,0);if(E<=X)X=E,$.set(0,1,0);if(G<=X)$.set(0,0,1);H.crossVectors(W[0],$).normalize(),Z[0].crossVectors(W[0],H),K[0].crossVectors(W[0],Z[0]);for(let N=1;N<=J;N++){if(Z[N]=Z[N-1].clone(),K[N]=K[N-1].clone(),H.crossVectors(W[N-1],W[N]),H.length()>Number.EPSILON){H.normalize();let q=Math.acos(d0(W[N-1].dot(W[N]),-1,1));Z[N].applyMatrix4(Y.makeRotationAxis(H,q))}K[N].crossVectors(W[N],Z[N])}if(Q===!0){let N=Math.acos(d0(Z[0].dot(Z[J]),-1,1));if(N/=J,W[0].dot(H.crossVectors(Z[0],Z[J]))>0)N=-N;for(let q=1;q<=J;q++)Z[q].applyMatrix4(Y.makeRotationAxis(W[q],N*q)),K[q].crossVectors(W[q],Z[q])}return{tangents:W,normals:Z,binormals:K}}clone(){return new this.constructor().copy(this)}copy(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let J={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return J.arcLengthDivisions=this.arcLengthDivisions,J.type=this.type,J}fromJSON(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}}class S7 extends eJ{constructor(J=0,Q=0,$=1,W=1,Z=0,K=Math.PI*2,H=!1,Y=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=J,this.aY=Q,this.xRadius=$,this.yRadius=W,this.aStartAngle=Z,this.aEndAngle=K,this.aClockwise=H,this.aRotation=Y}getPoint(J,Q=new G0){let $=Q,W=Math.PI*2,Z=this.aEndAngle-this.aStartAngle,K=Math.abs(Z)<Number.EPSILON;while(Z<0)Z+=W;while(Z>W)Z-=W;if(Z<Number.EPSILON)if(K)Z=0;else Z=W;if(this.aClockwise===!0&&!K)if(Z===W)Z=-W;else Z=Z-W;let H=this.aStartAngle+J*Z,Y=this.aX+this.xRadius*Math.cos(H),X=this.aY+this.yRadius*Math.sin(H);if(this.aRotation!==0){let U=Math.cos(this.aRotation),E=Math.sin(this.aRotation),G=Y-this.aX,N=X-this.aY;Y=G*U-N*E+this.aX,X=G*E+N*U+this.aY}return $.set(Y,X)}copy(J){return super.copy(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}toJSON(){let J=super.toJSON();return J.aX=this.aX,J.aY=this.aY,J.xRadius=this.xRadius,J.yRadius=this.yRadius,J.aStartAngle=this.aStartAngle,J.aEndAngle=this.aEndAngle,J.aClockwise=this.aClockwise,J.aRotation=this.aRotation,J}fromJSON(J){return super.fromJSON(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}}class l$ extends S7{constructor(J,Q,$,W,Z,K){super(J,Q,$,$,W,Z,K);this.isArcCurve=!0,this.type="ArcCurve"}}function d$(){let J=0,Q=0,$=0,W=0;function Z(K,H,Y,X){J=K,Q=Y,$=-3*K+3*H-2*Y-X,W=2*K-2*H+Y+X}return{initCatmullRom:function(K,H,Y,X,U){Z(H,Y,U*(Y-K),U*(X-H))},initNonuniformCatmullRom:function(K,H,Y,X,U,E,G){let N=(H-K)/U-(Y-K)/(U+E)+(Y-H)/E,q=(Y-H)/E-(X-H)/(E+G)+(X-Y)/G;N*=E,q*=E,Z(H,Y,N,q)},calc:function(K){let H=K*K,Y=H*K;return J+Q*K+$*H+W*Y}}}var JZ=new f,QZ=new f,wQ=new d$,SQ=new d$,jQ=new d$;class u$ extends eJ{constructor(J=[],Q=!1,$="centripetal",W=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=J,this.closed=Q,this.curveType=$,this.tension=W}getPoint(J,Q=new f){let $=Q,W=this.points,Z=W.length,K=(Z-(this.closed?0:1))*J,H=Math.floor(K),Y=K-H;if(this.closed)H+=H>0?0:(Math.floor(Math.abs(H)/Z)+1)*Z;else if(Y===0&&H===Z-1)H=Z-2,Y=1;let X,U;if(this.closed||H>0)X=W[(H-1)%Z];else QZ.subVectors(W[0],W[1]).add(W[0]),X=QZ;let E=W[H%Z],G=W[(H+1)%Z];if(this.closed||H+2<Z)U=W[(H+2)%Z];else JZ.subVectors(W[Z-1],W[Z-2]).add(W[Z-1]),U=JZ;if(this.curveType==="centripetal"||this.curveType==="chordal"){let N=this.curveType==="chordal"?0.5:0.25,q=Math.pow(X.distanceToSquared(E),N),R=Math.pow(E.distanceToSquared(G),N),B=Math.pow(G.distanceToSquared(U),N);if(R<0.0001)R=1;if(q<0.0001)q=R;if(B<0.0001)B=R;wQ.initNonuniformCatmullRom(X.x,E.x,G.x,U.x,q,R,B),SQ.initNonuniformCatmullRom(X.y,E.y,G.y,U.y,q,R,B),jQ.initNonuniformCatmullRom(X.z,E.z,G.z,U.z,q,R,B)}else if(this.curveType==="catmullrom")wQ.initCatmullRom(X.x,E.x,G.x,U.x,this.tension),SQ.initCatmullRom(X.y,E.y,G.y,U.y,this.tension),jQ.initCatmullRom(X.z,E.z,G.z,U.z,this.tension);return $.set(wQ.calc(Y),SQ.calc(Y),jQ.calc(Y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(W.clone())}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let W=this.points[Q];J.points.push(W.toArray())}return J.closed=this.closed,J.curveType=this.curveType,J.tension=this.tension,J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(new f().fromArray(W))}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}}function $Z(J,Q,$,W,Z){let K=(W-Q)*0.5,H=(Z-$)*0.5,Y=J*J,X=J*Y;return(2*$-2*W+K+H)*X+(-3*$+3*W-2*K-H)*Y+K*J+$}function $Y(J,Q){let $=1-J;return $*$*Q}function WY(J,Q){return 2*(1-J)*J*Q}function ZY(J,Q){return J*J*Q}function q7(J,Q,$,W){return $Y(J,Q)+WY(J,$)+ZY(J,W)}function KY(J,Q){let $=1-J;return $*$*$*Q}function HY(J,Q){let $=1-J;return 3*$*$*J*Q}function YY(J,Q){return 3*(1-J)*J*J*Q}function XY(J,Q){return J*J*J*Q}function F7(J,Q,$,W,Z){return KY(J,Q)+HY(J,$)+YY(J,W)+XY(J,Z)}class l6 extends eJ{constructor(J=new G0,Q=new G0,$=new G0,W=new G0){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=J,this.v1=Q,this.v2=$,this.v3=W}getPoint(J,Q=new G0){let $=Q,W=this.v0,Z=this.v1,K=this.v2,H=this.v3;return $.set(F7(J,W.x,Z.x,K.x,H.x),F7(J,W.y,Z.y,K.y,H.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class c$ extends eJ{constructor(J=new f,Q=new f,$=new f,W=new f){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=J,this.v1=Q,this.v2=$,this.v3=W}getPoint(J,Q=new f){let $=Q,W=this.v0,Z=this.v1,K=this.v2,H=this.v3;return $.set(F7(J,W.x,Z.x,K.x,H.x),F7(J,W.y,Z.y,K.y,H.y),F7(J,W.z,Z.z,K.z,H.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class d6 extends eJ{constructor(J=new G0,Q=new G0){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=J,this.v2=Q}getPoint(J,Q=new G0){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new G0){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class n$ extends eJ{constructor(J=new f,Q=new f){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=J,this.v2=Q}getPoint(J,Q=new f){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new f){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class u6 extends eJ{constructor(J=new G0,Q=new G0,$=new G0){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new G0){let $=Q,W=this.v0,Z=this.v1,K=this.v2;return $.set(q7(J,W.x,Z.x,K.x),q7(J,W.y,Z.y,K.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class s$ extends eJ{constructor(J=new f,Q=new f,$=new f){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new f){let $=Q,W=this.v0,Z=this.v1,K=this.v2;return $.set(q7(J,W.x,Z.x,K.x),q7(J,W.y,Z.y,K.y),q7(J,W.z,Z.z,K.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class c6 extends eJ{constructor(J=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=J}getPoint(J,Q=new G0){let $=Q,W=this.points,Z=(W.length-1)*J,K=Math.floor(Z),H=Z-K,Y=W[K===0?K:K-1],X=W[K],U=W[K>W.length-2?W.length-1:K+1],E=W[K>W.length-3?W.length-1:K+2];return $.set($Z(H,Y.x,X.x,U.x,E.x),$Z(H,Y.y,X.y,U.y,E.y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(W.clone())}return this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let W=this.points[Q];J.points.push(W.toArray())}return J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let W=J.points[Q];this.points.push(new G0().fromArray(W))}return this}}var WZ=Object.freeze({__proto__:null,ArcCurve:l$,CatmullRomCurve3:u$,CubicBezierCurve:l6,CubicBezierCurve3:c$,EllipseCurve:S7,LineCurve:d6,LineCurve3:n$,QuadraticBezierCurve:u6,QuadraticBezierCurve3:s$,SplineCurve:c6});class i$ extends eJ{constructor(){super();this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(J){this.curves.push(J)}closePath(){let J=this.curves[0].getPoint(0),Q=this.curves[this.curves.length-1].getPoint(1);if(!J.equals(Q)){let $=J.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new WZ[$](Q,J))}return this}getPoint(J,Q){let $=J*this.getLength(),W=this.getCurveLengths(),Z=0;while(Z<W.length){if(W[Z]>=$){let K=W[Z]-$,H=this.curves[Z],Y=H.getLength(),X=Y===0?0:1-K/Y;return H.getPointAt(X,Q)}Z++}return null}getLength(){let J=this.getCurveLengths();return J[J.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let J=[],Q=0;for(let $=0,W=this.curves.length;$<W;$++)Q+=this.curves[$].getLength(),J.push(Q);return this.cacheLengths=J,J}getSpacedPoints(J=40){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));if(this.autoClose)Q.push(Q[0]);return Q}getPoints(J=12){let Q=[],$;for(let W=0,Z=this.curves;W<Z.length;W++){let K=Z[W],H=K.isEllipseCurve?J*2:K.isLineCurve||K.isLineCurve3?1:K.isSplineCurve?J*K.points.length:J,Y=K.getPoints(H);for(let X=0;X<Y.length;X++){let U=Y[X];if($&&$.equals(U))continue;Q.push(U),$=U}}if(this.autoClose&&Q.length>1&&!Q[Q.length-1].equals(Q[0]))Q.push(Q[0]);return Q}copy(J){super.copy(J),this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let W=J.curves[Q];this.curves.push(W.clone())}return this.autoClose=J.autoClose,this.cacheLengths=null,this}toJSON(){let J=super.toJSON();J.autoClose=this.autoClose,J.curves=[];for(let Q=0,$=this.curves.length;Q<$;Q++){let W=this.curves[Q];J.curves.push(W.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.autoClose=J.autoClose,this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let W=J.curves[Q];this.curves.push(new WZ[W.type]().fromJSON(W))}return this.cacheLengths=null,this}}class R6 extends i${constructor(J){super();if(this.type="Path",this.currentPoint=new G0,J)this.setFromPoints(J)}setFromPoints(J){this.moveTo(J[0].x,J[0].y);for(let Q=1,$=J.length;Q<$;Q++)this.lineTo(J[Q].x,J[Q].y);return this}moveTo(J,Q){return this.currentPoint.set(J,Q),this}lineTo(J,Q){let $=new d6(this.currentPoint.clone(),new G0(J,Q));return this.curves.push($),this.currentPoint.set(J,Q),this}quadraticCurveTo(J,Q,$,W){let Z=new u6(this.currentPoint.clone(),new G0(J,Q),new G0($,W));return this.curves.push(Z),this.currentPoint.set($,W),this}bezierCurveTo(J,Q,$,W,Z,K){let H=new l6(this.currentPoint.clone(),new G0(J,Q),new G0($,W),new G0(Z,K));return this.curves.push(H),this.currentPoint.set(Z,K),this}splineThru(J){let Q=[this.currentPoint.clone()].concat(J),$=new c6(Q);return this.curves.push($),this.currentPoint.copy(J[J.length-1]),this}arc(J,Q,$,W,Z,K){let H=this.currentPoint.x,Y=this.currentPoint.y;return this.absarc(J+H,Q+Y,$,W,Z,K),this}absarc(J,Q,$,W,Z,K){return this.absellipse(J,Q,$,$,W,Z,K),this}ellipse(J,Q,$,W,Z,K,H,Y){let X=this.currentPoint.x,U=this.currentPoint.y;return this.absellipse(J+X,Q+U,$,W,Z,K,H,Y),this}absellipse(J,Q,$,W,Z,K,H,Y){let X=new S7(J,Q,$,W,Z,K,H,Y);if(this.curves.length>0){let E=X.getPoint(0);if(!E.equals(this.currentPoint))this.lineTo(E.x,E.y)}this.curves.push(X);let U=X.getPoint(1);return this.currentPoint.copy(U),this}copy(J){return super.copy(J),this.currentPoint.copy(J.currentPoint),this}toJSON(){let J=super.toJSON();return J.currentPoint=this.currentPoint.toArray(),J}fromJSON(J){return super.fromJSON(J),this.currentPoint.fromArray(J.currentPoint),this}}class j7 extends R6{constructor(J){super(J);this.uuid=s9(),this.type="Shape",this.holes=[]}getPointsHoles(J){let Q=[];for(let $=0,W=this.holes.length;$<W;$++)Q[$]=this.holes[$].getPoints(J);return Q}extractPoints(J){return{shape:this.getPoints(J),holes:this.getPointsHoles(J)}}copy(J){super.copy(J),this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let W=J.holes[Q];this.holes.push(W.clone())}return this}toJSON(){let J=super.toJSON();J.uuid=this.uuid,J.holes=[];for(let Q=0,$=this.holes.length;Q<$;Q++){let W=this.holes[Q];J.holes.push(W.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.uuid=J.uuid,this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let W=J.holes[Q];this.holes.push(new R6().fromJSON(W))}return this}}function UY(J,Q,$=2){let W=Q&&Q.length,Z=W?Q[0]*$:J.length,K=RK(J,0,Z,$,!0),H=[];if(!K||K.next===K.prev)return H;let Y,X,U;if(W)K=FY(J,Q,K,$);if(J.length>80*$){Y=J[0],X=J[1];let E=Y,G=X;for(let N=$;N<Z;N+=$){let q=J[N],R=J[N+1];if(q<Y)Y=q;if(R<X)X=R;if(q>E)E=q;if(R>G)G=R}U=Math.max(E-Y,G-X),U=U!==0?32767/U:0}return M7(K,H,$,Y,X,U,0),H}function RK(J,Q,$,W,Z){let K;if(Z===AY(J,Q,$,W)>0)for(let H=Q;H<$;H+=W)K=ZZ(H/W|0,J[H],J[H+1],K);else for(let H=$-W;H>=Q;H-=W)K=ZZ(H/W|0,J[H],J[H+1],K);if(K&&p8(K,K.next))V7(K),K=K.next;return K}function Y8(J,Q){if(!J)return J;if(!Q)Q=J;let $=J,W;do if(W=!1,!$.steiner&&(p8($,$.next)||EJ($.prev,$,$.next)===0)){if(V7($),$=Q=$.prev,$===$.next)break;W=!0}else $=$.next;while(W||$!==Q);return Q}function M7(J,Q,$,W,Z,K,H){if(!J)return;if(!H&&K)LY(J,W,Z,K);let Y=J;while(J.prev!==J.next){let{prev:X,next:U}=J;if(K?GY(J,W,Z,K):NY(J)){Q.push(X.i,J.i,U.i),V7(J),J=U.next,Y=U.next;continue}if(J=U,J===Y){if(!H)M7(Y8(J),Q,$,W,Z,K,1);else if(H===1)J=EY(Y8(J),Q),M7(J,Q,$,W,Z,K,2);else if(H===2)qY(J,Q,$,W,Z,K);break}}}function NY(J){let Q=J.prev,$=J,W=J.next;if(EJ(Q,$,W)>=0)return!1;let Z=Q.x,K=$.x,H=W.x,Y=Q.y,X=$.y,U=W.y,E=Math.min(Z,K,H),G=Math.min(Y,X,U),N=Math.max(Z,K,H),q=Math.max(Y,X,U),R=W.next;while(R!==Q){if(R.x>=E&&R.x<=N&&R.y>=G&&R.y<=q&&E7(Z,Y,K,X,H,U,R.x,R.y)&&EJ(R.prev,R,R.next)>=0)return!1;R=R.next}return!0}function GY(J,Q,$,W){let Z=J.prev,K=J,H=J.next;if(EJ(Z,K,H)>=0)return!1;let Y=Z.x,X=K.x,U=H.x,E=Z.y,G=K.y,N=H.y,q=Math.min(Y,X,U),R=Math.min(E,G,N),B=Math.max(Y,X,U),D=Math.max(E,G,N),F=yQ(q,R,Q,$,W),I=yQ(B,D,Q,$,W),z=J.prevZ,M=J.nextZ;while(z&&z.z>=F&&M&&M.z<=I){if(z.x>=q&&z.x<=B&&z.y>=R&&z.y<=D&&z!==Z&&z!==H&&E7(Y,E,X,G,U,N,z.x,z.y)&&EJ(z.prev,z,z.next)>=0)return!1;if(z=z.prevZ,M.x>=q&&M.x<=B&&M.y>=R&&M.y<=D&&M!==Z&&M!==H&&E7(Y,E,X,G,U,N,M.x,M.y)&&EJ(M.prev,M,M.next)>=0)return!1;M=M.nextZ}while(z&&z.z>=F){if(z.x>=q&&z.x<=B&&z.y>=R&&z.y<=D&&z!==Z&&z!==H&&E7(Y,E,X,G,U,N,z.x,z.y)&&EJ(z.prev,z,z.next)>=0)return!1;z=z.prevZ}while(M&&M.z<=I){if(M.x>=q&&M.x<=B&&M.y>=R&&M.y<=D&&M!==Z&&M!==H&&E7(Y,E,X,G,U,N,M.x,M.y)&&EJ(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function EY(J,Q){let $=J;do{let W=$.prev,Z=$.next.next;if(!p8(W,Z)&&LK(W,$,$.next,Z)&&L7(W,Z)&&L7(Z,W))Q.push(W.i,$.i,Z.i),V7($),V7($.next),$=J=Z;$=$.next}while($!==J);return Y8($)}function qY(J,Q,$,W,Z,K){let H=J;do{let Y=H.next.next;while(Y!==H.prev){if(H.i!==Y.i&&BY(H,Y)){let X=VK(H,Y);H=Y8(H,H.next),X=Y8(X,X.next),M7(H,Q,$,W,Z,K,0),M7(X,Q,$,W,Z,K,0);return}Y=Y.next}H=H.next}while(H!==J)}function FY(J,Q,$,W){let Z=[];for(let K=0,H=Q.length;K<H;K++){let Y=Q[K]*W,X=K<H-1?Q[K+1]*W:J.length,U=RK(J,Y,X,W,!1);if(U===U.next)U.steiner=!0;Z.push(kY(U))}Z.sort(DY);for(let K=0;K<Z.length;K++)$=OY(Z[K],$);return $}function DY(J,Q){let $=J.x-Q.x;if($===0){if($=J.y-Q.y,$===0){let W=(J.next.y-J.y)/(J.next.x-J.x),Z=(Q.next.y-Q.y)/(Q.next.x-Q.x);$=W-Z}}return $}function OY(J,Q){let $=RY(J,Q);if(!$)return Q;let W=VK($,J);return Y8(W,W.next),Y8($,$.next)}function RY(J,Q){let $=Q,W=J.x,Z=J.y,K=-1/0,H;if(p8(J,$))return $;do{if(p8(J,$.next))return $.next;else if(Z<=$.y&&Z>=$.next.y&&$.next.y!==$.y){let G=$.x+(Z-$.y)*($.next.x-$.x)/($.next.y-$.y);if(G<=W&&G>K){if(K=G,H=$.x<$.next.x?$:$.next,G===W)return H}}$=$.next}while($!==Q);if(!H)return null;let Y=H,X=H.x,U=H.y,E=1/0;$=H;do{if(W>=$.x&&$.x>=X&&W!==$.x&&MK(Z<U?W:K,Z,X,U,Z<U?K:W,Z,$.x,$.y)){let G=Math.abs(Z-$.y)/(W-$.x);if(L7($,J)&&(G<E||G===E&&($.x>H.x||$.x===H.x&&MY(H,$))))H=$,E=G}$=$.next}while($!==Y);return H}function MY(J,Q){return EJ(J.prev,J,Q.prev)<0&&EJ(Q.next,J,J.next)<0}function LY(J,Q,$,W){let Z=J;do{if(Z.z===0)Z.z=yQ(Z.x,Z.y,Q,$,W);Z.prevZ=Z.prev,Z.nextZ=Z.next,Z=Z.next}while(Z!==J);Z.prevZ.nextZ=null,Z.prevZ=null,VY(Z)}function VY(J){let Q,$=1;do{let W=J,Z;J=null;let K=null;Q=0;while(W){Q++;let H=W,Y=0;for(let U=0;U<$;U++)if(Y++,H=H.nextZ,!H)break;let X=$;while(Y>0||X>0&&H){if(Y!==0&&(X===0||!H||W.z<=H.z))Z=W,W=W.nextZ,Y--;else Z=H,H=H.nextZ,X--;if(K)K.nextZ=Z;else J=Z;Z.prevZ=K,K=Z}W=H}K.nextZ=null,$*=2}while(Q>1);return J}function yQ(J,Q,$,W,Z){return J=(J-$)*Z|0,Q=(Q-W)*Z|0,J=(J|J<<8)&16711935,J=(J|J<<4)&252645135,J=(J|J<<2)&858993459,J=(J|J<<1)&1431655765,Q=(Q|Q<<8)&16711935,Q=(Q|Q<<4)&252645135,Q=(Q|Q<<2)&858993459,Q=(Q|Q<<1)&1431655765,J|Q<<1}function kY(J){let Q=J,$=J;do{if(Q.x<$.x||Q.x===$.x&&Q.y<$.y)$=Q;Q=Q.next}while(Q!==J);return $}function MK(J,Q,$,W,Z,K,H,Y){return(Z-H)*(Q-Y)>=(J-H)*(K-Y)&&(J-H)*(W-Y)>=($-H)*(Q-Y)&&($-H)*(K-Y)>=(Z-H)*(W-Y)}function E7(J,Q,$,W,Z,K,H,Y){return!(J===H&&Q===Y)&&MK(J,Q,$,W,Z,K,H,Y)}function BY(J,Q){return J.next.i!==Q.i&&J.prev.i!==Q.i&&!zY(J,Q)&&(L7(J,Q)&&L7(Q,J)&&IY(J,Q)&&(EJ(J.prev,J,Q.prev)||EJ(J,Q.prev,Q))||p8(J,Q)&&EJ(J.prev,J,J.next)>0&&EJ(Q.prev,Q,Q.next)>0)}function EJ(J,Q,$){return(Q.y-J.y)*($.x-Q.x)-(Q.x-J.x)*($.y-Q.y)}function p8(J,Q){return J.x===Q.x&&J.y===Q.y}function LK(J,Q,$,W){let Z=G6(EJ(J,Q,$)),K=G6(EJ(J,Q,W)),H=G6(EJ($,W,J)),Y=G6(EJ($,W,Q));if(Z!==K&&H!==Y)return!0;if(Z===0&&N6(J,$,Q))return!0;if(K===0&&N6(J,W,Q))return!0;if(H===0&&N6($,J,W))return!0;if(Y===0&&N6($,Q,W))return!0;return!1}function N6(J,Q,$){return Q.x<=Math.max(J.x,$.x)&&Q.x>=Math.min(J.x,$.x)&&Q.y<=Math.max(J.y,$.y)&&Q.y>=Math.min(J.y,$.y)}function G6(J){return J>0?1:J<0?-1:0}function zY(J,Q){let $=J;do{if($.i!==J.i&&$.next.i!==J.i&&$.i!==Q.i&&$.next.i!==Q.i&&LK($,$.next,J,Q))return!0;$=$.next}while($!==J);return!1}function L7(J,Q){return EJ(J.prev,J,J.next)<0?EJ(J,Q,J.next)>=0&&EJ(J,J.prev,Q)>=0:EJ(J,Q,J.prev)<0||EJ(J,J.next,Q)<0}function IY(J,Q){let $=J,W=!1,Z=(J.x+Q.x)/2,K=(J.y+Q.y)/2;do{if($.y>K!==$.next.y>K&&$.next.y!==$.y&&Z<($.next.x-$.x)*(K-$.y)/($.next.y-$.y)+$.x)W=!W;$=$.next}while($!==J);return W}function VK(J,Q){let $=fQ(J.i,J.x,J.y),W=fQ(Q.i,Q.x,Q.y),Z=J.next,K=Q.prev;return J.next=Q,Q.prev=J,$.next=Z,Z.prev=$,W.next=$,$.prev=W,K.next=W,W.prev=K,W}function ZZ(J,Q,$,W){let Z=fQ(J,Q,$);if(!W)Z.prev=Z,Z.next=Z;else Z.next=W.next,Z.prev=W,W.next.prev=Z,W.next=Z;return Z}function V7(J){if(J.next.prev=J.prev,J.prev.next=J.next,J.prevZ)J.prevZ.nextZ=J.nextZ;if(J.nextZ)J.nextZ.prevZ=J.prevZ}function fQ(J,Q,$){return{i:J,x:Q,y:$,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function AY(J,Q,$,W){let Z=0;for(let K=Q,H=$-W;K<$;K+=W)Z+=(J[H]-J[K])*(J[K+1]+J[H+1]),H=K;return Z}class kK{static triangulate(J,Q,$=2){return UY(J,Q,$)}}class x8{static area(J){let Q=J.length,$=0;for(let W=Q-1,Z=0;Z<Q;W=Z++)$+=J[W].x*J[Z].y-J[Z].x*J[W].y;return $*0.5}static isClockWise(J){return x8.area(J)<0}static triangulateShape(J,Q){let $=[],W=[],Z=[];KZ(J),HZ($,J);let K=J.length;Q.forEach(KZ);for(let Y=0;Y<Q.length;Y++)W.push(K),K+=Q[Y].length,HZ($,Q[Y]);let H=kK.triangulate($,W);for(let Y=0;Y<H.length;Y+=3)Z.push(H.slice(Y,Y+3));return Z}}function KZ(J){let Q=J.length;if(Q>2&&J[Q-1].equals(J[0]))J.pop()}function HZ(J,Q){for(let $=0;$<Q.length;$++)J.push(Q[$].x),J.push(Q[$].y)}class y9 extends MJ{constructor(J=[new G0(0,-0.5),new G0(0.5,0),new G0(0,0.5)],Q=12,$=0,W=Math.PI*2){super();this.type="LatheGeometry",this.parameters={points:J,segments:Q,phiStart:$,phiLength:W},Q=Math.floor(Q),W=d0(W,0,Math.PI*2);let Z=[],K=[],H=[],Y=[],X=[],U=1/Q,E=new f,G=new G0,N=new f,q=new f,R=new f,B=0,D=0;for(let F=0;F<=J.length-1;F++)switch(F){case 0:B=J[F+1].x-J[F].x,D=J[F+1].y-J[F].y,N.x=D*1,N.y=-B,N.z=D*0,R.copy(N),N.normalize(),Y.push(N.x,N.y,N.z);break;case J.length-1:R.normalize(),Y.push(R.x,R.y,R.z);break;default:B=J[F+1].x-J[F].x,D=J[F+1].y-J[F].y,N.x=D*1,N.y=-B,N.z=D*0,q.copy(N),N.x+=R.x,N.y+=R.y,N.z+=R.z,N.normalize(),Y.push(N.x,N.y,N.z),R.copy(q)}for(let F=0;F<=Q;F++){let I=$+F*U*W,z=Math.sin(I),M=Math.cos(I);for(let A=0;A<=J.length-1;A++){E.x=J[A].x*z,E.y=J[A].y,E.z=J[A].x*M,K.push(E.x,E.y,E.z),G.x=F/Q,G.y=A/(J.length-1),H.push(G.x,G.y);let P=Y[3*A+0]*z,O=Y[3*A+1],k=Y[3*A+0]*M;X.push(P,O,k)}}for(let F=0;F<Q;F++)for(let I=0;I<J.length-1;I++){let z=I+F*J.length,M=z,A=z+J.length,P=z+J.length+1,O=z+1;Z.push(M,A,O),Z.push(P,O,A)}this.setIndex(Z),this.setAttribute("position",new u0(K,3)),this.setAttribute("uv",new u0(H,2)),this.setAttribute("normal",new u0(X,3))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new y9(J.points,J.segments,J.phiStart,J.phiLength)}}class f9 extends MJ{constructor(J=1,Q=1,$=1,W=1){super();this.type="PlaneGeometry",this.parameters={width:J,height:Q,widthSegments:$,heightSegments:W};let Z=J/2,K=Q/2,H=Math.floor($),Y=Math.floor(W),X=H+1,U=Y+1,E=J/H,G=Q/Y,N=[],q=[],R=[],B=[];for(let D=0;D<U;D++){let F=D*G-K;for(let I=0;I<X;I++){let z=I*E-Z;q.push(z,-F,0),R.push(0,0,1),B.push(I/H),B.push(1-D/Y)}}for(let D=0;D<Y;D++)for(let F=0;F<H;F++){let I=F+X*D,z=F+X*(D+1),M=F+1+X*(D+1),A=F+1+X*D;N.push(I,z,A),N.push(z,M,A)}this.setIndex(N),this.setAttribute("position",new u0(q,3)),this.setAttribute("normal",new u0(R,3)),this.setAttribute("uv",new u0(B,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new f9(J.width,J.height,J.widthSegments,J.heightSegments)}}class i8 extends MJ{constructor(J=new j7([new G0(0,0.5),new G0(-0.5,-0.5),new G0(0.5,-0.5)]),Q=12){super();this.type="ShapeGeometry",this.parameters={shapes:J,curveSegments:Q};let $=[],W=[],Z=[],K=[],H=0,Y=0;if(Array.isArray(J)===!1)X(J);else for(let U=0;U<J.length;U++)X(J[U]),this.addGroup(H,Y,U),H+=Y,Y=0;this.setIndex($),this.setAttribute("position",new u0(W,3)),this.setAttribute("normal",new u0(Z,3)),this.setAttribute("uv",new u0(K,2));function X(U){let E=W.length/3,G=U.extractPoints(Q),N=G.shape,q=G.holes;if(x8.isClockWise(N)===!1)N=N.reverse();for(let B=0,D=q.length;B<D;B++){let F=q[B];if(x8.isClockWise(F)===!0)q[B]=F.reverse()}let R=x8.triangulateShape(N,q);for(let B=0,D=q.length;B<D;B++){let F=q[B];N=N.concat(F)}for(let B=0,D=N.length;B<D;B++){let F=N[B];W.push(F.x,F.y,0),Z.push(0,0,1),K.push(F.x,F.y)}for(let B=0,D=R.length;B<D;B++){let F=R[B],I=F[0]+E,z=F[1]+E,M=F[2]+E;$.push(I,z,M),Y+=3}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes;return _Y(Q,J)}static fromJSON(J,Q){let $=[];for(let W=0,Z=J.shapes.length;W<Z;W++){let K=Q[J.shapes[W]];$.push(K)}return new i8($,J.curveSegments)}}function _Y(J,Q){if(Q.shapes=[],Array.isArray(J))for(let $=0,W=J.length;$<W;$++){let Z=J[$];Q.shapes.push(Z.uuid)}else Q.shapes.push(J.uuid);return Q}class iJ extends MJ{constructor(J=1,Q=32,$=16,W=0,Z=Math.PI*2,K=0,H=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:J,widthSegments:Q,heightSegments:$,phiStart:W,phiLength:Z,thetaStart:K,thetaLength:H},Q=Math.max(3,Math.floor(Q)),$=Math.max(2,Math.floor($));let Y=Math.min(K+H,Math.PI),X=0,U=[],E=new f,G=new f,N=[],q=[],R=[],B=[];for(let D=0;D<=$;D++){let F=[],I=D/$,z=K+I*H,M=J*Math.cos(z),A=Math.sqrt(J*J-M*M),P=0;if(D===0&&K===0)P=0.5/Q;else if(D===$&&Y===Math.PI)P=-0.5/Q;for(let O=0;O<=Q;O++){let k=O/Q,T=W+k*Z;E.x=-A*Math.cos(T),E.y=M,E.z=A*Math.sin(T),q.push(E.x,E.y,E.z),G.copy(E).normalize(),R.push(G.x,G.y,G.z),B.push(k+P,1-I),F.push(X++)}U.push(F)}for(let D=0;D<$;D++)for(let F=0;F<Q;F++){let I=U[D][F+1],z=U[D][F],M=U[D+1][F],A=U[D+1][F+1];if(D!==0||K>0)N.push(I,z,A);if(D!==$-1||Y<Math.PI)N.push(z,M,A)}this.setIndex(N),this.setAttribute("position",new u0(q,3)),this.setAttribute("normal",new u0(R,3)),this.setAttribute("uv",new u0(B,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new iJ(J.radius,J.widthSegments,J.heightSegments,J.phiStart,J.phiLength,J.thetaStart,J.thetaLength)}}class U9 extends MJ{constructor(J=1,Q=0.4,$=12,W=48,Z=Math.PI*2,K=0,H=Math.PI*2){super();this.type="TorusGeometry",this.parameters={radius:J,tube:Q,radialSegments:$,tubularSegments:W,arc:Z,thetaStart:K,thetaLength:H},$=Math.floor($),W=Math.floor(W);let Y=[],X=[],U=[],E=[],G=new f,N=new f,q=new f;for(let R=0;R<=$;R++){let B=K+R/$*H;for(let D=0;D<=W;D++){let F=D/W*Z;N.x=(J+Q*Math.cos(B))*Math.cos(F),N.y=(J+Q*Math.cos(B))*Math.sin(F),N.z=Q*Math.sin(B),X.push(N.x,N.y,N.z),G.x=J*Math.cos(F),G.y=J*Math.sin(F),q.subVectors(N,G).normalize(),U.push(q.x,q.y,q.z),E.push(D/W),E.push(R/$)}}for(let R=1;R<=$;R++)for(let B=1;B<=W;B++){let D=(W+1)*R+B-1,F=(W+1)*(R-1)+B-1,I=(W+1)*(R-1)+B,z=(W+1)*R+B;Y.push(D,F,z),Y.push(F,I,z)}this.setIndex(Y),this.setAttribute("position",new u0(X,3)),this.setAttribute("normal",new u0(U,3)),this.setAttribute("uv",new u0(E,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new U9(J.radius,J.tube,J.radialSegments,J.tubularSegments,J.arc,J.thetaStart,J.thetaLength)}}function F8(J){let Q={};for(let $ in J){Q[$]={};for(let W in J[$]){let Z=J[$][W];if(YZ(Z))if(Z.isRenderTargetTexture)y0("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),Q[$][W]=null;else Q[$][W]=Z.clone();else if(Array.isArray(Z))if(YZ(Z[0])){let K=[];for(let H=0,Y=Z.length;H<Y;H++)K[H]=Z[H].clone();Q[$][W]=K}else Q[$][W]=Z.slice();else Q[$][W]=Z}}return Q}function xJ(J){let Q={};for(let $=0;$<J.length;$++){let W=F8(J[$]);for(let Z in W)Q[Z]=W[Z]}return Q}function YZ(J){return J&&(J.isColor||J.isMatrix3||J.isMatrix4||J.isVector2||J.isVector3||J.isVector4||J.isTexture||J.isQuaternion)}function PY(J){let Q=[];for(let $=0;$<J.length;$++)Q.push(J[$].clone());return Q}function o$(J){let Q=J.getRenderTarget();if(Q===null)return J.outputColorSpace;if(Q.isXRRenderTarget===!0)return Q.texture.colorSpace;return i0.workingColorSpace}var BK={clone:F8,merge:xJ},CY=`void main() {
\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,TY=`void main() {
\tgl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class b9 extends j9{constructor(J){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=CY,this.fragmentShader=TY,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,J!==void 0)this.setValues(J)}copy(J){return super.copy(J),this.fragmentShader=J.fragmentShader,this.vertexShader=J.vertexShader,this.uniforms=F8(J.uniforms),this.uniformsGroups=PY(J.uniformsGroups),this.defines=Object.assign({},J.defines),this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.fog=J.fog,this.lights=J.lights,this.clipping=J.clipping,this.extensions=Object.assign({},J.extensions),this.glslVersion=J.glslVersion,this.defaultAttributeValues=Object.assign({},J.defaultAttributeValues),this.index0AttributeName=J.index0AttributeName,this.uniformsNeedUpdate=J.uniformsNeedUpdate,this}toJSON(J){let Q=super.toJSON(J);Q.glslVersion=this.glslVersion,Q.uniforms={};for(let W in this.uniforms){let K=this.uniforms[W].value;if(K&&K.isTexture)Q.uniforms[W]={type:"t",value:K.toJSON(J).uuid};else if(K&&K.isColor)Q.uniforms[W]={type:"c",value:K.getHex()};else if(K&&K.isVector2)Q.uniforms[W]={type:"v2",value:K.toArray()};else if(K&&K.isVector3)Q.uniforms[W]={type:"v3",value:K.toArray()};else if(K&&K.isVector4)Q.uniforms[W]={type:"v4",value:K.toArray()};else if(K&&K.isMatrix3)Q.uniforms[W]={type:"m3",value:K.toArray()};else if(K&&K.isMatrix4)Q.uniforms[W]={type:"m4",value:K.toArray()};else Q.uniforms[W]={value:K}}if(Object.keys(this.defines).length>0)Q.defines=this.defines;Q.vertexShader=this.vertexShader,Q.fragmentShader=this.fragmentShader,Q.lights=this.lights,Q.clipping=this.clipping;let $={};for(let W in this.extensions)if(this.extensions[W]===!0)$[W]=!0;if(Object.keys($).length>0)Q.extensions=$;return Q}fromJSON(J,Q){if(super.fromJSON(J,Q),J.uniforms!==void 0)for(let $ in J.uniforms){let W=J.uniforms[$];switch(this.uniforms[$]={},W.type){case"t":this.uniforms[$].value=Q[W.value]||null;break;case"c":this.uniforms[$].value=new j0().setHex(W.value);break;case"v2":this.uniforms[$].value=new G0().fromArray(W.value);break;case"v3":this.uniforms[$].value=new f().fromArray(W.value);break;case"v4":this.uniforms[$].value=new qJ().fromArray(W.value);break;case"m3":this.uniforms[$].value=new h0().fromArray(W.value);break;case"m4":this.uniforms[$].value=new JJ().fromArray(W.value);break;default:this.uniforms[$].value=W.value}}if(J.defines!==void 0)this.defines=J.defines;if(J.vertexShader!==void 0)this.vertexShader=J.vertexShader;if(J.fragmentShader!==void 0)this.fragmentShader=J.fragmentShader;if(J.glslVersion!==void 0)this.glslVersion=J.glslVersion;if(J.extensions!==void 0)for(let $ in J.extensions)this.extensions[$]=J.extensions[$];if(J.lights!==void 0)this.lights=J.lights;if(J.clipping!==void 0)this.clipping=J.clipping;return this}}class a$ extends b9{constructor(J){super(J);this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class O9 extends j9{constructor(J){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new j0(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new j0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sJ,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.defines={STANDARD:""},this.color.copy(J.color),this.roughness=J.roughness,this.metalness=J.metalness,this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.roughnessMap=J.roughnessMap,this.metalnessMap=J.metalnessMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.envMapIntensity=J.envMapIntensity,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class r9 extends O9{constructor(J){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new G0(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return d0(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(Q){this.ior=(1+0.4*Q)/(1-0.4*Q)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new j0(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new j0(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new j0(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(J)}get anisotropy(){return this._anisotropy}set anisotropy(J){if(this._anisotropy>0!==J>0)this.version++;this._anisotropy=J}get clearcoat(){return this._clearcoat}set clearcoat(J){if(this._clearcoat>0!==J>0)this.version++;this._clearcoat=J}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(J){if(this._diffuseRoughness>0!==J>0)this.version++;this._diffuseRoughness=J}get iridescence(){return this._iridescence}set iridescence(J){if(this._iridescence>0!==J>0)this.version++;this._iridescence=J}get dispersion(){return this._dispersion}set dispersion(J){if(this._dispersion>0!==J>0)this.version++;this._dispersion=J}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(J){if(this._retroreflectivity>0!==J>0)this.version++;this._retroreflectivity=J}get sheen(){return this._sheen}set sheen(J){if(this._sheen>0!==J>0)this.version++;this._sheen=J}get transmission(){return this._transmission}set transmission(J){if(this._transmission>0!==J>0)this.version++;this._transmission=J}get iridescenceThicknessRange(){return K8('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(J){K8('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=J[0],this.iridescenceThicknessMaximum=J[1]}copy(J){return super.copy(J),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=J.anisotropy,this.anisotropyRotation=J.anisotropyRotation,this.anisotropyMap=J.anisotropyMap,this.clearcoat=J.clearcoat,this.clearcoatMap=J.clearcoatMap,this.clearcoatRoughness=J.clearcoatRoughness,this.clearcoatRoughnessMap=J.clearcoatRoughnessMap,this.clearcoatNormalMap=J.clearcoatNormalMap,this.clearcoatNormalScale.copy(J.clearcoatNormalScale),this.diffuseRoughness=J.diffuseRoughness,this.diffuseRoughnessMap=J.diffuseRoughnessMap,this.dispersion=J.dispersion,this.ior=J.ior,this.iridescence=J.iridescence,this.iridescenceMap=J.iridescenceMap,this.iridescenceIOR=J.iridescenceIOR,this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum,this.iridescenceThicknessMap=J.iridescenceThicknessMap,this.retroreflectivity=J.retroreflectivity,this.sheen=J.sheen,this.sheenColor.copy(J.sheenColor),this.sheenColorMap=J.sheenColorMap,this.sheenRoughness=J.sheenRoughness,this.sheenRoughnessMap=J.sheenRoughnessMap,this.transmission=J.transmission,this.transmissionMap=J.transmissionMap,this.thickness=J.thickness,this.thicknessMap=J.thicknessMap,this.attenuationDistance=J.attenuationDistance,this.attenuationColor.copy(J.attenuationColor),this.specularIntensity=J.specularIntensity,this.specularIntensityMap=J.specularIntensityMap,this.specularColor.copy(J.specularColor),this.specularColorMap=J.specularColorMap,this}}class n6 extends j9{constructor(J){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new j0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new j0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sJ,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.envMapIntensity=J.envMapIntensity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class r$ extends j9{constructor(J){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(J)}copy(J){return super.copy(J),this.depthPacking=J.depthPacking,this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this}}class t$ extends j9{constructor(J){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(J)}copy(J){return super.copy(J),this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this}}function y8(J,Q){if(!J||J.constructor===Q)return J;if(typeof Q.BYTES_PER_ELEMENT==="number")return new Q(J);return Array.prototype.slice.call(J)}function E6(J){return J!==void 0&&J.inTangents!==void 0&&J.outTangents!==void 0}class D8{constructor(J,Q,$,W){this.parameterPositions=J,this._cachedIndex=0,this.resultBuffer=W!==void 0?W:new Q.constructor($),this.sampleValues=Q,this.valueSize=$,this.settings=null,this.DefaultSettings_={}}evaluate(J){let Q=this.parameterPositions,$=this._cachedIndex,W=Q[$],Z=Q[$-1];$:{J:{let K;Q:{W:if(!(J<W)){for(let H=$+2;;){if(W===void 0){if(J<Z)break W;return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}if($===H)break;if(Z=W,W=Q[++$],J<W)break J}K=Q.length;break Q}if(!(J>=Z)){let H=Q[1];if(J<H)$=2,Z=H;for(let Y=$-2;;){if(Z===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if($===Y)break;if(W=Z,Z=Q[--$-1],J>=Z)break J}K=$,$=0;break Q}break $}while($<K){let H=$+K>>>1;if(J<Q[H])K=H;else $=H+1}if(W=Q[$],Z=Q[$-1],Z===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(W===void 0)return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}this._cachedIndex=$,this.intervalChanged_($,Z,W)}return this.interpolate_($,Z,J,W)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(J){let Q=this.resultBuffer,$=this.sampleValues,W=this.valueSize,Z=J*W;for(let K=0;K!==W;++K)Q[K]=$[Z+K];return Q}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}}class e$ extends D8{constructor(J,Q,$,W){super(J,Q,$,W);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(J,Q,$){let W=this.parameterPositions,Z=J-2,K=J+1,H=W[Z],Y=W[K];if(H===void 0)switch(this.getSettings_().endingStart){case 2401:Z=J,H=2*Q-$;break;case 2402:Z=W.length-2,H=Q+W[Z]-W[Z+1];break;default:Z=J,H=$}if(Y===void 0)switch(this.getSettings_().endingEnd){case 2401:K=J,Y=2*$-Q;break;case 2402:K=1,Y=$+W[1]-W[0];break;default:K=J-1,Y=Q}let X=($-Q)*0.5,U=this.valueSize;this._weightPrev=X/(Q-H),this._weightNext=X/(Y-$),this._offsetPrev=Z*U,this._offsetNext=K*U}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=this._offsetPrev,E=this._offsetNext,G=this._weightPrev,N=this._weightNext,q=($-Q)/(W-Q),R=q*q,B=R*q,D=-G*B+2*G*R-G*q,F=(1+G)*B+(-1.5-2*G)*R+(-0.5+G)*q+1,I=(-1-N)*B+(1.5+N)*R+0.5*q,z=N*B-N*R;for(let M=0;M!==H;++M)Z[M]=D*K[U+M]+F*K[X+M]+I*K[Y+M]+z*K[E+M];return Z}}class JW extends D8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=($-Q)/(W-Q),E=1-U;for(let G=0;G!==H;++G)Z[G]=K[X+G]*E+K[Y+G]*U;return Z}}class QW extends D8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J){return this.copySampleValue_(J-1)}}class $W extends D8{interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=J*H,X=Y-H,U=this.inTangents,E=this.outTangents;if(!U||!E){let q=($-Q)/(W-Q),R=1-q;for(let B=0;B!==H;++B)Z[B]=K[X+B]*R+K[Y+B]*q;return Z}let G=H*2,N=J-1;for(let q=0;q!==H;++q){let R=K[X+q],B=K[Y+q],D=N*G+q*2,F=E[D],I=E[D+1],z=J*G+q*2,M=U[z],A=U[z+1],P=SY($,Q,F,M,W);Z[q]=zK(P,R,I,A,B)}return Z}}function zK(J,Q,$,W,Z){let K=1-J;return K*K*K*Q+3*K*K*J*$+3*K*J*J*W+J*J*J*Z}function wY(J,Q,$,W,Z){let K=1-J;return 3*K*K*($-Q)+6*K*J*(W-$)+3*J*J*(Z-W)}function SY(J,Q,$,W,Z){let K=(J-Q)/(Z-Q);for(let H=0;H<8;H++){let Y=zK(K,Q,$,W,Z)-J;if(Math.abs(Y)<0.0000000001)break;let X=wY(K,Q,$,W,Z);if(Math.abs(X)<0.0000000001)break;K=Math.max(0,Math.min(1,K-Y/X))}return K}class J9{constructor(J,Q,$,W){if(J===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(Q===void 0||Q.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+J);this.name=J,this.times=y8(Q,this.TimeBufferType),this.values=y8($,this.ValueBufferType),this.setInterpolation(W||this.DefaultInterpolation)}static toJSON(J){let Q=J.constructor,$;if(Q.toJSON!==this.toJSON)$=Q.toJSON(J);else{$={name:J.name,times:y8(J.times,Array),values:y8(J.values,Array)};let W=J.getInterpolation();if(W!==J.DefaultInterpolation)$.interpolation=W;if(E6(J.settings))$.settings={inTangents:y8(J.settings.inTangents,Array),outTangents:y8(J.settings.outTangents,Array)}}return $.type=J.ValueTypeName,$}InterpolantFactoryMethodDiscrete(J){return new QW(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodLinear(J){return new JW(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodSmooth(J){return new e$(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodBezier(J){let Q=new $W(this.times,this.values,this.getValueSize(),J);if(this.settings)Q.inTangents=this.settings.inTangents,Q.outTangents=this.settings.outTangents;return Q}setInterpolation(J){let Q;switch(J){case 2300:Q=this.InterpolantFactoryMethodDiscrete;break;case 2301:Q=this.InterpolantFactoryMethodLinear;break;case 2302:Q=this.InterpolantFactoryMethodSmooth;break;case 2303:Q=this.InterpolantFactoryMethodBezier;break}if(Q===void 0){let $="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(J!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error($);return y0("KeyframeTrack:",$),this}return this.createInterpolant=Q,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302;case this.InterpolantFactoryMethodBezier:return 2303}}getValueSize(){return this.values.length/this.times.length}shift(J){if(J!==0){let Q=this.times;for(let $=0,W=Q.length;$!==W;++$)Q[$]+=J;if(E6(this.settings))XZ(this.settings.inTangents,J),XZ(this.settings.outTangents,J)}return this}scale(J){if(J!==1){let Q=this.times;for(let $=0,W=Q.length;$!==W;++$)Q[$]*=J;if(E6(this.settings))UZ(this.settings.inTangents,J),UZ(this.settings.outTangents,J)}return this}trim(J,Q){let $=this.times,W=$.length,Z=0,K=W-1;while(Z!==W&&$[Z]<J)++Z;while(K!==-1&&$[K]>Q)--K;if(++K,Z!==0||K!==W){if(Z>=K)K=Math.max(K,1),Z=K-1;let H=this.getValueSize();this.times=$.slice(Z,K),this.values=this.values.slice(Z*H,K*H)}return this}validate(){let J=!0,Q=this.getValueSize();if(Q-Math.floor(Q)!==0)f0("KeyframeTrack: Invalid value size in track.",this),J=!1;let $=this.times,W=this.values,Z=$.length;if(Z===0)f0("KeyframeTrack: Track is empty.",this),J=!1;let K=null;for(let H=0;H!==Z;H++){let Y=$[H];if(typeof Y==="number"&&isNaN(Y)){f0("KeyframeTrack: Time is not a valid number.",this,H,Y),J=!1;break}if(K!==null&&K>Y){f0("KeyframeTrack: Out of order keys.",this,H,Y,K),J=!1;break}K=Y}if(W!==void 0){if(fH(W))for(let H=0,Y=W.length;H!==Y;++H){let X=W[H];if(isNaN(X)){f0("KeyframeTrack: Value is not a valid number.",this,H,X),J=!1;break}}}return J}optimize(){let J=this.times.slice(),Q=this.values.slice(),$=this.getValueSize(),W=this.getInterpolation()===2302,Z=J.length-1,K=1;for(let H=1;H<Z;++H){let Y=!1,X=J[H],U=J[H+1];if(X!==U&&(H!==1||X!==J[0]))if(!W){let E=H*$,G=E-$,N=E+$;for(let q=0;q!==$;++q){let R=Q[E+q];if(R!==Q[G+q]||R!==Q[N+q]){Y=!0;break}}}else Y=!0;if(Y){if(H!==K){J[K]=J[H];let E=H*$,G=K*$;for(let N=0;N!==$;++N)Q[G+N]=Q[E+N]}++K}}if(Z>0){J[K]=J[Z];for(let H=Z*$,Y=K*$,X=0;X!==$;++X)Q[Y+X]=Q[H+X];++K}if(K!==J.length)this.times=J.slice(0,K),this.values=Q.slice(0,K*$);else this.times=J,this.values=Q;return this}clone(){let J=this.times.slice(),Q=this.values.slice(),W=new this.constructor(this.name,J,Q);if(W.createInterpolant=this.createInterpolant,E6(this.settings))W.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()};return W}}function XZ(J,Q){for(let $=0,W=J.length;$!==W;$+=2)J[$]+=Q}function UZ(J,Q){for(let $=0,W=J.length;$!==W;$+=2)J[$]*=Q}J9.prototype.ValueTypeName="";J9.prototype.TimeBufferType=Float32Array;J9.prototype.ValueBufferType=Float32Array;J9.prototype.DefaultInterpolation=2301;class O8 extends J9{constructor(J,Q,$){super(J,Q,$)}}O8.prototype.ValueTypeName="bool";O8.prototype.ValueBufferType=Array;O8.prototype.DefaultInterpolation=2300;O8.prototype.InterpolantFactoryMethodLinear=void 0;O8.prototype.InterpolantFactoryMethodSmooth=void 0;class WW extends J9{constructor(J,Q,$,W){super(J,Q,$,W)}}WW.prototype.ValueTypeName="color";class ZW extends J9{constructor(J,Q,$,W){super(J,Q,$,W)}}ZW.prototype.ValueTypeName="number";class KW extends D8{constructor(J,Q,$,W){super(J,Q,$,W)}interpolate_(J,Q,$,W){let Z=this.resultBuffer,K=this.sampleValues,H=this.valueSize,Y=($-Q)/(W-Q),X=J*H;for(let U=X+H;X!==U;X+=4)X9.slerpFlat(Z,0,K,X-H,K,X,Y);return Z}}class s6 extends J9{constructor(J,Q,$,W){super(J,Q,$,W)}InterpolantFactoryMethodLinear(J){return new KW(this.times,this.values,this.getValueSize(),J)}}s6.prototype.ValueTypeName="quaternion";s6.prototype.InterpolantFactoryMethodSmooth=void 0;class R8 extends J9{constructor(J,Q,$){super(J,Q,$)}}R8.prototype.ValueTypeName="string";R8.prototype.ValueBufferType=Array;R8.prototype.DefaultInterpolation=2300;R8.prototype.InterpolantFactoryMethodLinear=void 0;R8.prototype.InterpolantFactoryMethodSmooth=void 0;class HW extends J9{constructor(J,Q,$,W){super(J,Q,$,W)}}HW.prototype.ValueTypeName="vector";class YW{constructor(J,Q,$){let W=this,Z=!1,K=0,H=0,Y=void 0,X=[];this.onStart=void 0,this.onLoad=J,this.onProgress=Q,this.onError=$,this._abortController=null,this.itemStart=function(U){if(H++,Z===!1){if(W.onStart!==void 0)W.onStart(U,K,H)}Z=!0},this.itemEnd=function(U){if(K++,W.onProgress!==void 0)W.onProgress(U,K,H);if(K===H){if(Z=!1,W.onLoad!==void 0)W.onLoad()}},this.itemError=function(U){if(W.onError!==void 0)W.onError(U)},this.resolveURL=function(U){if(U=U.normalize("NFC"),Y)return Y(U);return U},this.setURLModifier=function(U){return Y=U,this},this.addHandler=function(U,E){return X.push(U,E),this},this.removeHandler=function(U){let E=X.indexOf(U);if(E!==-1)X.splice(E,2);return this},this.getHandler=function(U){for(let E=0,G=X.length;E<G;E+=2){let N=X[E],q=X[E+1];if(N.global)N.lastIndex=0;if(N.test(U))return q}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){if(!this._abortController)this._abortController=new AbortController;return this._abortController}}var IK=new YW;class XW{constructor(J){if(this.manager=J!==void 0?J:IK,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(J,Q){let $=this;return new Promise(function(W,Z){$.load(J,W,Q,Z)})}parse(){}setCrossOrigin(J){return this.crossOrigin=J,this}setWithCredentials(J){return this.withCredentials=J,this}setPath(J){return this.path=J,this}setResourcePath(J){return this.resourcePath=J,this}setRequestHeader(J){return this.requestHeader=J,this}setPriority(J){return this.priority=J,this}setCache(J){return this.cache=J,this}abort(){return this}}XW.DEFAULT_MATERIAL_NAME="__DEFAULT";class v7 extends DJ{static registerNode(J){this.prototype._lightNode=J}constructor(J,Q=1){super();this.isLight=!0,this.type="Light",this.color=new j0(J),this.intensity=Q}copy(J,Q){return super.copy(J,Q),this.color.copy(J.color),this.intensity=J.intensity,this}toJSON(J){let Q=super.toJSON(J);return Q.object.color=this.color.getHex(),Q.object.intensity=this.intensity,Q}}class i6 extends v7{constructor(J,Q,$){super(J,$);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(DJ.DEFAULT_UP),this.updateMatrix(),this.groundColor=new j0(Q)}copy(J,Q){return super.copy(J,Q),this.groundColor.copy(J.groundColor),this}toJSON(J){let Q=super.toJSON(J);return Q.object.groundColor=this.groundColor.getHex(),Q}}var vQ=new JJ,NZ=new f,GZ=new f;class o6{constructor(J){this.camera=J,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new G0(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new JJ,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new H8,this._frameExtents=new G0(1,1),this._viewportCount=1,this._viewports=[new qJ(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(J){let Q=this.camera;NZ.setFromMatrixPosition(J.matrixWorld),Q.position.copy(NZ),GZ.setFromMatrixPosition(J.target.matrixWorld),Q.lookAt(GZ),Q.updateMatrixWorld(),this._updateMatrix(Q,this.matrix,this._frustum)}_updateMatrix(J,Q,$,W){vQ.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),$.setFromProjectionMatrix(vQ,J.coordinateSystem,J.reversedDepth);let Z=this._frameExtents,K=W?W.z/Z.x:1,H=W?W.w/Z.y:1,Y=W?W.x/Z.x:0,X=W?W.y/Z.y:0;if(J.coordinateSystem===2001||J.reversedDepth)Q.set(0.5*K,0,0,0.5*K+Y,0,0.5*H,0,0.5*H+X,0,0,1,0,0,0,0,1);else Q.set(0.5*K,0,0,0.5*K+Y,0,0.5*H,0,0.5*H+X,0,0,0.5,0.5,0,0,0,1);Q.multiply(vQ)}getViewport(J){return this._viewports[J]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(J){return this.camera=J.camera.clone(),this.intensity=J.intensity,this.bias=J.bias,this.radius=J.radius,this.autoUpdate=J.autoUpdate,this.needsUpdate=J.needsUpdate,this.normalBias=J.normalBias,this.blurSamples=J.blurSamples,this.mapSize.copy(J.mapSize),this.mapType=J.mapType,this.biasNode=J.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let J={};return J.intensity=this.intensity,J.bias=this.bias,J.normalBias=this.normalBias,J.radius=this.radius,J.blurSamples=this.blurSamples,J.mapSize=this.mapSize.toArray(),J.mapType=this.mapType,J.camera=this.camera.toJSON(!1).object,delete J.camera.matrix,J}}var q6=new f,F6=new X9,E9=new f;class a6 extends DJ{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new JJ,this.projectionMatrix=new JJ,this.projectionMatrixInverse=new JJ,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(J,Q){return super.copy(J,Q),this.matrixWorldInverse.copy(J.matrixWorldInverse),this.projectionMatrix.copy(J.projectionMatrix),this.projectionMatrixInverse.copy(J.projectionMatrixInverse),this.coordinateSystem=J.coordinateSystem,this}getWorldDirection(J){return super.getWorldDirection(J).negate()}updateMatrixWorld(J){if(super.updateMatrixWorld(J),this.matrixWorld.decompose(q6,F6,E9),E9.x===1&&E9.y===1&&E9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(q6,F6,E9.set(1,1,1)).invert()}updateWorldMatrix(J,Q,$=!1){if(super.updateWorldMatrix(J,Q,$),this.matrixWorld.decompose(q6,F6,E9),E9.x===1&&E9.y===1&&E9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(q6,F6,E9.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}var l9=new f,EZ=new G0,qZ=new G0;class lJ extends a6{constructor(J=50,Q=1,$=0.1,W=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=J,this.zoom=1,this.near=$,this.far=W,this.focus=10,this.aspect=Q,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.fov=J.fov,this.zoom=J.zoom,this.near=J.near,this.far=J.far,this.focus=J.focus,this.aspect=J.aspect,this.view=J.view===null?null:Object.assign({},J.view),this.filmGauge=J.filmGauge,this.filmOffset=J.filmOffset,this}setFocalLength(J){let Q=0.5*this.getFilmHeight()/J;this.fov=D6*2*Math.atan(Q),this.updateProjectionMatrix()}getFocalLength(){let J=Math.tan(XQ*0.5*this.fov);return 0.5*this.getFilmHeight()/J}getEffectiveFOV(){return D6*2*Math.atan(Math.tan(XQ*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(J,Q,$){l9.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),Q.set(l9.x,l9.y).multiplyScalar(-J/l9.z),l9.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),$.set(l9.x,l9.y).multiplyScalar(-J/l9.z)}getViewSize(J,Q){return this.getViewBounds(J,EZ,qZ),Q.subVectors(qZ,EZ)}setViewOffset(J,Q,$,W,Z,K){if(this.aspect=J/Q,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=W,this.view.width=Z,this.view.height=K,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=this.near,Q=J*Math.tan(XQ*0.5*this.fov)/this.zoom,$=2*Q,W=this.aspect*$,Z=-0.5*W,K=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:Y,fullHeight:X}=K;Z+=K.offsetX*W/Y,Q-=K.offsetY*$/X,W*=K.width/Y,$*=K.height/X}let H=this.filmOffset;if(H!==0)Z+=J*H/this.getFilmWidth();this.projectionMatrix.makePerspective(Z,Z+W,Q,Q-$,J,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.fov=this.fov,Q.object.zoom=this.zoom,Q.object.near=this.near,Q.object.far=this.far,Q.object.focus=this.focus,Q.object.aspect=this.aspect,this.view!==null)Q.object.view=Object.assign({},this.view);return Q.object.filmGauge=this.filmGauge,Q.object.filmOffset=this.filmOffset,Q}}class AK extends o6{constructor(){super(new lJ(90,1,0.5,500));this.isPointLightShadow=!0}}class r6 extends v7{constructor(J,Q,$=0,W=2){super(J,Q);this.isPointLight=!0,this.type="PointLight",this.distance=$,this.decay=W,this.shadow=new AK}get power(){return this.intensity*4*Math.PI}set power(J){this.intensity=J/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(J,Q){return super.copy(J,Q),this.distance=J.distance,this.decay=J.decay,this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.distance=this.distance,Q.object.decay=this.decay,Q.object.shadow=this.shadow.toJSON(),Q}}class t6 extends a6{constructor(J=-1,Q=1,$=1,W=-1,Z=0.1,K=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=J,this.right=Q,this.top=$,this.bottom=W,this.near=Z,this.far=K,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.left=J.left,this.right=J.right,this.top=J.top,this.bottom=J.bottom,this.near=J.near,this.far=J.far,this.zoom=J.zoom,this.view=J.view===null?null:Object.assign({},J.view),this}setViewOffset(J,Q,$,W,Z,K){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=W,this.view.width=Z,this.view.height=K,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=(this.right-this.left)/(2*this.zoom),Q=(this.top-this.bottom)/(2*this.zoom),$=(this.right+this.left)/2,W=(this.top+this.bottom)/2,Z=$-J,K=$+J,H=W+Q,Y=W-Q;if(this.view!==null&&this.view.enabled){let X=(this.right-this.left)/this.view.fullWidth/this.zoom,U=(this.top-this.bottom)/this.view.fullHeight/this.zoom;Z+=X*this.view.offsetX,K=Z+X*this.view.width,H-=U*this.view.offsetY,Y=H-U*this.view.height}this.projectionMatrix.makeOrthographic(Z,K,H,Y,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.zoom=this.zoom,Q.object.left=this.left,Q.object.right=this.right,Q.object.top=this.top,Q.object.bottom=this.bottom,Q.object.near=this.near,Q.object.far=this.far,this.view!==null)Q.object.view=Object.assign({},this.view);return Q}}class _K extends o6{constructor(){super(new t6(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class y7 extends v7{constructor(J,Q){super(J,Q);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(DJ.DEFAULT_UP),this.updateMatrix(),this.target=new DJ,this.shadow=new _K}dispose(){super.dispose(),this.shadow.dispose()}copy(J){return super.copy(J),this.target=J.target.clone(),this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.shadow=this.shadow.toJSON(),Q.object.target=this.target.uuid,Q}}var f8=-90,b8=1;class f7 extends DJ{constructor(J,Q,$){super();this.type="CubeCamera",this.renderTarget=$,this.coordinateSystem=null,this.activeMipmapLevel=0;let W=new lJ(f8,b8,J,Q);W.layers=this.layers,this.add(W);let Z=new lJ(f8,b8,J,Q);Z.layers=this.layers,this.add(Z);let K=new lJ(f8,b8,J,Q);K.layers=this.layers,this.add(K);let H=new lJ(f8,b8,J,Q);H.layers=this.layers,this.add(H);let Y=new lJ(f8,b8,J,Q);Y.layers=this.layers,this.add(Y);let X=new lJ(f8,b8,J,Q);X.layers=this.layers,this.add(X)}updateCoordinateSystem(){let J=this.coordinateSystem,Q=this.children.concat(),[$,W,Z,K,H,Y]=Q;for(let X of Q)this.remove(X);if(J===2000)$.up.set(0,1,0),$.lookAt(1,0,0),W.up.set(0,1,0),W.lookAt(-1,0,0),Z.up.set(0,0,-1),Z.lookAt(0,1,0),K.up.set(0,0,1),K.lookAt(0,-1,0),H.up.set(0,1,0),H.lookAt(0,0,1),Y.up.set(0,1,0),Y.lookAt(0,0,-1);else if(J===2001)$.up.set(0,-1,0),$.lookAt(-1,0,0),W.up.set(0,-1,0),W.lookAt(1,0,0),Z.up.set(0,0,1),Z.lookAt(0,1,0),K.up.set(0,0,-1),K.lookAt(0,-1,0),H.up.set(0,-1,0),H.lookAt(0,0,1),Y.up.set(0,-1,0),Y.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+J);for(let X of Q)this.add(X),X.updateMatrixWorld()}update(J,Q){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:$,activeMipmapLevel:W}=this;if(this.coordinateSystem!==J.coordinateSystem)this.coordinateSystem=J.coordinateSystem,this.updateCoordinateSystem();let[Z,K,H,Y,X,U]=this.children,E=J.getRenderTarget(),G=J.getActiveCubeFace(),N=J.getActiveMipmapLevel(),q=J.xr.enabled;J.xr.enabled=!1;let R=$.texture.mipmapsAutoUpdate;$.texture.mipmapsAutoUpdate=!1;let B=!1;if(J.isWebGLRenderer===!0)B=J.state.buffers.depth.getReversed();else B=J.reversedDepthBuffer;if(J.setRenderTarget($,0,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Z),J.setRenderTarget($,1,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,K),J.setRenderTarget($,2,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,H),J.setRenderTarget($,3,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Y),J.setRenderTarget($,4,W),B&&J.autoClear===!1)J.clearDepth();if(J.render(Q,X),$.texture.mipmapsAutoUpdate=R,J.setRenderTarget($,5,W),B&&J.autoClear===!1)J.clearDepth();J.render(Q,U),J.setRenderTarget(E,G,N),J.xr.enabled=q,$.texture.needsPMREMUpdate=!0}}class UW extends lJ{constructor(J=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=J,this.perCameraFrustumCulled=!1}}var NW="\\[\\]\\.:\\/",jY=new RegExp("["+NW+"]","g"),GW="[^"+NW+"]",vY="[^"+NW.replace("\\.","")+"]",yY=/((?:WC+[\/:])*)/.source.replace("WC",GW),fY=/(WCOD+)?/.source.replace("WCOD",vY),bY=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",GW),hY=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",GW),xY=new RegExp("^"+yY+fY+bY+hY+"$"),gY=["material","materials","bones","map"];class PK{constructor(J,Q,$){let W=$||QJ.parseTrackName(Q);this._targetGroup=J,this._bindings=J.subscribe_(Q,W)}getValue(J,Q){this.bind();let $=this._targetGroup.nCachedObjects_,W=this._bindings[$];if(W!==void 0)W.getValue(J,Q)}setValue(J,Q){let $=this._bindings;for(let W=this._targetGroup.nCachedObjects_,Z=$.length;W!==Z;++W)$[W].setValue(J,Q)}bind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].bind()}unbind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].unbind()}}class QJ{constructor(J,Q,$){this.path=Q,this.parsedPath=$||QJ.parseTrackName(Q),this.node=QJ.findNode(J,this.parsedPath.nodeName),this.rootNode=J,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(J,Q,$){if(!(J&&J.isAnimationObjectGroup))return new QJ(J,Q,$);else return new QJ.Composite(J,Q,$)}static sanitizeNodeName(J){return J.replace(/\s/g,"_").replace(jY,"")}static parseTrackName(J){let Q=xY.exec(J);if(Q===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+J);let $={nodeName:Q[2],objectName:Q[3],objectIndex:Q[4],propertyName:Q[5],propertyIndex:Q[6]},W=$.nodeName&&$.nodeName.lastIndexOf(".");if(W!==void 0&&W!==-1){let Z=$.nodeName.substring(W+1);if(gY.indexOf(Z)!==-1)$.nodeName=$.nodeName.substring(0,W),$.objectName=Z}if($.propertyName===null||$.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+J);return $}static findNode(J,Q){if(Q===void 0||Q===""||Q==="."||Q===-1||Q===J.name||Q===J.uuid)return J;if(J.skeleton){let $=J.skeleton.getBoneByName(Q);if($!==void 0)return $}if(J.children){let $=function(Z){for(let K=0;K<Z.length;K++){let H=Z[K];if(H.name===Q||H.uuid===Q)return H;let Y=$(H.children);if(Y)return Y}return null},W=$(J.children);if(W)return W}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(J,Q){J[Q]=this.targetObject[this.propertyName]}_getValue_array(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)J[Q++]=$[W]}_getValue_arrayElement(J,Q){J[Q]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(J,Q){this.resolvedProperty.toArray(J,Q)}_setValue_direct(J,Q){this.targetObject[this.propertyName]=J[Q]}_setValue_direct_setNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++]}_setValue_array_setNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let W=0,Z=$.length;W!==Z;++W)$[W]=J[Q++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q]}_setValue_arrayElement_setNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(J,Q){this.resolvedProperty.fromArray(J,Q)}_setValue_fromArray_setNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(J,Q){this.bind(),this.getValue(J,Q)}_setValue_unbound(J,Q){this.bind(),this.setValue(J,Q)}bind(){let J=this.node,Q=this.parsedPath,$=Q.objectName,W=Q.propertyName,Z=Q.propertyIndex;if(!J)J=QJ.findNode(this.rootNode,Q.nodeName),this.node=J;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!J){y0("PropertyBinding: No target node found for track: "+this.path+".");return}if($){let X=Q.objectIndex;switch($){case"materials":if(!J.material){f0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.materials){f0("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}J=J.material.materials;break;case"bones":if(!J.skeleton){f0("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}J=J.skeleton.bones;for(let U=0;U<J.length;U++)if(J[U].name===X){X=U;break}break;case"map":if("map"in J){J=J.map;break}if(!J.material){f0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.map){f0("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}J=J.material.map;break;default:if(J[$]===void 0){f0("PropertyBinding: Can not bind to objectName of node undefined.",this);return}J=J[$]}if(X!==void 0){if(J[X]===void 0){f0("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,J);return}J=J[X]}}let K=J[W];if(K===void 0){let X=Q.nodeName;f0("PropertyBinding: Trying to update property for track: "+X+"."+W+" but it wasn't found.",J);return}let H=this.Versioning.None;if(this.targetObject=J,J.isMaterial===!0)H=this.Versioning.NeedsUpdate;else if(J.isObject3D===!0)H=this.Versioning.MatrixWorldNeedsUpdate;let Y=this.BindingType.Direct;if(Z!==void 0){if(W==="morphTargetInfluences"){if(!J.geometry){f0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!J.geometry.morphAttributes){f0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(J.morphTargetDictionary[Z]!==void 0)Z=J.morphTargetDictionary[Z]}Y=this.BindingType.ArrayElement,this.resolvedProperty=K,this.propertyIndex=Z}else if(K.fromArray!==void 0&&K.toArray!==void 0)Y=this.BindingType.HasFromToArray,this.resolvedProperty=K;else if(Array.isArray(K))Y=this.BindingType.EntireArray,this.resolvedProperty=K;else this.propertyName=W;this.getValue=this.GetterByBindingType[Y],this.setValue=this.SetterByBindingTypeAndVersioning[Y][H]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}QJ.Composite=PK;QJ.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};QJ.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};QJ.prototype.GetterByBindingType=[QJ.prototype._getValue_direct,QJ.prototype._getValue_array,QJ.prototype._getValue_arrayElement,QJ.prototype._getValue_toArray];QJ.prototype.SetterByBindingTypeAndVersioning=[[QJ.prototype._setValue_direct,QJ.prototype._setValue_direct_setNeedsUpdate,QJ.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[QJ.prototype._setValue_array,QJ.prototype._setValue_array_setNeedsUpdate,QJ.prototype._setValue_array_setMatrixWorldNeedsUpdate],[QJ.prototype._setValue_arrayElement,QJ.prototype._setValue_arrayElement_setNeedsUpdate,QJ.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[QJ.prototype._setValue_fromArray,QJ.prototype._setValue_fromArray_setNeedsUpdate,QJ.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var vG=new Float32Array(1);class CK{static{this.prototype.isMatrix2=!0}constructor(J,Q,$,W){if(this.elements=[1,0,0,1],J!==void 0)this.set(J,Q,$,W)}identity(){return this.set(1,0,0,1),this}fromArray(J,Q=0){for(let $=0;$<4;$++)this.elements[$]=J[$+Q];return this}set(J,Q,$,W){let Z=this.elements;return Z[0]=J,Z[2]=Q,Z[1]=$,Z[3]=W,this}}function EW(J,Q,$,W){let Z=pY(W);switch($){case 1021:return J*Q;case 1028:return J*Q/Z.components*Z.byteLength;case 1029:return J*Q/Z.components*Z.byteLength;case 1030:return J*Q*2/Z.components*Z.byteLength;case 1031:return J*Q*2/Z.components*Z.byteLength;case 1022:return J*Q*3/Z.components*Z.byteLength;case 1023:return J*Q*4/Z.components*Z.byteLength;case 1033:return J*Q*4/Z.components*Z.byteLength;case 33776:case 33777:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 33778:case 33779:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 35841:case 35843:return Math.max(J,16)*Math.max(Q,8)/4;case 35840:case 35842:return Math.max(J,8)*Math.max(Q,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37808:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37809:return Math.floor((J+4)/5)*Math.floor((Q+3)/4)*16;case 37810:return Math.floor((J+4)/5)*Math.floor((Q+4)/5)*16;case 37811:return Math.floor((J+5)/6)*Math.floor((Q+4)/5)*16;case 37812:return Math.floor((J+5)/6)*Math.floor((Q+5)/6)*16;case 37813:return Math.floor((J+7)/8)*Math.floor((Q+4)/5)*16;case 37814:return Math.floor((J+7)/8)*Math.floor((Q+5)/6)*16;case 37815:return Math.floor((J+7)/8)*Math.floor((Q+7)/8)*16;case 37816:return Math.floor((J+9)/10)*Math.floor((Q+4)/5)*16;case 37817:return Math.floor((J+9)/10)*Math.floor((Q+5)/6)*16;case 37818:return Math.floor((J+9)/10)*Math.floor((Q+7)/8)*16;case 37819:return Math.floor((J+9)/10)*Math.floor((Q+9)/10)*16;case 37820:return Math.floor((J+11)/12)*Math.floor((Q+9)/10)*16;case 37821:return Math.floor((J+11)/12)*Math.floor((Q+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(J/4)*Math.ceil(Q/4)*16;case 36283:case 36284:return Math.ceil(J/4)*Math.ceil(Q/4)*8;case 36285:case 36286:return Math.ceil(J/4)*Math.ceil(Q/4)*16}throw new Error(`Unable to determine texture byte length for ${$} format.`)}function pY(J){switch(J){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${J}.`)}if(typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));if(typeof window!=="undefined")if(window.__THREE__)y0("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="187";function aK(){let J=null,Q=!1,$=null,W=null;function Z(K,H){W=J.requestAnimationFrame(Z),$(K,H)}return{start:function(){if(Q===!0)return;if($===null)return;if(J===null)return;W=J.requestAnimationFrame(Z),Q=!0},stop:function(){if(J!==null)J.cancelAnimationFrame(W);Q=!1},setAnimationLoop:function(K){$=K},setContext:function(K){J=K}}}function mY(J){let Q=new WeakMap;function $(Y,X){let{array:U,usage:E}=Y,G=U.byteLength,N=J.createBuffer();J.bindBuffer(X,N),J.bufferData(X,U,E),Y.onUploadCallback();let q;if(U instanceof Float32Array)q=J.FLOAT;else if(typeof Float16Array!=="undefined"&&U instanceof Float16Array)q=J.HALF_FLOAT;else if(U instanceof Uint16Array)if(Y.isFloat16BufferAttribute)q=J.HALF_FLOAT;else q=J.UNSIGNED_SHORT;else if(U instanceof Int16Array)q=J.SHORT;else if(U instanceof Uint32Array)q=J.UNSIGNED_INT;else if(U instanceof Int32Array)q=J.INT;else if(U instanceof Int8Array)q=J.BYTE;else if(U instanceof Uint8Array)q=J.UNSIGNED_BYTE;else if(U instanceof Uint8ClampedArray)q=J.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+U);return{buffer:N,type:q,bytesPerElement:U.BYTES_PER_ELEMENT,version:Y.version,size:G}}function W(Y,X,U){let{array:E,updateRanges:G}=X;if(J.bindBuffer(U,Y),G.length===0)J.bufferSubData(U,0,E);else{G.sort((q,R)=>q.start-R.start);let N=0;for(let q=1;q<G.length;q++){let R=G[N],B=G[q];if(B.start<=R.start+R.count+1)R.count=Math.max(R.count,B.start+B.count-R.start);else++N,G[N]=B}G.length=N+1;for(let q=0,R=G.length;q<R;q++){let B=G[q];J.bufferSubData(U,B.start*E.BYTES_PER_ELEMENT,E,B.start,B.count)}X.clearUpdateRanges()}X.onUploadCallback()}function Z(Y){if(Y.isInterleavedBufferAttribute)Y=Y.data;return Q.get(Y)}function K(Y){if(Y.isInterleavedBufferAttribute)Y=Y.data;let X=Q.get(Y);if(X)J.deleteBuffer(X.buffer),Q.delete(Y)}function H(Y,X){if(Y.isInterleavedBufferAttribute)Y=Y.data;if(Y.isGLBufferAttribute){let E=Q.get(Y);if(!E||E.version<Y.version)Q.set(Y,{buffer:Y.buffer,type:Y.type,bytesPerElement:Y.elementSize,version:Y.version});return}let U=Q.get(Y);if(U===void 0)Q.set(Y,$(Y,X));else if(U.version<Y.version){if(U.size!==Y.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");W(U.buffer,Y,X),U.version=Y.version}}return{get:Z,remove:K,update:H}}var lY=`#ifdef USE_ALPHAHASH
\tif ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dY=`#ifdef USE_ALPHAHASH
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
#endif`,uY=`#ifdef USE_ALPHAMAP
\tdiffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cY=`#ifdef USE_ALPHAMAP
\tuniform sampler2D alphaMap;
#endif`,nY=`#ifdef USE_ALPHATEST
\t#ifdef ALPHA_TO_COVERAGE
\tdiffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
\tif ( diffuseColor.a == 0.0 ) discard;
\t#else
\tif ( diffuseColor.a < alphaTest ) discard;
\t#endif
#endif`,sY=`#ifdef USE_ALPHATEST
\tuniform float alphaTest;
#endif`,iY=`#ifdef USE_AOMAP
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
#endif`,oY=`#ifdef USE_AOMAP
\tuniform sampler2D aoMap;
\tuniform float aoMapIntensity;
#endif`,aY=`#ifdef USE_BATCHING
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
#endif`,rY=`#ifdef USE_BATCHING
\tmat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,tY=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
\tvPosition = vec3( position );
#endif`,eY=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
\tvec3 objectTangent = vec3( tangent.xyz );
#endif`,JX=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,QX=`#ifdef USE_IRIDESCENCE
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
#endif`,$X=`#ifdef USE_BUMPMAP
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
#endif`,WX=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,ZX=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
\tuniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,KX=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
#endif`,HX=`#if NUM_CLIPPING_PLANES > 0
\tvClipPosition = - mvPosition.xyz;
#endif`,YX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tdiffuseColor *= vColor;
#endif`,XX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tvarying vec4 vColor;
#endif`,UX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
\tvarying vec4 vColor;
#endif`,NX=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,GX=`#define PI 3.141592653589793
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
} // validated`,EX=`vec3 transformedNormal = objectNormal;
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
#endif`,qX=`#ifdef USE_DISPLACEMENTMAP
\tuniform sampler2D displacementMap;
\tuniform float displacementScale;
\tuniform float displacementBias;
#endif`,FX=`#ifdef USE_DISPLACEMENTMAP
\ttransformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,DX=`#ifdef USE_EMISSIVEMAP
\tvec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
\t\temissiveColor = sRGBTransferEOTF( emissiveColor );
\t#endif
\ttotalEmissiveRadiance *= emissiveColor.rgb;
#endif`,OX=`#ifdef USE_EMISSIVEMAP
\tuniform sampler2D emissiveMap;
#endif`,RX="gl_FragColor = linearToOutputTexel( gl_FragColor );",MX=`vec4 LinearTransferOETF( in vec4 value ) {
\treturn value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,LX=`#ifdef USE_ENVMAP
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
#endif`,VX=`#ifdef USE_ENVMAP
\tuniform float envMapIntensity;
\tuniform mat3 envMapRotation;
\tuniform samplerCube envMap;
\t#ifdef ENVMAP_TYPE_PMREM
\t\tfloat roughnessToMip( const in float roughness ) {
\t\t\tfloat r = clamp( roughness, 0.0, 1.0 );
\t\t\treturn ENVMAP_MAX_LOD * r * ( 2.0 - r );
\t\t}
\t#endif
#endif`,kX=`#ifdef USE_ENVMAP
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
#endif`,BX=`#ifdef USE_ENVMAP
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
#endif`,zX=`#ifdef USE_ENVMAP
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
#endif`,IX=`#ifdef USE_FOG
\tvFogDepth = - mvPosition.z;
#endif`,AX=`#ifdef USE_FOG
\tvarying float vFogDepth;
#endif`,_X=`#ifdef USE_FOG
\t#ifdef FOG_EXP2
\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
\t#else
\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
\t#endif
\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,PX=`#ifdef USE_FOG
\tuniform vec3 fogColor;
\tvarying float vFogDepth;
\t#ifdef FOG_EXP2
\t\tuniform float fogDensity;
\t#else
\t\tuniform float fogNear;
\t\tuniform float fogFar;
\t#endif
#endif`,CX=`#ifdef USE_GRADIENTMAP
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
}`,TX=`#ifdef USE_LIGHTMAP
\tuniform sampler2D lightMap;
\tuniform float lightMapIntensity;
#endif`,wX=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,SX=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Lambert`,jX=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,vX=`#ifdef USE_ENVMAP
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
#endif`,yX=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,fX=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Toon`,bX=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hX=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_BlinnPhong`,xX=`PhysicalMaterial material;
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
#endif`,gX=`uniform sampler2D dfgLUT;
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
}`,pX=`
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
#endif`,mX=`#if defined( RE_IndirectDiffuse )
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
#endif`,lX=`#if defined( RE_IndirectDiffuse )
\t#if defined( LAMBERT ) || defined( PHONG )
\t\tirradiance += iblIrradiance;
\t#endif
\tRE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dX=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,uX=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tgl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,cX=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tuniform float logDepthBufFC;
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,nX=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,sX=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvFragDepth = 1.0 + gl_Position.w;
\tvIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,iX=`#ifdef USE_MAP
\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE
\t\tsampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
\t#endif
\tdiffuseColor *= sampledDiffuseColor;
#endif`,oX=`#ifdef USE_MAP
\tuniform sampler2D map;
#endif`,aX=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,rX=`#if defined( USE_POINTS_UV )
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
#endif`,tX=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
\tvec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
\tmetalnessFactor *= texelMetalness.b;
#endif`,eX=`#ifdef USE_METALNESSMAP
\tuniform sampler2D metalnessMap;
#endif`,JU=`#ifdef USE_INSTANCING_MORPH
\tfloat morphTargetInfluences[ MORPHTARGETS_COUNT ];
\tfloat morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tmorphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
\t}
#endif`,QU=`#if defined( USE_MORPHCOLORS )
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
#endif`,$U=`#ifdef USE_MORPHNORMALS
\tobjectNormal *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,WU=`#ifdef USE_MORPHTARGETS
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
#endif`,ZU=`#ifdef USE_MORPHTARGETS
\ttransformed *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,KU=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,HU=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,YU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,XU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,UU=`#ifndef FLAT_SHADED
\tvNormal = normalize( transformedNormal );
\t#ifdef USE_TANGENT
\t\tvTangent = normalize( transformedTangent );
\t\tvBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
\t\t#ifdef FLIP_SIDED
\t\t\tvBitangent = - vBitangent;
\t\t#endif
\t#endif
#endif`,NU=`#ifdef USE_NORMALMAP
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
#endif`,GU=`#ifdef USE_CLEARCOAT
\tvec3 clearcoatNormal = nonPerturbedNormal;
#endif`,EU=`#ifdef USE_CLEARCOAT_NORMALMAP
\tvec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
\tclearcoatMapN.xy *= clearcoatNormalScale;
\tclearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qU=`#ifdef USE_CLEARCOATMAP
\tuniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tuniform sampler2D clearcoatNormalMap;
\tuniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tuniform sampler2D clearcoatRoughnessMap;
#endif`,FU=`#ifdef USE_IRIDESCENCEMAP
\tuniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tuniform sampler2D iridescenceThicknessMap;
#endif`,DU=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,OU=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,RU=`#ifdef PREMULTIPLIED_ALPHA
\tgl_FragColor.rgb *= gl_FragColor.a;
#endif`,MU=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
\tmvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
\tmvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,LU=`#ifdef DITHERING
\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,VU=`#ifdef DITHERING
\tvec3 dithering( vec3 color ) {
\t\tfloat grid_position = rand( gl_FragCoord.xy );
\t\tvec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
\t\tdither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
\t\treturn color + dither_shift_RGB;
\t}
#endif`,kU=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
\tvec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
\troughnessFactor *= texelRoughness.g;
#endif`,BU=`#ifdef USE_ROUGHNESSMAP
\tuniform sampler2D roughnessMap;
#endif`,zU=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,IU=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,AU=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,_U=`float getShadowMask() {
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
}`,PU=`#ifdef USE_SKINNING
\tmat4 boneMatX = getBoneMatrix( skinIndex.x );
\tmat4 boneMatY = getBoneMatrix( skinIndex.y );
\tmat4 boneMatZ = getBoneMatrix( skinIndex.z );
\tmat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,CU=`#ifdef USE_SKINNING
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
#endif`,TU=`#ifdef USE_SKINNING
\tvec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
\tvec4 skinned = vec4( 0.0 );
\tskinned += boneMatX * skinVertex * skinWeight.x;
\tskinned += boneMatY * skinVertex * skinWeight.y;
\tskinned += boneMatZ * skinVertex * skinWeight.z;
\tskinned += boneMatW * skinVertex * skinWeight.w;
\ttransformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wU=`#ifdef USE_SKINNING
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
#endif`,SU=`float specularStrength;
#ifdef USE_SPECULARMAP
\tvec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
\tspecularStrength = texelSpecular.r;
#else
\tspecularStrength = 1.0;
#endif`,jU=`#ifdef USE_SPECULARMAP
\tuniform sampler2D specularMap;
#endif`,vU=`#if defined( TONE_MAPPING )
\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,yU=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,fU=`#ifdef USE_TRANSMISSION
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
#endif`,bU=`#ifdef USE_TRANSMISSION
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
#endif`,hU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gU=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,pU=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
\tvec4 worldPosition = vec4( transformed, 1.0 );
\t#ifdef USE_BATCHING
\t\tworldPosition = batchingMatrix * worldPosition;
\t#endif
\t#ifdef USE_INSTANCING
\t\tworldPosition = instanceMatrix * worldPosition;
\t#endif
\tworldPosition = modelMatrix * worldPosition;
#endif`,mU=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;
\tgl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lU=`uniform sampler2D t2D;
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
}`,dU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,uU=`uniform float backgroundBlurriness;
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
}`,cU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,nU=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
\tvec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
\tgl_FragColor = texColor;
\tgl_FragColor.a *= opacity;
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,sU=`#include <common>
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
}`,iU=`#if DEPTH_PACKING == 3200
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
}`,oU=`#define DISTANCE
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
}`,aU=`#define DISTANCE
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
}`,rU=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
}`,tU=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
\tvec3 direction = normalize( vWorldDirection );
\tvec2 sampleUV = equirectUv( direction );
\tgl_FragColor = texture2D( tEquirect, sampleUV );
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,eU=`uniform float scale;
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
}`,JN=`uniform vec3 diffuse;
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
}`,QN=`#include <common>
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
}`,$N=`uniform vec3 diffuse;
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
}`,WN=`#define LAMBERT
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
}`,ZN=`#define LAMBERT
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
}`,KN=`#define MATCAP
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
}`,HN=`#define MATCAP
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
}`,YN=`#define NORMAL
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
}`,XN=`#define NORMAL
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
}`,UN=`#define PHONG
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
}`,NN=`#define PHONG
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
}`,GN=`#define STANDARD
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
}`,EN=`#define STANDARD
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
}`,qN=`#define TOON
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
}`,FN=`#define TOON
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
}`,DN=`uniform float size;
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
}`,ON=`uniform vec3 diffuse;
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
}`,RN=`#include <common>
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
}`,MN=`uniform vec3 color;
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
}`,LN=`uniform float rotation;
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
}`,VN=`uniform vec3 diffuse;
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
}`,m0={alphahash_fragment:lY,alphahash_pars_fragment:dY,alphamap_fragment:uY,alphamap_pars_fragment:cY,alphatest_fragment:nY,alphatest_pars_fragment:sY,aomap_fragment:iY,aomap_pars_fragment:oY,batching_pars_vertex:aY,batching_vertex:rY,begin_vertex:tY,beginnormal_vertex:eY,bsdfs:JX,iridescence_fragment:QX,bumpmap_pars_fragment:$X,clipping_planes_fragment:WX,clipping_planes_pars_fragment:ZX,clipping_planes_pars_vertex:KX,clipping_planes_vertex:HX,color_fragment:YX,color_pars_fragment:XX,color_pars_vertex:UX,color_vertex:NX,common:GX,defaultnormal_vertex:EX,displacementmap_pars_vertex:qX,displacementmap_vertex:FX,emissivemap_fragment:DX,emissivemap_pars_fragment:OX,colorspace_fragment:RX,colorspace_pars_fragment:MX,envmap_fragment:LX,envmap_common_pars_fragment:VX,envmap_pars_fragment:kX,envmap_pars_vertex:BX,envmap_physical_pars_fragment:vX,envmap_vertex:zX,fog_vertex:IX,fog_pars_vertex:AX,fog_fragment:_X,fog_pars_fragment:PX,gradientmap_pars_fragment:CX,lightmap_pars_fragment:TX,lights_lambert_fragment:wX,lights_lambert_pars_fragment:SX,lights_pars_begin:jX,lights_toon_fragment:yX,lights_toon_pars_fragment:fX,lights_phong_fragment:bX,lights_phong_pars_fragment:hX,lights_physical_fragment:xX,lights_physical_pars_fragment:gX,lights_fragment_begin:pX,lights_fragment_maps:mX,lights_fragment_end:lX,lightprobes_pars_fragment:dX,logdepthbuf_fragment:uX,logdepthbuf_pars_fragment:cX,logdepthbuf_pars_vertex:nX,logdepthbuf_vertex:sX,map_fragment:iX,map_pars_fragment:oX,map_particle_fragment:aX,map_particle_pars_fragment:rX,metalnessmap_fragment:tX,metalnessmap_pars_fragment:eX,morphinstance_vertex:JU,morphcolor_vertex:QU,morphnormal_vertex:$U,morphtarget_pars_vertex:WU,morphtarget_vertex:ZU,normal_fragment_begin:KU,normal_fragment_maps:HU,normal_pars_fragment:YU,normal_pars_vertex:XU,normal_vertex:UU,normalmap_pars_fragment:NU,clearcoat_normal_fragment_begin:GU,clearcoat_normal_fragment_maps:EU,clearcoat_pars_fragment:qU,iridescence_pars_fragment:FU,opaque_fragment:DU,packing:OU,premultiplied_alpha_fragment:RU,project_vertex:MU,dithering_fragment:LU,dithering_pars_fragment:VU,roughnessmap_fragment:kU,roughnessmap_pars_fragment:BU,shadowmap_pars_fragment:zU,shadowmap_pars_vertex:IU,shadowmap_vertex:AU,shadowmask_pars_fragment:_U,skinbase_vertex:PU,skinning_pars_vertex:CU,skinning_vertex:TU,skinnormal_vertex:wU,specularmap_fragment:SU,specularmap_pars_fragment:jU,tonemapping_fragment:vU,tonemapping_pars_fragment:yU,transmission_fragment:fU,transmission_pars_fragment:bU,uv_pars_fragment:hU,uv_pars_vertex:xU,uv_vertex:gU,worldpos_vertex:pU,background_vert:mU,background_frag:lU,backgroundCube_vert:dU,backgroundCube_frag:uU,cube_vert:cU,cube_frag:nU,depth_vert:sU,depth_frag:iU,distance_vert:oU,distance_frag:aU,equirect_vert:rU,equirect_frag:tU,linedashed_vert:eU,linedashed_frag:JN,meshbasic_vert:QN,meshbasic_frag:$N,meshlambert_vert:WN,meshlambert_frag:ZN,meshmatcap_vert:KN,meshmatcap_frag:HN,meshnormal_vert:YN,meshnormal_frag:XN,meshphong_vert:UN,meshphong_frag:NN,meshphysical_vert:GN,meshphysical_frag:EN,meshtoon_vert:qN,meshtoon_frag:FN,points_vert:DN,points_frag:ON,shadow_vert:RN,shadow_frag:MN,sprite_vert:LN,sprite_frag:VN},M0={common:{diffuse:{value:new j0(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new h0},alphaMap:{value:null},alphaMapTransform:{value:new h0},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new h0}},envmap:{envMap:{value:null},envMapRotation:{value:new h0},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new h0}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new h0}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new h0},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new h0},normalScale:{value:new G0(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new h0},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new h0}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new h0}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new h0}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new j0(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new j0(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new h0},alphaTest:{value:0},uvTransform:{value:new h0}},sprite:{diffuse:{value:new j0(16777215)},opacity:{value:1},center:{value:new G0(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new h0},alphaMap:{value:null},alphaMapTransform:{value:new h0},alphaTest:{value:0}}},M9={basic:{uniforms:xJ([M0.common,M0.specularmap,M0.envmap,M0.aomap,M0.lightmap,M0.fog]),vertexShader:m0.meshbasic_vert,fragmentShader:m0.meshbasic_frag},lambert:{uniforms:xJ([M0.common,M0.specularmap,M0.envmap,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.fog,M0.lights,{emissive:{value:new j0(0)},envMapIntensity:{value:1}}]),vertexShader:m0.meshlambert_vert,fragmentShader:m0.meshlambert_frag},phong:{uniforms:xJ([M0.common,M0.specularmap,M0.envmap,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.fog,M0.lights,{emissive:{value:new j0(0)},specular:{value:new j0(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:m0.meshphong_vert,fragmentShader:m0.meshphong_frag},standard:{uniforms:xJ([M0.common,M0.envmap,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.roughnessmap,M0.metalnessmap,M0.fog,M0.lights,{emissive:{value:new j0(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:m0.meshphysical_vert,fragmentShader:m0.meshphysical_frag},toon:{uniforms:xJ([M0.common,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.gradientmap,M0.fog,M0.lights,{emissive:{value:new j0(0)}}]),vertexShader:m0.meshtoon_vert,fragmentShader:m0.meshtoon_frag},matcap:{uniforms:xJ([M0.common,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.fog,{matcap:{value:null}}]),vertexShader:m0.meshmatcap_vert,fragmentShader:m0.meshmatcap_frag},points:{uniforms:xJ([M0.points,M0.fog]),vertexShader:m0.points_vert,fragmentShader:m0.points_frag},dashed:{uniforms:xJ([M0.common,M0.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:m0.linedashed_vert,fragmentShader:m0.linedashed_frag},depth:{uniforms:xJ([M0.common,M0.displacementmap]),vertexShader:m0.depth_vert,fragmentShader:m0.depth_frag},normal:{uniforms:xJ([M0.common,M0.bumpmap,M0.normalmap,M0.displacementmap,{opacity:{value:1}}]),vertexShader:m0.meshnormal_vert,fragmentShader:m0.meshnormal_frag},sprite:{uniforms:xJ([M0.sprite,M0.fog]),vertexShader:m0.sprite_vert,fragmentShader:m0.sprite_frag},background:{uniforms:{uvTransform:{value:new h0},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:m0.background_vert,fragmentShader:m0.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new h0}},vertexShader:m0.backgroundCube_vert,fragmentShader:m0.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:m0.cube_vert,fragmentShader:m0.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:m0.equirect_vert,fragmentShader:m0.equirect_frag},distance:{uniforms:xJ([M0.common,M0.displacementmap,{referencePosition:{value:new f},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:m0.distance_vert,fragmentShader:m0.distance_frag},shadow:{uniforms:xJ([M0.lights,M0.fog,{color:{value:new j0(0)},opacity:{value:1}}]),vertexShader:m0.shadow_vert,fragmentShader:m0.shadow_frag}};M9.physical={uniforms:xJ([M9.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new h0},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new h0},clearcoatNormalScale:{value:new G0(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new h0},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new h0},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new h0},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new h0},sheen:{value:0},sheenColor:{value:new j0(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new h0},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new h0},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new h0},transmissionSamplerSize:{value:new G0},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new h0},attenuationDistance:{value:0},attenuationColor:{value:new j0(0)},specularColor:{value:new j0(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new h0},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new h0},anisotropyVector:{value:new G0},anisotropyMap:{value:null},anisotropyMapTransform:{value:new h0}}]),vertexShader:m0.meshphysical_vert,fragmentShader:m0.meshphysical_frag};var e6={r:0,b:0,g:0},kN=new JJ,rK=new h0;rK.set(-1,0,0,0,1,0,0,0,1);function BN(J,Q,$,W,Z,K){let H=new j0(0),Y=Z===!0?0:1,X,U,E=null,G=0,N=null;function q(I){let z=I.isScene===!0?I.background:null;if(z&&z.isTexture){let M=I.backgroundBlurriness>0;z=Q.get(z,M)}return z}function R(I){let z=!1,M=q(I);if(M===null)D(H,Y);else if(M&&M.isColor)D(M,1),z=!0;let A=J.xr.getEnvironmentBlendMode();if(A==="additive")$.buffers.color.setClear(0,0,0,1,K);else if(A==="alpha-blend")$.buffers.color.setClear(0,0,0,0,K);if(J.autoClear||z)$.buffers.depth.setTest(!0),$.buffers.depth.setMask(!0),$.buffers.color.setMask(!0),J.clear(J.autoClearColor,J.autoClearDepth,J.autoClearStencil)}function B(I,z){let M=q(z);if(M&&M.isCubeTexture){if(U===void 0)U=new NJ(new SJ(1,1,1),new b9({name:"BackgroundCubeMaterial",uniforms:F8(M9.backgroundCube.uniforms),vertexShader:M9.backgroundCube.vertexShader,fragmentShader:M9.backgroundCube.fragmentShader,side:hJ,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),U.geometry.deleteAttribute("normal"),U.geometry.deleteAttribute("uv"),U.onBeforeRender=function(A,P,O){this.matrixWorld.copyPosition(O.matrixWorld)},Object.defineProperty(U.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),W.update(U);if(U.material.uniforms.envMap.value=M,U.material.uniforms.backgroundBlurriness.value=z.backgroundBlurriness,U.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,U.material.uniforms.backgroundRotation.value.setFromMatrix4(kN.makeRotationFromEuler(z.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1)U.material.uniforms.backgroundRotation.value.premultiply(rK);if(U.material.toneMapped=i0.getTransfer(M.colorSpace)!==HJ,E!==M||G!==M.version||N!==J.toneMapping)U.material.needsUpdate=!0,E=M,G=M.version,N=J.toneMapping;U.layers.enableAll(),I.unshift(U,U.geometry,U.material,0,0,null)}else if(M&&M.isTexture){if(X===void 0)X=new NJ(new f9(2,2),new b9({name:"BackgroundMaterial",uniforms:F8(M9.background.uniforms),vertexShader:M9.background.vertexShader,fragmentShader:M9.background.fragmentShader,side:l8,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),X.geometry.deleteAttribute("normal"),Object.defineProperty(X.material,"map",{get:function(){return this.uniforms.t2D.value}}),W.update(X);if(X.material.uniforms.t2D.value=M,X.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,X.material.toneMapped=i0.getTransfer(M.colorSpace)!==HJ,M.matrixAutoUpdate===!0)M.updateMatrix();if(X.material.uniforms.uvTransform.value.copy(M.matrix),E!==M||G!==M.version||N!==J.toneMapping)X.material.needsUpdate=!0,E=M,G=M.version,N=J.toneMapping;X.layers.enableAll(),I.unshift(X,X.geometry,X.material,0,0,null)}}function D(I,z){I.getRGB(e6,o$(J)),$.buffers.color.setClear(e6.r,e6.g,e6.b,z,K)}function F(){if(U!==void 0)U.geometry.dispose(),U.material.dispose(),U=void 0;if(X!==void 0)X.geometry.dispose(),X.material.dispose(),X=void 0}return{getClearColor:function(){return H},setClearColor:function(I,z=1){H.set(I),Y=z,D(H,Y)},getClearAlpha:function(){return Y},setClearAlpha:function(I){Y=I,D(H,Y)},render:R,addToRenderList:B,dispose:F}}function zN(J,Q){let $=J.getParameter(J.MAX_VERTEX_ATTRIBS),W={},Z=N(null),K=Z,H=!1;function Y(w,b,s,C,a){let x=!1,j=G(w,C,s,b);if(K!==j)K=j,U(K.object);if(x=q(w,C,s,a),x)R(w,C,s,a);if(a!==null)Q.update(a,J.ELEMENT_ARRAY_BUFFER);if(x||H){if(H=!1,M(w,b,s,C),a!==null)J.bindBuffer(J.ELEMENT_ARRAY_BUFFER,Q.get(a).buffer)}}function X(){return J.createVertexArray()}function U(w){return J.bindVertexArray(w)}function E(w){return J.deleteVertexArray(w)}function G(w,b,s,C){let a=C.wireframe===!0,x=W[b.id];if(x===void 0)x={},W[b.id]=x;let j=w.isInstancedMesh===!0?w.id:0,c=x[j];if(c===void 0)c={},x[j]=c;let g=c[s.id];if(g===void 0)g={},c[s.id]=g;let u=g[a];if(u===void 0)u=N(X()),g[a]=u;return u}function N(w){let b=[],s=[],C=[];for(let a=0;a<$;a++)b[a]=0,s[a]=0,C[a]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:s,attributeDivisors:C,object:w,attributes:{},index:null}}function q(w,b,s,C){let a=K.attributes,x=b.attributes,j=0,c=s.getAttributes();for(let g in c)if(c[g].location>=0){let e=a[g],K0=x[g];if(K0===void 0){if(g==="instanceMatrix"&&w.instanceMatrix)K0=w.instanceMatrix;if(g==="instanceColor"&&w.instanceColor)K0=w.instanceColor}if(e===void 0)return!0;if(e.attribute!==K0)return!0;if(K0&&e.data!==K0.data)return!0;j++}if(K.attributesNum!==j)return!0;if(K.index!==C)return!0;return!1}function R(w,b,s,C){let a={},x=b.attributes,j=0,c=s.getAttributes();for(let g in c)if(c[g].location>=0){let e=x[g];if(e===void 0){if(g==="instanceMatrix"&&w.instanceMatrix)e=w.instanceMatrix;if(g==="instanceColor"&&w.instanceColor)e=w.instanceColor}let K0={};if(K0.attribute=e,e&&e.data)K0.data=e.data;a[g]=K0,j++}K.attributes=a,K.attributesNum=j,K.index=C}function B(){let w=K.newAttributes;for(let b=0,s=w.length;b<s;b++)w[b]=0}function D(w){F(w,0)}function F(w,b){let{newAttributes:s,enabledAttributes:C,attributeDivisors:a}=K;if(s[w]=1,C[w]===0)J.enableVertexAttribArray(w),C[w]=1;if(a[w]!==b)J.vertexAttribDivisor(w,b),a[w]=b}function I(){let{newAttributes:w,enabledAttributes:b}=K;for(let s=0,C=b.length;s<C;s++)if(b[s]!==w[s])J.disableVertexAttribArray(s),b[s]=0}function z(w,b,s,C,a,x,j){if(j===!0)J.vertexAttribIPointer(w,b,s,a,x);else J.vertexAttribPointer(w,b,s,C,a,x)}function M(w,b,s,C){B();let a=C.attributes,x=s.getAttributes(),j=b.defaultAttributeValues;for(let c in x){let g=x[c];if(g.location>=0){let u=a[c];if(u===void 0){if(c==="instanceMatrix"&&w.instanceMatrix)u=w.instanceMatrix;if(c==="instanceColor"&&w.instanceColor)u=w.instanceColor}if(u!==void 0){let{normalized:e,itemSize:K0}=u,h=Q.get(u);if(h===void 0)continue;let{buffer:i,type:Q0,bytesPerElement:Z0}=h,O0=Q0===J.INT||Q0===J.UNSIGNED_INT||u.gpuType===sQ;if(u.isInterleavedBufferAttribute){let F0=u.data,b0=F0.isInterleavedBuffer===!0?F0.stride:F0.itemSize,C0=u.offset;if(F0.isInstancedInterleavedBuffer||F0.isInstancedBufferAttribute){for(let T0=0;T0<g.locationSize;T0++)F(g.location+T0,F0.meshPerAttribute);if(w.isInstancedMesh!==!0&&C._maxInstanceCount===void 0)C._maxInstanceCount=F0.meshPerAttribute*F0.count}else for(let T0=0;T0<g.locationSize;T0++)D(g.location+T0);J.bindBuffer(J.ARRAY_BUFFER,i);for(let T0=0;T0<g.locationSize;T0++)z(g.location+T0,K0/g.locationSize,Q0,e,b0*Z0,(C0+K0/g.locationSize*T0)*Z0,O0)}else{if(u.isInstancedBufferAttribute){for(let F0=0;F0<g.locationSize;F0++)F(g.location+F0,u.meshPerAttribute);if(w.isInstancedMesh!==!0&&C._maxInstanceCount===void 0)C._maxInstanceCount=u.meshPerAttribute*u.count}else for(let F0=0;F0<g.locationSize;F0++)D(g.location+F0);J.bindBuffer(J.ARRAY_BUFFER,i);for(let F0=0;F0<g.locationSize;F0++)z(g.location+F0,K0/g.locationSize,Q0,e,K0*Z0,K0/g.locationSize*F0*Z0,O0)}}else if(j!==void 0){let e=j[c];if(e!==void 0)switch(e.length){case 2:J.vertexAttrib2fv(g.location,e);break;case 3:J.vertexAttrib3fv(g.location,e);break;case 4:J.vertexAttrib4fv(g.location,e);break;default:J.vertexAttrib1fv(g.location,e)}}}}I()}function A(){T();for(let w in W){let b=W[w];for(let s in b){let C=b[s];for(let a in C){let x=C[a];for(let j in x)E(x[j].object),delete x[j];delete C[a]}}delete W[w]}}function P(w){if(W[w.id]===void 0)return;let b=W[w.id];for(let s in b){let C=b[s];for(let a in C){let x=C[a];for(let j in x)E(x[j].object),delete x[j];delete C[a]}}delete W[w.id]}function O(w){for(let b in W){let s=W[b];for(let C in s){let a=s[C];if(a[w.id]===void 0)continue;let x=a[w.id];for(let j in x)E(x[j].object),delete x[j];delete a[w.id]}}}function k(w){for(let b in W){let s=W[b],C=w.isInstancedMesh===!0?w.id:0,a=s[C];if(a===void 0)continue;for(let x in a){let j=a[x];for(let c in j)E(j[c].object),delete j[c];delete a[x]}if(delete s[C],Object.keys(s).length===0)delete W[b]}}function T(){if(p(),H=!0,K===Z)return;K=Z,U(K.object)}function p(){Z.geometry=null,Z.program=null,Z.wireframe=!1}return{setup:Y,reset:T,resetDefaultState:p,dispose:A,releaseStatesOfGeometry:P,releaseStatesOfObject:k,releaseStatesOfProgram:O,initAttributes:B,enableAttribute:D,disableUnusedAttributes:I}}function IN(J,Q,$){let W;function Z(X){W=X}function K(X,U){J.drawArrays(W,X,U),$.update(U,W,1)}function H(X,U,E){if(E===0)return;J.drawArraysInstanced(W,X,U,E),$.update(U,W,E)}function Y(X,U,E){if(E===0)return;Q.get("WEBGL_multi_draw").multiDrawArraysWEBGL(W,X,0,U,0,E);let N=0;for(let q=0;q<E;q++)N+=U[q];$.update(N,W,1)}this.setMode=Z,this.render=K,this.renderInstances=H,this.renderMultiDraw=Y}function AN(J,Q,$,W){let Z;function K(){if(Z!==void 0)return Z;if(Q.has("EXT_texture_filter_anisotropic")===!0){let O=Q.get("EXT_texture_filter_anisotropic");Z=J.getParameter(O.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else Z=0;return Z}function H(O){if(O!==T9&&W.convert(O)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function Y(O){let k=O===D9&&(Q.has("EXT_color_buffer_half_float")||Q.has("EXT_color_buffer_float"));if(O!==Y9&&O!==C9&&!k&&W.convert(O)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function X(O){if(O==="highp"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.HIGH_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.HIGH_FLOAT).precision>0)return"highp";O="mediump"}if(O==="mediump"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.MEDIUM_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let U=$.precision!==void 0?$.precision:"highp",E=X(U);if(E!==U)y0("WebGLRenderer:",U,"not supported, using",E,"instead."),U=E;let G=$.reversedDepthBuffer===!0&&Q.has("EXT_clip_control"),N=$.logarithmicDepthBuffer===!0&&G===!1;if($.reversedDepthBuffer===!0&&G===!1)y0("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if($.logarithmicDepthBuffer===!0&&G===!0)y0("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let q=J.getParameter(J.MAX_TEXTURE_IMAGE_UNITS),R=J.getParameter(J.MAX_VERTEX_TEXTURE_IMAGE_UNITS),B=J.getParameter(J.MAX_TEXTURE_SIZE),D=J.getParameter(J.MAX_CUBE_MAP_TEXTURE_SIZE),F=J.getParameter(J.MAX_VERTEX_ATTRIBS),I=J.getParameter(J.MAX_VERTEX_UNIFORM_VECTORS),z=J.getParameter(J.MAX_VARYING_VECTORS),M=J.getParameter(J.MAX_FRAGMENT_UNIFORM_VECTORS),A=J.getParameter(J.MAX_SAMPLES),P=J.getParameter(J.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:K,getMaxPrecision:X,textureFormatReadable:H,textureTypeReadable:Y,precision:U,logarithmicDepthBuffer:N,reversedDepthBuffer:G,maxTextures:q,maxVertexTextures:R,maxTextureSize:B,maxCubemapSize:D,maxAttributes:F,maxVertexUniforms:I,maxVaryings:z,maxFragmentUniforms:M,maxSamples:A,samples:P}}function _N(J){let Q=this,$=null,W=0,Z=!1,K=!1,H=new q9,Y=new h0,X={value:null,needsUpdate:!1};this.uniform=X,this.numPlanes=0,this.numIntersection=0,this.init=function(G,N){let q=G.length!==0||N||W!==0||Z;return Z=N,W=G.length,q},this.beginShadows=function(){K=!0,E(null)},this.endShadows=function(){K=!1},this.setGlobalState=function(G,N){$=E(G,N,0)},this.setState=function(G,N,q){let{clippingPlanes:R,clipIntersection:B,clipShadows:D}=G,F=J.get(G);if(!Z||R===null||R.length===0||K&&!D)if(K)E(null);else U();else{let I=K?0:W,z=I*4,M=F.clippingState||null;X.value=M,M=E(R,N,z,q);for(let A=0;A!==z;++A)M[A]=$[A];F.clippingState=M,this.numIntersection=B?this.numPlanes:0,this.numPlanes+=I}};function U(){if(X.value!==$)X.value=$,X.needsUpdate=W>0;Q.numPlanes=W,Q.numIntersection=0}function E(G,N,q,R){let B=G!==null?G.length:0,D=null;if(B!==0){if(D=X.value,R!==!0||D===null){let F=q+B*4,I=N.matrixWorldInverse;if(Y.getNormalMatrix(I),D===null||D.length<F)D=new Float32Array(F);for(let z=0,M=q;z!==B;++z,M+=4)H.copy(G[z]).applyMatrix4(I,Y),H.normal.toArray(D,M),D[M+3]=H.constant}X.value=D,X.needsUpdate=!0}return Q.numPlanes=B,Q.numIntersection=0,D}}class QQ extends tJ{constructor(J=1,Q={}){super(J,J,Q);this.isWebGLCubeRenderTarget=!0;let $={width:J,height:J,depth:1},W=[$,$,$,$,$,$];this.texture=new x6(W),this._setTextureOptions(Q),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(J,Q){this.texture.type=Q.type,this.texture.colorSpace=Q.colorSpace,this.texture.generateMipmaps=Q.generateMipmaps,this.texture.minFilter=Q.minFilter,this.texture.magFilter=Q.magFilter;let $={uniforms:{tEquirect:{value:null}},vertexShader:`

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
\t\t\t`},W=new SJ(5,5,5),Z=new b9({name:"CubemapFromEquirect",uniforms:F8($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,side:hJ,blending:X8});Z.uniforms.tEquirect.value=Q;let K=new NJ(W,Z),H=Q.minFilter;if(Q.minFilter===u9)Q.minFilter=rJ;return new f7(1,10,this).update(J,K),Q.minFilter=H,K.geometry.dispose(),K.material.dispose(),this}clear(J,Q=!0,$=!0,W=!0){let Z=J.getRenderTarget();for(let K=0;K<6;K++)J.setRenderTarget(this,K),J.clear(Q,$,W);J.setRenderTarget(Z)}}var TK=256,PN=3,CN=20,tK=256,eK=16,TN=3,wN=new f,SN=new j0;class o8{constructor(J){this._renderer=J,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new f7(1,10,null),this._boxMesh=new NJ(new SJ(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(J,Q=0,$=0.1,W=100,Z={}){let{size:K=256,position:H=wN}=Z,Y=this._renderer;this._setSize(K);let X=this._allocateTarget(),U=this._getSourceTarget(!0);if(Q>0)U.texture.mipmapsAutoUpdate=!1;let{autoClear:E,autoClearColor:G,autoClearDepth:N,autoClearStencil:q}=Y,R=J.background;if(Y.autoClear=!0,Y.autoClearColor=!0,Y.autoClearDepth=!0,Y.autoClearStencil=!0,R===null)J.background=Y.getClearColor(SN);let B=new f7($,W,U);if(B.position.copy(H),B.update(Y,J),Y.autoClear=E,Y.autoClearColor=G,Y.autoClearDepth=N,Y.autoClearStencil=q,J.background=R,Q>0)U.texture.mipmapsAutoUpdate=!0,this._blur(X,Q);return this._applyPMREM(X),X}fromEquirectangular(J,Q=null){return this._fromTexture(J,Q)}fromCubemap(J,Q=null){return this._fromTexture(J,Q)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=jK(),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=SK(),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._boxMesh.geometry.dispose()}static lodToRoughness(J,Q){return Q>0?1-Math.sqrt(1-J/Q):0}_setSize(J){this._cubeSize=Math.max(TK,EK(J))}_fromTexture(J,Q){if(J.mapping===I7||J.mapping===u8)this._setSize(J.image.length===0?TK:J.image[0].width||J.image[0].image.width);else this._setSize(J.image.width/4);let $=Q||this._allocateTarget();return this._textureToCubemap(J),this._applyPMREM($),$}_allocateTarget(){let J=this._cubeSize,Q=wK(J,!1,!1),$=Math.log2(J)-PN;for(let W=0;W<=$;W++)Q.texture.mipmaps.push({width:J>>W,height:J>>W});return Q.texture.name="PMREM",Q.texture.isPMREMTexture=!0,Q}_getSourceTarget(J=!1){let Q=this._cubeSize,$=this._sourceTarget;if($===null||$.width!==Q||J&&$.depthBuffer===!1){if($!==null)$.dispose();this._sourceTarget=wK(Q,!0,J)}return this._sourceTarget}_compileMaterial(J){this._boxMesh.material=J,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(J,Q,$){let W=this._boxMesh,Z=this._cubeCamera;W.material=$,Z.renderTarget=J,Z.activeMipmapLevel=Q;let K=J.width>>Q;J.viewport.set(0,0,K,K),Z.update(this._renderer,W),J.viewport.set(0,0,J.width,J.height)}_textureToCubemap(J){let Q;if(J.mapping===I7||J.mapping===u8){if(this._cubemapMaterial===null)this._cubemapMaterial=jK();Q=this._cubemapMaterial,Q.uniforms.flipEnvMap.value=J.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=SK();Q=this._equirectMaterial}Q.uniforms.envMap.value=J,this._renderCube(this._getSourceTarget(),0,Q)}_applyPMREM(J){if(this._ggxMaterial===null)this._ggxMaterial=jN(),this._integrationMaterial=vN();let Q=this._cubeSize,$=J.texture.mipmaps.length-1,W=this._ggxMaterial.uniforms;W.envMap.value=this._sourceTarget.texture;let Z=this._integrationMaterial.uniforms;Z.envMap.value=this._sourceTarget.texture,Z.sourceLod.value=Math.log2(Q/eK);for(let K=0;K<=$;K++){let H=o8.lodToRoughness(K,$);if(K>$-TN)Z.roughness.value=H,this._renderCube(J,K,this._integrationMaterial);else{let Y=H>0?Math.log2(Q)+0.5*Math.log2(6/(tK*Math.pow(H,4)))+0.5:0;W.roughness.value=H,W.lodBias.value=Y,this._renderCube(J,K,this._ggxMaterial)}}}_blur(J,Q){if(this._blurMaterial===null)this._blurMaterial=yN();let $=this._blurMaterial,W=$.uniforms,Z=this._sourceTarget;W.sigma.value=Math.min(Q,Math.PI)/Math.SQRT2,W.envMap.value=Z.texture,this._renderCube(J,0,$),W.envMap.value=J.texture,this._renderCube(Z,0,$)}}function wK(J,Q,$){return new QQ(J,{minFilter:u9,generateMipmaps:Q,type:D9,colorSpace:w$,depthBuffer:$})}function g7(J,Q,$){return new b9({name:J,uniforms:Q,vertexShader:m0.cube_vert,fragmentShader:$,side:hJ,blending:X8,depthTest:!1,depthWrite:!1})}function jN(){return g7("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

\t\t#define GGX_SAMPLES ${tK}u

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
\t`)}function vN(){return g7("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:eK}},`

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
\t`)}function yN(){return g7("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

\t\t#define SAMPLES ${CN}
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
\t`)}function SK(){return g7("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
\t`)}function jK(){return g7("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float flipEnvMap;

\t\tvoid main() {

\t\t\tgl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

\t\t}
\t`)}function fN(J){let Q=new WeakMap,$=new WeakMap,W=null;function Z(N,q=!1){if(N===null||N===void 0)return null;if(q)return H(N);return K(N)}function K(N){if(N&&N.isTexture){let q=N.mapping;if(q===L6||q===V6)if(Q.has(N)){let R=Q.get(N).texture;return Y(R,N.mapping)}else{let R=N.image;if(R&&R.height>0){let B=new QQ(R.height);return B.fromEquirectangularTexture(J,N),Q.set(N,B),N.addEventListener("dispose",U),Y(B.texture,N.mapping)}else return null}}return N}function H(N){if(N&&N.isTexture&&N.isPMREMTexture!==!0){let q=N.mapping,R=q===L6||q===V6,B=q===I7||q===u8;if(R||B){let D=$.get(N),F=D!==void 0?D.texture.pmremVersion:0;if(N.isRenderTargetTexture&&N.pmremVersion!==F){if(W===null)W=new o8(J);return D=R?W.fromEquirectangular(N,D):W.fromCubemap(N,D),D.texture.pmremVersion=N.pmremVersion,$.set(N,D),D.texture}else if(D!==void 0)return D.texture;else{let I=N.image;if(R&&I&&I.height>0||B&&I&&X(I)){if(W===null)W=new o8(J);return D=R?W.fromEquirectangular(N):W.fromCubemap(N),D.texture.pmremVersion=N.pmremVersion,$.set(N,D),N.addEventListener("dispose",E),D.texture}else return null}}}return N}function Y(N,q){if(q===L6)N.mapping=I7;else if(q===V6)N.mapping=u8;return N}function X(N){let q=0,R=6;for(let B=0;B<R;B++)if(N[B]!==void 0)q++;return q===R}function U(N){let q=N.target;q.removeEventListener("dispose",U);let R=Q.get(q);if(R!==void 0)Q.delete(q),R.dispose()}function E(N){let q=N.target;q.removeEventListener("dispose",E);let R=$.get(q);if(R!==void 0)$.delete(q),R.dispose()}function G(){if(Q=new WeakMap,$=new WeakMap,W!==null)W.dispose(),W=null}return{get:Z,dispose:G}}function bN(J){let Q={};function $(W){if(Q[W]!==void 0)return Q[W];let Z=J.getExtension(W);return Q[W]=Z,Z}return{has:function(W){return $(W)!==null},init:function(){$("EXT_color_buffer_float"),$("WEBGL_clip_cull_distance"),$("OES_texture_float_linear"),$("EXT_color_buffer_half_float"),$("WEBGL_multisampled_render_to_texture"),$("WEBGL_render_shared_exponent")},get:function(W){let Z=$(W);if(Z===null)K8("WebGLRenderer: "+W+" extension not supported.");return Z}}}function hN(J,Q,$,W){let Z={},K=new WeakMap,H=new FinalizationRegistry((R)=>delete Z[R]);function Y(R){X(R.target)}function X(R){if(R.index!==null)Q.remove(R.index);for(let D in R.attributes)Q.remove(R.attributes[D]);R.removeEventListener("dispose",Y),delete Z[R.id],H.unregister(R);let B=K.get(R);if(B)Q.remove(B),K.delete(R);if(W.releaseStatesOfGeometry(R),R.isInstancedBufferGeometry===!0)delete R._maxInstanceCount;$.memory.geometries--}function U(R,B){if(Z[B.id]!==void 0)return B;return B.addEventListener("dispose",Y),Z[B.id]=new WeakRef(B),H.register(B,B.id,B),$.memory.geometries++,B}function E(R){let B=R.attributes;for(let D in B)Q.update(B[D],J.ARRAY_BUFFER)}function G(R){let B=R.index,D=R.attributes.position,F=0;if(D===void 0)return;let I=B!==null?B.array.length:D.array.length/3-1,M=new(D.count>=65535?y6:v6)(Math.ceil(I/3)*6,1),A=M.array;if(B!==null){let O=B.array;F=B.version;for(let k=0,T=0;k<I;k+=3){let p=O[k+0],w=O[k+1],b=O[k+2];A[T++]=p,A[T++]=w,A[T++]=w,A[T++]=b,A[T++]=b,A[T++]=p}}else{F=D.version;for(let O=0,k=0;O<I;O+=3){let T=O+0,p=O+1,w=O+2;A[k++]=T,A[k++]=p,A[k++]=p,A[k++]=w,A[k++]=w,A[k++]=T}}M.version=F;let P=K.get(R);if(P)Q.remove(P);K.set(R,M)}function N(R){let B=K.get(R);if(B){let D=R.index;if(D!==null){if(B.version<D.version)G(R)}}else G(R);return K.get(R)}function q(){for(let R in Z){let B=Z[R].deref();if(B!==void 0)X(B)}}return{get:U,update:E,getWireframeAttribute:N,dispose:q}}function xN(J,Q,$){let W;function Z(G){W=G}let K,H;function Y(G){K=G.type,H=G.bytesPerElement}function X(G,N){J.drawElements(W,N,K,G*H),$.update(N,W,1)}function U(G,N,q){if(q===0)return;J.drawElementsInstanced(W,N,K,G*H,q),$.update(N,W,q)}function E(G,N,q){if(q===0)return;Q.get("WEBGL_multi_draw").multiDrawElementsWEBGL(W,N,0,K,G,0,q);let B=0;for(let D=0;D<q;D++)B+=N[D];$.update(B,W,1)}this.setMode=Z,this.setIndex=Y,this.render=X,this.renderInstances=U,this.renderMultiDraw=E}function gN(J){let Q={geometries:0,textures:0},$={frame:0,calls:0,triangles:0,points:0,lines:0};function W(K,H,Y){switch($.calls++,H){case J.TRIANGLES:$.triangles+=Y*(K/3);break;case J.LINES:$.lines+=Y*(K/2);break;case J.LINE_STRIP:$.lines+=Y*(K-1);break;case J.LINE_LOOP:$.lines+=Y*K;break;case J.POINTS:$.points+=Y*K;break;default:f0("WebGLInfo: Unknown draw mode:",H);break}}function Z(){$.calls=0,$.triangles=0,$.points=0,$.lines=0}return{memory:Q,render:$,programs:null,autoReset:!0,reset:Z,update:W}}function pN(J,Q,$){let W=new WeakMap,Z=new qJ;function K(H,Y,X){let U=H.morphTargetInfluences,E=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,G=E!==void 0?E.length:0,N=W.get(Y);if(N===void 0||N.count!==G){let T=function(){O.dispose(),W.delete(Y),Y.removeEventListener("dispose",T)};if(N!==void 0)N.texture.dispose();let q=Y.morphAttributes.position!==void 0,R=Y.morphAttributes.normal!==void 0,B=Y.morphAttributes.color!==void 0,D=Y.morphAttributes.position||[],F=Y.morphAttributes.normal||[],I=Y.morphAttributes.color||[],z=0;if(q===!0)z=1;if(R===!0)z=2;if(B===!0)z=3;let M=Y.attributes.position.count*z,A=1;if(M>Q.maxTextureSize)A=Math.ceil(M/Q.maxTextureSize),M=Q.maxTextureSize;let P=new Float32Array(M*A*4*G),O=new S6(P,M,A,G);O.type=C9,O.needsUpdate=!0;let k=z*4;for(let p=0;p<G;p++){let w=D[p],b=F[p],s=I[p],C=M*A*4*p;for(let a=0;a<w.count;a++){let x=a*k;if(q===!0)Z.fromBufferAttribute(w,a),P[C+x+0]=Z.x,P[C+x+1]=Z.y,P[C+x+2]=Z.z,P[C+x+3]=0;if(R===!0)Z.fromBufferAttribute(b,a),P[C+x+4]=Z.x,P[C+x+5]=Z.y,P[C+x+6]=Z.z,P[C+x+7]=0;if(B===!0)Z.fromBufferAttribute(s,a),P[C+x+8]=Z.x,P[C+x+9]=Z.y,P[C+x+10]=Z.z,P[C+x+11]=s.itemSize===4?Z.w:1}}N={count:G,texture:O,size:new G0(M,A)},W.set(Y,N),Y.addEventListener("dispose",T)}if(H.isInstancedMesh===!0&&H.morphTexture!==null)X.getUniforms().setValue(J,"morphTexture",H.morphTexture,$);else{let q=0;for(let B=0;B<U.length;B++)q+=U[B];let R=Y.morphTargetsRelative?1:1-q;X.getUniforms().setValue(J,"morphTargetBaseInfluence",R),X.getUniforms().setValue(J,"morphTargetInfluences",U)}X.getUniforms().setValue(J,"morphTargetsTexture",N.texture,$),X.getUniforms().setValue(J,"morphTargetsTextureSize",N.size)}return{update:K}}function mN(J,Q,$,W,Z){let K=new WeakMap;function H(U){let E=Z.render.frame,G=U.geometry,N=Q.get(U,G);if(K.get(N)!==E)Q.update(N),K.set(N,E);if(U.isInstancedMesh){if(U.hasEventListener("dispose",X)===!1)U.addEventListener("dispose",X);if(K.get(U)!==E){if($.update(U.instanceMatrix,J.ARRAY_BUFFER),U.instanceColor!==null)$.update(U.instanceColor,J.ARRAY_BUFFER);K.set(U,E)}}if(U.isSkinnedMesh){let q=U.skeleton;if(K.get(q)!==E)q.update(),K.set(q,E)}return N}function Y(){K=new WeakMap}function X(U){let E=U.target;if(E.removeEventListener("dispose",X),W.releaseStatesOfObject(E),$.remove(E.instanceMatrix),E.instanceColor!==null)$.remove(E.instanceColor)}return{update:H,dispose:Y}}var lN={[mQ]:"LINEAR_TONE_MAPPING",[lQ]:"REINHARD_TONE_MAPPING",[dQ]:"CINEON_TONE_MAPPING",[uQ]:"ACES_FILMIC_TONE_MAPPING",[nQ]:"AGX_TONE_MAPPING",[z7]:"NEUTRAL_TONE_MAPPING",[cQ]:"CUSTOM_TONE_MAPPING"};function dN(J,Q,$,W,Z,K){let H=new tJ(Q,$,{type:J,depthBuffer:Z,stencilBuffer:K,samples:W?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),Y=null,X=null,U=null,E=new MJ;E.setAttribute("position",new u0([-1,3,0,-1,-1,0,3,-1,0],3)),E.setAttribute("uv",new u0([0,2,0,0,2,0],2));let G=new a$({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
\t\t\t}`,depthTest:!1,depthWrite:!1}),N=new NJ(E,G),q=new t6(-1,1,1,-1,0,1),R=null,B=null,D=!1,F,I=null,z=[],M=!1;this.setSize=function(A,P){if(H.setSize(A,P),Y!==null)Y.setSize(A,P);if(X!==null)X.setSize(A,P);for(let O=0;O<z.length;O++){let k=z[O];if(k.setSize)k.setSize(A,P)}},this.setEffects=function(A){z=A,M=z.length>0&&z[0].isRenderPass===!0;let{width:P,height:O}=H;if(z.length>0&&Y===null)Y=new tJ(P,O,{type:D9,depthBuffer:!1,stencilBuffer:!1}),X=new tJ(P,O,{type:D9,depthBuffer:!1,stencilBuffer:!1});let k=Z===!0&&z.some((T)=>T.needsDepthTexture===!0);if(k!==(H.depthTexture!==null)){if(k===!0&&U===null){if(U=new o9(P,O),K===!0)U.format=n9,U.type=U8}H.dispose(),H.depthTexture=k?U:null,H.resolveDepthBuffer=k,H.storeMultisampledDepthBuffer=k}for(let T=0;T<z.length;T++){let p=z[T];if(p.setSize)p.setSize(P,O);if(k&&p.needsDepthTexture===!0&&p.setDepthTexture)p.setDepthTexture(U)}},this.begin=function(A,P){if(D)return!1;if(A.toneMapping===F9&&z.length===0)return!1;if(I=P,P!==null){let{width:O,height:k}=P;if(H.width!==O||H.height!==k)this.setSize(O,k)}if(M===!1)A.setRenderTarget(H);return F=A.toneMapping,A.toneMapping=F9,!0},this.hasRenderPass=function(){return M},this.end=function(A,P){A.toneMapping=F,D=!0;let O=H,k=Y;for(let T=0;T<z.length;T++){let p=z[T];if(p.enabled===!1)continue;if(p.render(A,k,O,P),p.needsSwap!==!1)O=k,k=k===Y?X:Y}if(R!==A.outputColorSpace||B!==A.toneMapping){if(R=A.outputColorSpace,B=A.toneMapping,G.defines={},i0.getTransfer(R)===HJ)G.defines.SRGB_TRANSFER="";let T=lN[B];if(T)G.defines[T]="";G.needsUpdate=!0}G.uniforms.tDiffuse.value=O.texture,A.setRenderTarget(I),A.render(N,q),I=null,D=!1},this.isCompositing=function(){return D},this.dispose=function(){if(H.dispose(),Y!==null)Y.dispose();if(X!==null)X.dispose();E.dispose(),G.dispose()}}var JH=new wJ,QH=new o9(1,1),$H=new p6(1),WH=new S6,ZH=new g$,KH=new x6,vK=[],yK=[],fK=new Float32Array(16),bK=new Float32Array(9),hK=new Float32Array(4);function a8(J,Q,$){let W=J[0];if(W<=0||W>0)return J;let Z=Q*$,K=vK[Z];if(K===void 0)K=new Float32Array(Z),vK[Z]=K;if(Q!==0){W.toArray(K,0);for(let H=1,Y=0;H!==Q;++H)Y+=$,J[H].toArray(K,Y)}return K}function VJ(J,Q){if(J.length!==Q.length)return!1;for(let $=0,W=J.length;$<W;$++)if(J[$]!==Q[$])return!1;return!0}function kJ(J,Q){for(let $=0,W=Q.length;$<W;$++)J[$]=Q[$]}function $Q(J,Q){let $=yK[Q];if($===void 0)$=new Int32Array(Q),yK[Q]=$;for(let W=0;W!==Q;++W)$[W]=J.allocateTextureUnit();return $}function uN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1f(this.addr,Q),$[0]=Q}function cN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2f(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(VJ($,Q))return;J.uniform2fv(this.addr,Q),kJ($,Q)}}function nN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3f(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else if(Q.r!==void 0){if($[0]!==Q.r||$[1]!==Q.g||$[2]!==Q.b)J.uniform3f(this.addr,Q.r,Q.g,Q.b),$[0]=Q.r,$[1]=Q.g,$[2]=Q.b}else{if(VJ($,Q))return;J.uniform3fv(this.addr,Q),kJ($,Q)}}function sN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4f(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(VJ($,Q))return;J.uniform4fv(this.addr,Q),kJ($,Q)}}function iN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(VJ($,Q))return;J.uniformMatrix2fv(this.addr,!1,Q),kJ($,Q)}else{if(VJ($,W))return;hK.set(W),J.uniformMatrix2fv(this.addr,!1,hK),kJ($,W)}}function oN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(VJ($,Q))return;J.uniformMatrix3fv(this.addr,!1,Q),kJ($,Q)}else{if(VJ($,W))return;bK.set(W),J.uniformMatrix3fv(this.addr,!1,bK),kJ($,W)}}function aN(J,Q){let $=this.cache,W=Q.elements;if(W===void 0){if(VJ($,Q))return;J.uniformMatrix4fv(this.addr,!1,Q),kJ($,Q)}else{if(VJ($,W))return;fK.set(W),J.uniformMatrix4fv(this.addr,!1,fK),kJ($,W)}}function rN(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1i(this.addr,Q),$[0]=Q}function tN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2i(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(VJ($,Q))return;J.uniform2iv(this.addr,Q),kJ($,Q)}}function eN(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3i(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(VJ($,Q))return;J.uniform3iv(this.addr,Q),kJ($,Q)}}function J5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4i(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(VJ($,Q))return;J.uniform4iv(this.addr,Q),kJ($,Q)}}function Q5(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1ui(this.addr,Q),$[0]=Q}function $5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2ui(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(VJ($,Q))return;J.uniform2uiv(this.addr,Q),kJ($,Q)}}function W5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3ui(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(VJ($,Q))return;J.uniform3uiv(this.addr,Q),kJ($,Q)}}function Z5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4ui(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(VJ($,Q))return;J.uniform4uiv(this.addr,Q),kJ($,Q)}}function WQ(J){if(J.version===0)J.compareFunction=y$,J.needsUpdate=!0;return J}function K5(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;let K;if(this.type===J.SAMPLER_2D_SHADOW)K=WQ(QH);else K=JH;$.setTexture2D(Q||K,Z)}function H5(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;$.setTexture3D(Q||ZH,Z)}function Y5(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;let K;if(this.type===J.SAMPLER_CUBE_SHADOW)K=WQ($H);else K=KH;$.setTextureCube(Q||K,Z)}function X5(J,Q,$){let W=this.cache,Z=$.allocateTextureUnit();if(W[0]!==Z)J.uniform1i(this.addr,Z),W[0]=Z;$.setTexture2DArray(Q||WH,Z)}function U5(J){switch(J){case 5126:return uN;case 35664:return cN;case 35665:return nN;case 35666:return sN;case 35674:return iN;case 35675:return oN;case 35676:return aN;case 5124:case 35670:return rN;case 35667:case 35671:return tN;case 35668:case 35672:return eN;case 35669:case 35673:return J5;case 5125:return Q5;case 36294:return $5;case 36295:return W5;case 36296:return Z5;case 35678:case 36198:case 36298:case 36306:case 35682:return K5;case 35679:case 36299:case 36307:return H5;case 35680:case 36300:case 36308:case 36293:return Y5;case 36289:case 36303:case 36311:case 36292:return X5}}function N5(J,Q){J.uniform1fv(this.addr,Q)}function G5(J,Q){let $=a8(Q,this.size,2);J.uniform2fv(this.addr,$)}function E5(J,Q){let $=a8(Q,this.size,3);J.uniform3fv(this.addr,$)}function q5(J,Q){let $=a8(Q,this.size,4);J.uniform4fv(this.addr,$)}function F5(J,Q){let $=a8(Q,this.size,4);J.uniformMatrix2fv(this.addr,!1,$)}function D5(J,Q){let $=a8(Q,this.size,9);J.uniformMatrix3fv(this.addr,!1,$)}function O5(J,Q){let $=a8(Q,this.size,16);J.uniformMatrix4fv(this.addr,!1,$)}function R5(J,Q){J.uniform1iv(this.addr,Q)}function M5(J,Q){J.uniform2iv(this.addr,Q)}function L5(J,Q){J.uniform3iv(this.addr,Q)}function V5(J,Q){J.uniform4iv(this.addr,Q)}function k5(J,Q){J.uniform1uiv(this.addr,Q)}function B5(J,Q){J.uniform2uiv(this.addr,Q)}function z5(J,Q){J.uniform3uiv(this.addr,Q)}function I5(J,Q){J.uniform4uiv(this.addr,Q)}function A5(J,Q,$){let W=this.cache,Z=Q.length,K=$Q($,Z);if(!VJ(W,K))J.uniform1iv(this.addr,K),kJ(W,K);let H;if(this.type===J.SAMPLER_2D_SHADOW)H=WQ(QH);else H=JH;for(let Y=0;Y!==Z;++Y)$.setTexture2D(Q[Y]||H,K[Y])}function _5(J,Q,$){let W=this.cache,Z=Q.length,K=$Q($,Z);if(!VJ(W,K))J.uniform1iv(this.addr,K),kJ(W,K);for(let H=0;H!==Z;++H)$.setTexture3D(Q[H]||ZH,K[H])}function P5(J,Q,$){let W=this.cache,Z=Q.length,K=$Q($,Z);if(!VJ(W,K))J.uniform1iv(this.addr,K),kJ(W,K);let H;if(this.type===J.SAMPLER_CUBE_SHADOW)H=WQ($H);else H=KH;for(let Y=0;Y!==Z;++Y)$.setTextureCube(Q[Y]||H,K[Y])}function C5(J,Q,$){let W=this.cache,Z=Q.length,K=$Q($,Z);if(!VJ(W,K))J.uniform1iv(this.addr,K),kJ(W,K);for(let H=0;H!==Z;++H)$.setTexture2DArray(Q[H]||WH,K[H])}function T5(J){switch(J){case 5126:return N5;case 35664:return G5;case 35665:return E5;case 35666:return q5;case 35674:return F5;case 35675:return D5;case 35676:return O5;case 5124:case 35670:return R5;case 35667:case 35671:return M5;case 35668:case 35672:return L5;case 35669:case 35673:return V5;case 5125:return k5;case 36294:return B5;case 36295:return z5;case 36296:return I5;case 35678:case 36198:case 36298:case 36306:case 35682:return A5;case 35679:case 36299:case 36307:return _5;case 35680:case 36300:case 36308:case 36293:return P5;case 36289:case 36303:case 36311:case 36292:return C5}}class HH{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.setValue=U5(Q.type)}}class YH{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.size=Q.size,this.setValue=T5(Q.type)}}class XH{constructor(J){this.id=J,this.seq=[],this.map={}}setValue(J,Q,$){let W=this.seq;for(let Z=0,K=W.length;Z!==K;++Z){let H=W[Z];H.setValue(J,Q[H.id],$)}}}var qW=/(\w+)(\])?(\[|\.)?/g;function xK(J,Q){J.seq.push(Q),J.map[Q.id]=Q}function w5(J,Q,$){let W=J.name,Z=W.length;qW.lastIndex=0;while(!0){let K=qW.exec(W),H=qW.lastIndex,Y=K[1],X=K[2]==="]",U=K[3];if(X)Y=Y|0;if(U===void 0||U==="["&&H+2===Z){xK($,U===void 0?new HH(Y,J,Q):new YH(Y,J,Q));break}else{let G=$.map[Y];if(G===void 0)G=new XH(Y),xK($,G);$=G}}}class x7{constructor(J,Q){this.seq=[],this.map={};let $=J.getProgramParameter(Q,J.ACTIVE_UNIFORMS);for(let K=0;K<$;++K){let H=J.getActiveUniform(Q,K),Y=J.getUniformLocation(Q,H.name);w5(H,Y,this)}let W=[],Z=[];for(let K of this.seq)if(K.type===J.SAMPLER_2D_SHADOW||K.type===J.SAMPLER_CUBE_SHADOW||K.type===J.SAMPLER_2D_ARRAY_SHADOW)W.push(K);else Z.push(K);if(W.length>0)this.seq=W.concat(Z)}setValue(J,Q,$,W){let Z=this.map[Q];if(Z!==void 0)Z.setValue(J,$,W)}setOptional(J,Q,$){let W=Q[$];if(W!==void 0)this.setValue(J,$,W)}static upload(J,Q,$,W){for(let Z=0,K=Q.length;Z!==K;++Z){let H=Q[Z],Y=$[H.id];if(Y.needsUpdate!==!1)H.setValue(J,Y.value,W)}}static seqWithValue(J,Q){let $=[];for(let W=0,Z=J.length;W!==Z;++W){let K=J[W];if(K.id in Q)$.push(K)}return $}}function gK(J,Q,$){let W=J.createShader(Q);return J.shaderSource(W,$),J.compileShader(W),W}var S5=37297,j5=0;function v5(J,Q){let $=J.split(`
`),W=[],Z=Math.max(Q-6,0),K=Math.min(Q+6,$.length);for(let H=Z;H<K;H++){let Y=H+1;W.push(`${Y===Q?">":" "} ${Y}: ${$[H]}`)}return W.join(`
`)}var pK=new h0;function y5(J){i0._getMatrix(pK,i0.workingColorSpace,J);let Q=`mat3( ${pK.elements.map(($)=>$.toFixed(4))} )`;switch(i0.getTransfer(J)){case S$:return[Q,"LinearTransferOETF"];case HJ:return[Q,"sRGBTransferOETF"];default:return y0("WebGLProgram: Unsupported color space: ",J),[Q,"LinearTransferOETF"]}}function mK(J,Q,$){let W=J.getShaderParameter(Q,J.COMPILE_STATUS),K=(J.getShaderInfoLog(Q)||"").trim();if(W&&K==="")return"";let H=/ERROR: 0:(\d+)/.exec(K);if(H){let Y=parseInt(H[1]);return $.toUpperCase()+`

`+K+`

`+v5(J.getShaderSource(Q),Y)}else return K}function f5(J,Q){let $=y5(Q);return[`vec4 ${J}( vec4 value ) {`,`\treturn ${$[1]}( vec4( ${$[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var b5={[mQ]:"Linear",[lQ]:"Reinhard",[dQ]:"Cineon",[uQ]:"ACESFilmic",[nQ]:"AgX",[z7]:"Neutral",[cQ]:"Custom"};function h5(J,Q){let $=b5[Q];if($===void 0)return y0("WebGLProgram: Unsupported toneMapping:",Q),"vec3 "+J+"( vec3 color ) { return LinearToneMapping( color ); }";return"vec3 "+J+"( vec3 color ) { return "+$+"ToneMapping( color ); }"}var JQ=new f;function x5(){i0.getLuminanceCoefficients(JQ);let J=JQ.x.toFixed(4),Q=JQ.y.toFixed(4),$=JQ.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`\tconst vec3 weights = vec3( ${J}, ${Q}, ${$} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function g5(J){return[J.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",J.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(h7).join(`
`)}function p5(J){let Q=[];for(let $ in J){let W=J[$];if(W===!1)continue;Q.push("#define "+$+" "+W)}return Q.join(`
`)}function m5(J,Q){let $={},W=J.getProgramParameter(Q,J.ACTIVE_ATTRIBUTES);for(let Z=0;Z<W;Z++){let K=J.getActiveAttrib(Q,Z),H=K.name,Y=1;if(K.type===J.FLOAT_MAT2)Y=2;if(K.type===J.FLOAT_MAT3)Y=3;if(K.type===J.FLOAT_MAT4)Y=4;$[H]={type:K.type,location:J.getAttribLocation(Q,H),locationSize:Y}}return $}function h7(J){return J!==""}function lK(J,Q){let $=Q.numSpotLightShadows+Q.numSpotLightMaps-Q.numSpotLightShadowsWithMaps;return J.replace(/NUM_SUN_LIGHTS/g,Q.numSunLights).replace(/NUM_DIR_LIGHTS/g,Q.numDirLights).replace(/NUM_SPOT_LIGHTS/g,Q.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,Q.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,$).replace(/NUM_RECT_AREA_LIGHTS/g,Q.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,Q.numPointLights).replace(/NUM_HEMI_LIGHTS/g,Q.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,Q.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,Q.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,Q.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,Q.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,Q.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,Q.numLightProbeGrids)}function dK(J,Q){return J.replace(/NUM_CLIPPING_PLANES/g,Q.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,Q.numClippingPlanes-Q.numClipIntersection)}var l5=/^[ \t]*#include +<([\w\d./]+)>/gm;function DW(J){return J.replace(l5,d5)}function d5(J,Q){let $=m0[Q];if($===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+Q+">");return DW($)}var u5=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function uK(J){return J.replace(u5,c5)}function c5(J,Q,$,W){let Z="";for(let K=parseInt(Q);K<parseInt($);K++)Z+=W.replace(/\[\s*i\s*\]/g,"[ "+K+" ]").replace(/UNROLLED_LOOP_INDEX/g,K);return Z}function cK(J){let Q=`precision ${J.precision} float;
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
#define LOW_PRECISION`;return Q}var n5={[k7]:"SHADOWMAP_TYPE_PCF",[m8]:"SHADOWMAP_TYPE_VSM"};function s5(J){return n5[J.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var i5={[u8]:"ENVMAP_MODE_REFRACTION"};function o5(J){if(J.envMap===!1)return"ENVMAP_MODE_REFLECTION";return i5[J.envMapMode]||"ENVMAP_MODE_REFLECTION"}var a5={[uZ]:"ENVMAP_BLENDING_MULTIPLY",[cZ]:"ENVMAP_BLENDING_MIX",[nZ]:"ENVMAP_BLENDING_ADD"};function r5(J){if(J.envMap===!1)return"ENVMAP_BLENDING_NONE";return a5[J.combine]||"ENVMAP_BLENDING_NONE"}function t5(J,Q,$,W){let Z=J.getContext(),K=$.defines,H=$.vertexShader,Y=$.fragmentShader,X=s5($),U=$.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",E=o5($),G=r5($),N=g5($),q=p5(K),R=Z.createProgram(),B,D,F=$.glslVersion?"#version "+$.glslVersion+`
`:"";if($.isRawShaderMaterial){if(B=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q].filter(h7).join(`
`),B.length>0)B+=`
`;if(D=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q].filter(h7).join(`
`),D.length>0)D+=`
`}else B=[cK($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q,$.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",$.batching?"#define USE_BATCHING":"",$.batchingColor?"#define USE_BATCHING_COLOR":"",$.instancing?"#define USE_INSTANCING":"",$.instancingColor?"#define USE_INSTANCING_COLOR":"",$.instancingMorph?"#define USE_INSTANCING_MORPH":"",$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.map?"#define USE_MAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+E:"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.displacementMap?"#define USE_DISPLACEMENTMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.mapUv?"#define MAP_UV "+$.mapUv:"",$.alphaMapUv?"#define ALPHAMAP_UV "+$.alphaMapUv:"",$.lightMapUv?"#define LIGHTMAP_UV "+$.lightMapUv:"",$.aoMapUv?"#define AOMAP_UV "+$.aoMapUv:"",$.emissiveMapUv?"#define EMISSIVEMAP_UV "+$.emissiveMapUv:"",$.bumpMapUv?"#define BUMPMAP_UV "+$.bumpMapUv:"",$.normalMapUv?"#define NORMALMAP_UV "+$.normalMapUv:"",$.displacementMapUv?"#define DISPLACEMENTMAP_UV "+$.displacementMapUv:"",$.metalnessMapUv?"#define METALNESSMAP_UV "+$.metalnessMapUv:"",$.roughnessMapUv?"#define ROUGHNESSMAP_UV "+$.roughnessMapUv:"",$.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+$.anisotropyMapUv:"",$.clearcoatMapUv?"#define CLEARCOATMAP_UV "+$.clearcoatMapUv:"",$.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+$.clearcoatNormalMapUv:"",$.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+$.clearcoatRoughnessMapUv:"",$.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+$.diffuseRoughnessMapUv:"",$.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+$.iridescenceMapUv:"",$.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+$.iridescenceThicknessMapUv:"",$.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+$.sheenColorMapUv:"",$.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+$.sheenRoughnessMapUv:"",$.specularMapUv?"#define SPECULARMAP_UV "+$.specularMapUv:"",$.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+$.specularColorMapUv:"",$.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+$.specularIntensityMapUv:"",$.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+$.transmissionMapUv:"",$.thicknessMapUv?"#define THICKNESSMAP_UV "+$.thicknessMapUv:"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexNormals?"#define HAS_NORMAL":"",$.vertexColors?"#define USE_COLOR":"",$.vertexAlphas?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.flatShading?"#define FLAT_SHADED":"",$.skinning?"#define USE_SKINNING":"",$.morphTargets?"#define USE_MORPHTARGETS":"",$.morphNormals&&$.flatShading===!1?"#define USE_MORPHNORMALS":"",$.morphColors?"#define USE_MORPHCOLORS":"",$.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+$.morphTextureStride:"",$.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+$.morphTargetsCount:"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+X:"",$.sizeAttenuation?"#define USE_SIZEATTENUATION":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(h7).join(`
`),D=[cK($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,q,$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",$.map?"#define USE_MAP":"",$.matcap?"#define USE_MATCAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+U:"",$.envMap?"#define "+E:"",$.envMap?"#define "+G:"",$.envMapPMREM?"#define ENVMAP_MAX_LOD "+$.envMapMaxLod+".0":"",$.envMapPMREM?"#define ENVMAP_SIZE "+$.envMapSize+".0":"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoat?"#define USE_CLEARCOAT":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.dispersion?"#define USE_DISPERSION":"",$.retroreflection?"#define USE_RETROREFLECTION":"",$.iridescence?"#define USE_IRIDESCENCE":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaTest?"#define USE_ALPHATEST":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.sheen?"#define USE_SHEEN":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexColors||$.instancingColor?"#define USE_COLOR":"",$.vertexAlphas||$.batchingColor?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.gradientMap?"#define USE_GRADIENTMAP":"",$.flatShading?"#define FLAT_SHADED":"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+X:"",$.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",$.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",$.toneMapping!==F9?"#define TONE_MAPPING":"",$.toneMapping!==F9?m0.tonemapping_pars_fragment:"",$.toneMapping!==F9?h5("toneMapping",$.toneMapping):"",$.dithering?"#define DITHERING":"",$.opaque?"#define OPAQUE":"",m0.colorspace_pars_fragment,f5("linearToOutputTexel",$.outputColorSpace),x5(),$.useDepthPacking?"#define DEPTH_PACKING "+$.depthPacking:"",`
`].filter(h7).join(`
`);if(H=DW(H),H=lK(H,$),H=dK(H,$),Y=DW(Y),Y=lK(Y,$),Y=dK(Y,$),H=uK(H),Y=uK(Y),$.isRawShaderMaterial!==!0)F=`#version 300 es
`,B=[N,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+B,D=["#define varying in",$.glslVersion===f$?"":"layout(location = 0) out highp vec4 pc_fragColor;",$.glslVersion===f$?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+D;let I=F+B+H,z=F+D+Y,M=gK(Z,Z.VERTEX_SHADER,I),A=gK(Z,Z.FRAGMENT_SHADER,z);if(Z.attachShader(R,M),Z.attachShader(R,A),$.index0AttributeName!==void 0)Z.bindAttribLocation(R,0,$.index0AttributeName);else if($.hasPositionAttribute===!0)Z.bindAttribLocation(R,0,"position");Z.linkProgram(R);function P(p){if(J.debug.checkShaderErrors){let w=Z.getProgramInfoLog(R)||"",b=Z.getShaderInfoLog(M)||"",s=Z.getShaderInfoLog(A)||"",C=w.trim(),a=b.trim(),x=s.trim(),j=!0,c=!0;if(Z.getProgramParameter(R,Z.LINK_STATUS)===!1)if(j=!1,typeof J.debug.onShaderError==="function")J.debug.onShaderError(Z,R,M,A);else{let g=mK(Z,M,"vertex"),u=mK(Z,A,"fragment");f0("WebGLProgram: Shader Error "+Z.getError()+" - VALIDATE_STATUS "+Z.getProgramParameter(R,Z.VALIDATE_STATUS)+`

Material Name: `+p.name+`
Material Type: `+p.type+`

Program Info Log: `+C+`
`+g+`
`+u)}else if(C!=="")y0("WebGLProgram: Program Info Log:",C);else if(a===""||x==="")c=!1;if(c)p.diagnostics={runnable:j,programLog:C,vertexShader:{log:a,prefix:B},fragmentShader:{log:x,prefix:D}}}Z.deleteShader(M),Z.deleteShader(A),O=new x7(Z,R),k=m5(Z,R)}let O;this.getUniforms=function(){if(O===void 0)P(this);return O};let k;this.getAttributes=function(){if(k===void 0)P(this);return k};let T=$.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(T===!1)T=Z.getProgramParameter(R,S5);return T},this.destroy=function(){W.releaseStatesOfProgram(this),Z.deleteProgram(R),this.program=void 0},this.type=$.shaderType,this.name=$.shaderName,this.id=j5++,this.cacheKey=Q,this.usedTimes=1,this.program=R,this.vertexShader=M,this.fragmentShader=A,this}var e5=0;class UH{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(J,Q,$){let W=this._getShaderCacheForMaterial(J);if(W.has(Q)===!1)W.add(Q),Q.usedTimes++;if(W.has($)===!1)W.add($),$.usedTimes++;return this}remove(J){let Q=this.materialCache.get(J);for(let $ of Q)if($.usedTimes--,$.usedTimes===0)this.shaderCache.delete($.code);return this.materialCache.delete(J),this}getVertexShaderStage(J){return this._getShaderStage(J.vertexShader)}getFragmentShaderStage(J){return this._getShaderStage(J.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(J){let Q=this.materialCache,$=Q.get(J);if($===void 0)$=new Set,Q.set(J,$);return $}_getShaderStage(J){let Q=this.shaderCache,$=Q.get(J);if($===void 0)$=new NH(J),Q.set(J,$);return $}}class NH{constructor(J){this.id=e5++,this.code=J,this.usedTimes=0}}function JG(J){return J===N8||J===P6||J===C6}function QG(J,Q,$,W,Z,K){let H=new j6,Y=new UH,X=new Set,U=[],E=new Map,G=W.logarithmicDepthBuffer,N={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function q(O){if(X.add(O),O===0)return"uv";return`uv${O}`}function R(O,k,T,p,w,b){let s=p.fog,C=w.geometry,a=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?p.environment:null,x=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,j=Q.get(O.envMap||a,x),c=N[O.type],g=W.precision;if(O.precision!==null){if(g=W.getMaxPrecision(O.precision),g!==O.precision)y0("WebGLProgram.getParameters:",O.precision,"not supported, using",g,"instead.")}let u=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,e=u!==void 0?u.length:0,K0=0;if(C.morphAttributes.position!==void 0)K0=1;if(C.morphAttributes.normal!==void 0)K0=2;if(C.morphAttributes.color!==void 0)K0=3;let h,i,Q0,Z0;if(c){let V0=M9[c];h=V0.vertexShader,i=V0.fragmentShader}else{h=O.vertexShader,i=O.fragmentShader;let V0=Y.getVertexShaderStage(O),WJ=Y.getFragmentShaderStage(O);Y.update(O,V0,WJ),Q0=V0.id,Z0=WJ.id}let O0=J.getRenderTarget(),F0=J.state.buffers.depth.getReversed(),b0=w.isInstancedMesh===!0,C0=w.isBatchedMesh===!0,T0=!!O.map,l0=!!O.matcap,S0=!!j,r0=S0&&j.isPMREMTexture===!0,o0=!!O.aoMap,ZJ=!!O.lightMap,c0=!!O.bumpMap&&O.wireframe===!1,t0=!!O.normalMap,YJ=!!O.displacementMap,FJ=!!O.emissiveMap,LJ=!!O.metalnessMap,CJ=!!O.roughnessMap,y=O.anisotropy>0,gJ=O.clearcoat>0,$J=O.diffuseRoughness>0,BJ=O.dispersion>0,R0=O.retroreflectivity>0,XJ=O.iridescence>0,v0=O.sheen>0,x0=O.transmission>0,jJ=y&&!!O.anisotropyMap,_=gJ&&!!O.clearcoatMap,L=gJ&&!!O.clearcoatNormalMap,m=gJ&&!!O.clearcoatRoughnessMap,W0=$J&&!!O.diffuseRoughnessMap,$0=XJ&&!!O.iridescenceMap,X0=XJ&&!!O.iridescenceThicknessMap,E0=v0&&!!O.sheenColorMap,o=v0&&!!O.sheenRoughnessMap,J0=!!O.specularMap,U0=!!O.specularColorMap,S=!!O.specularIntensityMap,t=x0&&!!O.transmissionMap,r=x0&&!!O.thicknessMap,H0=!!O.gradientMap,Y0=!!O.alphaMap,D0=O.alphaTest>0,P0=!!O.alphaHash,_0=!!O.extensions,L0=F9;if(O.toneMapped){if(O0===null||O0.isXRRenderTarget===!0)L0=J.toneMapping}let w0=r0?j.isCompressedCubeTexture?j.image[0].mipmaps:j.mipmaps:null,p0={shaderID:c,shaderType:O.type,shaderName:O.name,vertexShader:h,fragmentShader:i,defines:O.defines,customVertexShaderID:Q0,customFragmentShaderID:Z0,isRawShaderMaterial:O.isRawShaderMaterial===!0,glslVersion:O.glslVersion,precision:g,batching:C0,batchingColor:C0&&w._colorsTexture!==null,instancing:b0,instancingColor:b0&&w.instanceColor!==null,instancingMorph:b0&&w.morphTexture!==null,outputColorSpace:O0===null?J.outputColorSpace:O0.isXRRenderTarget===!0?O0.texture.colorSpace:i0.workingColorSpace,alphaToCoverage:!!O.alphaToCoverage,map:T0,matcap:l0,envMap:S0,envMapMode:S0&&j.mapping,envMapPMREM:r0,envMapMaxLod:r0?w0.length-1:null,envMapSize:r0?w0[0].width:null,aoMap:o0,lightMap:ZJ,bumpMap:c0,normalMap:t0,displacementMap:YJ,emissiveMap:FJ,normalMapObjectSpace:t0&&O.normalMapType===$K,normalMapTangentSpace:t0&&O.normalMapType===T$,packedNormalMap:t0&&O.normalMapType===T$&&JG(O.normalMap.format),metalnessMap:LJ,roughnessMap:CJ,anisotropy:y,anisotropyMap:jJ,clearcoat:gJ,clearcoatMap:_,clearcoatNormalMap:L,clearcoatRoughnessMap:m,diffuseRoughness:$J,diffuseRoughnessMap:W0,dispersion:BJ,retroreflection:R0,iridescence:XJ,iridescenceMap:$0,iridescenceThicknessMap:X0,sheen:v0,sheenColorMap:E0,sheenRoughnessMap:o,specularMap:J0,specularColorMap:U0,specularIntensityMap:S,transmission:x0,transmissionMap:t,thicknessMap:r,gradientMap:H0,opaque:O.transparent===!1&&O.blending===B7&&O.alphaToCoverage===!1,alphaMap:Y0,alphaTest:D0,alphaHash:P0,combine:O.combine,mapUv:T0&&q(O.map.channel),aoMapUv:o0&&q(O.aoMap.channel),lightMapUv:ZJ&&q(O.lightMap.channel),bumpMapUv:c0&&q(O.bumpMap.channel),normalMapUv:t0&&q(O.normalMap.channel),displacementMapUv:YJ&&q(O.displacementMap.channel),emissiveMapUv:FJ&&q(O.emissiveMap.channel),metalnessMapUv:LJ&&q(O.metalnessMap.channel),roughnessMapUv:CJ&&q(O.roughnessMap.channel),anisotropyMapUv:jJ&&q(O.anisotropyMap.channel),clearcoatMapUv:_&&q(O.clearcoatMap.channel),clearcoatNormalMapUv:L&&q(O.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:m&&q(O.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:W0&&q(O.diffuseRoughnessMap.channel),iridescenceMapUv:$0&&q(O.iridescenceMap.channel),iridescenceThicknessMapUv:X0&&q(O.iridescenceThicknessMap.channel),sheenColorMapUv:E0&&q(O.sheenColorMap.channel),sheenRoughnessMapUv:o&&q(O.sheenRoughnessMap.channel),specularMapUv:J0&&q(O.specularMap.channel),specularColorMapUv:U0&&q(O.specularColorMap.channel),specularIntensityMapUv:S&&q(O.specularIntensityMap.channel),transmissionMapUv:t&&q(O.transmissionMap.channel),thicknessMapUv:r&&q(O.thicknessMap.channel),alphaMapUv:Y0&&q(O.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(t0||y),vertexNormals:!!C.attributes.normal,vertexColors:O.vertexColors,vertexAlphas:O.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:w.isPoints===!0&&!!C.attributes.uv&&(T0||Y0),fog:!!s,useFog:O.fog===!0,fogExp2:!!s&&s.isFogExp2,flatShading:O.wireframe===!1&&(O.flatShading===!0||C.attributes.normal===void 0&&t0===!1&&(O.isMeshLambertMaterial||O.isMeshPhongMaterial||O.isMeshStandardMaterial||O.isMeshPhysicalMaterial)),sizeAttenuation:O.sizeAttenuation===!0,logarithmicDepthBuffer:G,reversedDepthBuffer:F0,skinning:w.isSkinnedMesh===!0,hasPositionAttribute:C.attributes.position!==void 0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:e,morphTextureStride:K0,numSunLights:k.sun.length,numDirLights:k.directional.length,numPointLights:k.point.length,numSpotLights:k.spot.length,numSpotLightMaps:k.spotLightMap.length,numRectAreaLights:k.rectArea.length,numHemiLights:k.hemi.length,numSunLightShadows:k.sunShadowMap.length,numDirLightShadows:k.directionalShadowMap.length,numPointLightShadows:k.pointShadowMap.length,numSpotLightShadows:k.spotShadowMap.length,numSpotLightShadowsWithMaps:k.numSpotLightShadowsWithMaps,numLightProbes:k.numLightProbes,numLightProbeGrids:b.filter((V0)=>V0.texture!==null).length,numClippingPlanes:K.numPlanes,numClipIntersection:K.numIntersection,dithering:O.dithering,shadowMapEnabled:J.shadowMap.enabled&&T.length>0,shadowMapType:J.shadowMap.type,toneMapping:L0,decodeVideoTexture:T0&&O.map.isVideoTexture===!0&&i0.getTransfer(O.map.colorSpace)===HJ,decodeVideoTextureEmissive:FJ&&O.emissiveMap.isVideoTexture===!0&&i0.getTransfer(O.emissiveMap.colorSpace)===HJ,premultipliedAlpha:O.premultipliedAlpha,doubleSided:O.side===PJ,flipSided:O.side===hJ,useDepthPacking:O.depthPacking>=0,depthPacking:O.depthPacking||0,index0AttributeName:O.index0AttributeName,extensionClipCullDistance:_0&&O.extensions.clipCullDistance===!0&&$.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_0&&O.extensions.multiDraw===!0||C0)&&$.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:$.has("KHR_parallel_shader_compile"),customProgramCacheKey:O.customProgramCacheKey()};return p0.vertexUv1s=X.has(1),p0.vertexUv2s=X.has(2),p0.vertexUv3s=X.has(3),X.clear(),p0}function B(O){let k=[];if(O.shaderID)k.push(O.shaderID);else k.push(O.customVertexShaderID),k.push(O.customFragmentShaderID);if(O.defines!==void 0)for(let T in O.defines)k.push(T),k.push(O.defines[T]);if(O.isRawShaderMaterial===!1)D(k,O),F(k,O),k.push(J.outputColorSpace);return k.push(O.customProgramCacheKey),k.join()}function D(O,k){O.push(k.precision),O.push(k.outputColorSpace),O.push(k.envMapMode),O.push(k.envMapPMREM),O.push(k.envMapMaxLod),O.push(k.envMapSize),O.push(k.mapUv),O.push(k.alphaMapUv),O.push(k.lightMapUv),O.push(k.aoMapUv),O.push(k.bumpMapUv),O.push(k.normalMapUv),O.push(k.displacementMapUv),O.push(k.emissiveMapUv),O.push(k.metalnessMapUv),O.push(k.roughnessMapUv),O.push(k.anisotropyMapUv),O.push(k.clearcoatMapUv),O.push(k.clearcoatNormalMapUv),O.push(k.clearcoatRoughnessMapUv),O.push(k.diffuseRoughnessMapUv),O.push(k.iridescenceMapUv),O.push(k.iridescenceThicknessMapUv),O.push(k.sheenColorMapUv),O.push(k.sheenRoughnessMapUv),O.push(k.specularMapUv),O.push(k.specularColorMapUv),O.push(k.specularIntensityMapUv),O.push(k.transmissionMapUv),O.push(k.thicknessMapUv),O.push(k.combine),O.push(k.fogExp2),O.push(k.sizeAttenuation),O.push(k.morphTargetsCount),O.push(k.numSunLights),O.push(k.numDirLights),O.push(k.numPointLights),O.push(k.numSpotLights),O.push(k.numSpotLightMaps),O.push(k.numHemiLights),O.push(k.numRectAreaLights),O.push(k.numSunLightShadows),O.push(k.numDirLightShadows),O.push(k.numPointLightShadows),O.push(k.numSpotLightShadows),O.push(k.numSpotLightShadowsWithMaps),O.push(k.numLightProbes),O.push(k.numLightProbeGrids),O.push(k.shadowMapType),O.push(k.toneMapping),O.push(k.numClippingPlanes),O.push(k.numClipIntersection),O.push(k.depthPacking)}function F(O,k){if(H.disableAll(),k.instancing)H.enable(0);if(k.instancingColor)H.enable(1);if(k.instancingMorph)H.enable(2);if(k.matcap)H.enable(3);if(k.envMap)H.enable(4);if(k.normalMapObjectSpace)H.enable(5);if(k.normalMapTangentSpace)H.enable(6);if(k.clearcoat)H.enable(7);if(k.iridescence)H.enable(8);if(k.alphaTest)H.enable(9);if(k.vertexColors)H.enable(10);if(k.vertexAlphas)H.enable(11);if(k.vertexUv1s)H.enable(12);if(k.vertexUv2s)H.enable(13);if(k.vertexUv3s)H.enable(14);if(k.vertexTangents)H.enable(15);if(k.anisotropy)H.enable(16);if(k.alphaHash)H.enable(17);if(k.batching)H.enable(18);if(k.dispersion)H.enable(19);if(k.retroreflection)H.enable(24);if(k.diffuseRoughness)H.enable(25);if(k.batchingColor)H.enable(20);if(k.gradientMap)H.enable(21);if(k.packedNormalMap)H.enable(22);if(k.vertexNormals)H.enable(23);if(O.push(H.mask),H.disableAll(),k.fog)H.enable(0);if(k.useFog)H.enable(1);if(k.flatShading)H.enable(2);if(k.logarithmicDepthBuffer)H.enable(3);if(k.reversedDepthBuffer)H.enable(4);if(k.skinning)H.enable(5);if(k.morphTargets)H.enable(6);if(k.morphNormals)H.enable(7);if(k.morphColors)H.enable(8);if(k.premultipliedAlpha)H.enable(9);if(k.shadowMapEnabled)H.enable(10);if(k.doubleSided)H.enable(11);if(k.flipSided)H.enable(12);if(k.useDepthPacking)H.enable(13);if(k.dithering)H.enable(14);if(k.transmission)H.enable(15);if(k.sheen)H.enable(16);if(k.opaque)H.enable(17);if(k.pointsUvs)H.enable(18);if(k.decodeVideoTexture)H.enable(19);if(k.decodeVideoTextureEmissive)H.enable(20);if(k.alphaToCoverage)H.enable(21);if(k.numLightProbeGrids>0)H.enable(22);if(k.hasPositionAttribute)H.enable(23);O.push(H.mask)}function I(O){let k=N[O.type],T;if(k){let p=M9[k];T=BK.clone(p.uniforms)}else T=O.uniforms;return T}function z(O,k){let T=E.get(k);if(T!==void 0)++T.usedTimes;else T=new t5(J,k,O,Z),U.push(T),E.set(k,T);return T}function M(O){if(--O.usedTimes===0){let k=U.indexOf(O);U[k]=U[U.length-1],U.pop(),E.delete(O.cacheKey),O.destroy()}}function A(O){Y.remove(O)}function P(){Y.dispose()}return{getParameters:R,getProgramCacheKey:B,getUniforms:I,acquireProgram:z,releaseProgram:M,releaseShaderCache:A,programs:U,dispose:P}}function $G(){let J=new WeakMap;function Q(H){return J.has(H)}function $(H){let Y=J.get(H);if(Y===void 0)Y={},J.set(H,Y);return Y}function W(H){J.delete(H)}function Z(H,Y,X){J.get(H)[Y]=X}function K(){J=new WeakMap}return{has:Q,get:$,remove:W,update:Z,dispose:K}}function WG(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.material.id!==Q.material.id)return J.material.id-Q.material.id;else if(J.materialVariant!==Q.materialVariant)return J.materialVariant-Q.materialVariant;else if(J.z!==Q.z)return J.z-Q.z;else return J.id-Q.id}function nK(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.z!==Q.z)return Q.z-J.z;else return J.id-Q.id}function sK(){let J=[],Q=0,$=[],W=[],Z=[];function K(){Q=0,$.length=0,W.length=0,Z.length=0}function H(N){let q=0;if(N.isInstancedMesh)q+=2;if(N.isSkinnedMesh)q+=1;return q}function Y(N,q,R,B,D,F){let I=J[Q];if(I===void 0)I={id:N.id,object:N,geometry:q,material:R,materialVariant:H(N),groupOrder:B,renderOrder:N.renderOrder,z:D,group:F},J[Q]=I;else I.id=N.id,I.object=N,I.geometry=q,I.material=R,I.materialVariant=H(N),I.groupOrder=B,I.renderOrder=N.renderOrder,I.z=D,I.group=F;return Q++,I}function X(N,q,R,B,D,F,I){if(I.reversedDepth===!0)D=-D;let z=Y(N,q,R,B,D,F);if(R.transmission>0)W.push(z);else if(R.transparent===!0)Z.push(z);else $.push(z)}function U(N,q,R,B,D,F){let I=Y(N,q,R,B,D,F);if(R.transmission>0)W.unshift(I);else if(R.transparent===!0)Z.unshift(I);else $.unshift(I)}function E(N,q){if($.length>1)$.sort(N||WG);if(W.length>1)W.sort(q||nK);if(Z.length>1)Z.sort(q||nK)}function G(){for(let N=Q,q=J.length;N<q;N++){let R=J[N];if(R.id===null)break;R.id=null,R.object=null,R.geometry=null,R.material=null,R.group=null}}return{opaque:$,transmissive:W,transparent:Z,init:K,push:X,unshift:U,finish:G,sort:E}}function ZG(){let J=new WeakMap;function Q(W,Z){let K=J.get(W),H;if(K===void 0)H=new sK,J.set(W,[H]);else if(Z>=K.length)H=new sK,K.push(H);else H=K[Z];return H}function $(){J=new WeakMap}return{get:Q,dispose:$}}function KG(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={direction:new f,color:new j0};break;case"SpotLight":$={position:new f,direction:new f,color:new j0,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":$={position:new f,color:new j0,distance:0,decay:0};break;case"HemisphereLight":$={direction:new f,skyColor:new j0,groundColor:new j0};break;case"RectAreaLight":$={color:new j0,position:new f,halfWidth:new f,halfHeight:new f};break}return J[Q.id]=$,$}}}function HG(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G0};break;case"SpotLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G0};break;case"PointLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G0,shadowCameraNear:1,shadowCameraFar:1000};break}return J[Q.id]=$,$}}}var YG=0;function XG(J,Q){return(Q.castShadow?2:0)-(J.castShadow?2:0)+(Q.map?1:0)-(J.map?1:0)}function UG(J){let Q=new KG,$=HG(),W={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let U=0;U<9;U++)W.probe.push(new f);let Z=new f,K=new JJ,H=new JJ;function Y(U){let E=0,G=0,N=0;for(let b=0;b<9;b++)W.probe[b].set(0,0,0);let q=0,R=0,B=0,D=0,F=0,I=0,z=0,M=0,A=0,P=0,O=0,k=0,T=0,p=0;U.sort(XG);for(let b=0,s=U.length;b<s;b++){let C=U[b],a=C.color,x=C.intensity,j=C.distance,c=null;if(C.shadow&&C.shadow.map)if(C.shadow.map.texture.format===N8)c=C.shadow.map.texture;else c=C.shadow.map.depthTexture||C.shadow.map.texture;if(C.isAmbientLight)E+=a.r*x,G+=a.g*x,N+=a.b*x;else if(C.isLightProbe){for(let g=0;g<9;g++)W.probe[g].addScaledVector(C.sh.coefficients[g],x);p++}else if(C.isSunLight){let g=Q.get(C);if(g.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let u=C.shadow,e=$.get(C);e.shadowIntensity=u.intensity,e.shadowBias=u.bias,e.shadowNormalBias=u.normalBias,e.shadowRadius=u.radius,e.shadowMapSize.copy(u.mapSize).multiply(u.getFrameExtents()),W.sunShadow[R]=e,W.sunShadowMap[R]=c;let K0=u.getViewportCount();for(let h=0;h<K0;h++)W.sunShadowMatrix[B+h]=u.getMatrix(h),W.sunShadowCascade[B+h]=u._cascadeData[h];B+=K0,R++}W.sun[q]=g,q++}else if(C.isDirectionalLight){let g=Q.get(C);if(g.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let u=C.shadow,e=$.get(C);e.shadowIntensity=u.intensity,e.shadowBias=u.bias,e.shadowNormalBias=u.normalBias,e.shadowRadius=u.radius,e.shadowMapSize=u.mapSize,W.directionalShadow[D]=e,W.directionalShadowMap[D]=c,W.directionalShadowMatrix[D]=C.shadow.matrix,A++}W.directional[D]=g,D++}else if(C.isSpotLight){let g=Q.get(C);g.position.setFromMatrixPosition(C.matrixWorld),g.color.copy(a).multiplyScalar(x),g.distance=j,g.coneCos=Math.cos(C.angle),g.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),g.decay=C.decay,W.spot[I]=g;let u=C.shadow;if(C.map){if(W.spotLightMap[k]=C.map,k++,u.updateMatrices(C),C.castShadow)T++}if(W.spotLightMatrix[I]=u.matrix,C.castShadow){let e=$.get(C);e.shadowIntensity=u.intensity,e.shadowBias=u.bias,e.shadowNormalBias=u.normalBias,e.shadowRadius=u.radius,e.shadowMapSize=u.mapSize,W.spotShadow[I]=e,W.spotShadowMap[I]=c,O++}I++}else if(C.isRectAreaLight){let g=Q.get(C);g.color.copy(a).multiplyScalar(x),g.halfWidth.set(C.width*0.5,0,0),g.halfHeight.set(0,C.height*0.5,0),W.rectArea[z]=g,z++}else if(C.isPointLight){let g=Q.get(C);if(g.color.copy(C.color).multiplyScalar(C.intensity),g.distance=C.distance,g.decay=C.decay,C.castShadow){let u=C.shadow,e=$.get(C);e.shadowIntensity=u.intensity,e.shadowBias=u.bias,e.shadowNormalBias=u.normalBias,e.shadowRadius=u.radius,e.shadowMapSize=u.mapSize,e.shadowCameraNear=u.camera.near,e.shadowCameraFar=u.camera.far,W.pointShadow[F]=e,W.pointShadowMap[F]=c,W.pointShadowMatrix[F]=C.shadow.matrix,P++}W.point[F]=g,F++}else if(C.isHemisphereLight){let g=Q.get(C);g.skyColor.copy(C.color).multiplyScalar(x),g.groundColor.copy(C.groundColor).multiplyScalar(x),W.hemi[M]=g,M++}}if(z>0)if(J.has("OES_texture_float_linear")===!0)W.rectAreaLTC1=M0.LTC_FLOAT_1,W.rectAreaLTC2=M0.LTC_FLOAT_2;else W.rectAreaLTC1=M0.LTC_HALF_1,W.rectAreaLTC2=M0.LTC_HALF_2;W.ambient[0]=E,W.ambient[1]=G,W.ambient[2]=N;let w=W.hash;if(w.sunLength!==q||w.directionalLength!==D||w.pointLength!==F||w.spotLength!==I||w.rectAreaLength!==z||w.hemiLength!==M||w.numSunShadows!==R||w.numDirectionalShadows!==A||w.numPointShadows!==P||w.numSpotShadows!==O||w.numSpotMaps!==k||w.numLightProbes!==p)W.sun.length=q,W.directional.length=D,W.spot.length=I,W.rectArea.length=z,W.point.length=F,W.hemi.length=M,W.sunShadow.length=R,W.sunShadowMap.length=R,W.sunShadowMatrix.length=B,W.sunShadowCascade.length=B,W.directionalShadow.length=A,W.directionalShadowMap.length=A,W.directionalShadowMatrix.length=A,W.pointShadow.length=P,W.pointShadowMap.length=P,W.pointShadowMatrix.length=P,W.spotShadow.length=O,W.spotShadowMap.length=O,W.spotLightMatrix.length=O+k-T,W.spotLightMap.length=k,W.numSpotLightShadowsWithMaps=T,W.numLightProbes=p,w.sunLength=q,w.directionalLength=D,w.pointLength=F,w.spotLength=I,w.rectAreaLength=z,w.hemiLength=M,w.numSunShadows=R,w.numDirectionalShadows=A,w.numPointShadows=P,w.numSpotShadows=O,w.numSpotMaps=k,w.numLightProbes=p,W.version=YG++}function X(U,E){let G=0,N=0,q=0,R=0,B=0,D=0,F=E.matrixWorldInverse;for(let I=0,z=U.length;I<z;I++){let M=U[I];if(M.isSunLight){let A=W.sun[G];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(F),G++}else if(M.isDirectionalLight){let A=W.directional[N];A.direction.setFromMatrixPosition(M.matrixWorld),Z.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(Z),A.direction.transformDirection(F),N++}else if(M.isSpotLight){let A=W.spot[R];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(F),A.direction.setFromMatrixPosition(M.matrixWorld),Z.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(Z),A.direction.transformDirection(F),R++}else if(M.isRectAreaLight){let A=W.rectArea[B];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(F),H.identity(),K.copy(M.matrixWorld),K.premultiply(F),H.extractRotation(K),A.halfWidth.set(M.width*0.5,0,0),A.halfHeight.set(0,M.height*0.5,0),A.halfWidth.applyMatrix4(H),A.halfHeight.applyMatrix4(H),B++}else if(M.isPointLight){let A=W.point[q];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(F),q++}else if(M.isHemisphereLight){let A=W.hemi[D];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(F),D++}}}return{setup:Y,setupView:X,state:W}}function iK(J){let Q=new UG(J),$=[],W=[],Z=[];function K(G){E.camera=G,$.length=0,W.length=0,Z.length=0}function H(G){if(G.isLightProbeGrid)Z.push(G);else $.push(G)}function Y(G){W.push(G)}function X(){Q.setup($),Z.sort((G,N)=>G.priority-N.priority||G.id-N.id)}function U(G){Q.setupView($,G)}let E={lightsArray:$,shadowsArray:W,lightProbeGridArray:Z,camera:null,lights:Q,transmissionRenderTarget:{},textureUnits:0};return{init:K,state:E,setupLights:X,setupLightsView:U,pushLight:H,pushShadow:Y}}function NG(J){let Q=new WeakMap;function $(Z,K=0){let H=Q.get(Z),Y;if(H===void 0)Y=new iK(J),Q.set(Z,[Y]);else if(K>=H.length)Y=new iK(J),H.push(Y);else Y=H[K];return Y}function W(){Q=new WeakMap}return{get:$,dispose:W}}var GG=`void main() {
\tgl_Position = vec4( position, 1.0 );
}`,EG=`uniform sampler2D shadow_pass;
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
}`,qG=[new f(1,0,0),new f(-1,0,0),new f(0,1,0),new f(0,-1,0),new f(0,0,1),new f(0,0,-1)],FG=[new f(0,-1,0),new f(0,-1,0),new f(0,0,1),new f(0,0,-1),new f(0,-1,0),new f(0,-1,0)],oK=new JJ,b7=new f,FW=new f;function DG(J,Q,$){let W=new H8,Z=new G0,K=new G0,H=new qJ,Y=new r$,X=new t$,U={},E=$.maxTextureSize,G={[l8]:hJ,[hJ]:l8,[PJ]:PJ},N=new b9({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G0},radius:{value:4}},vertexShader:GG,fragmentShader:EG}),q=N.clone();q.defines.HORIZONTAL_PASS=1;let R=new MJ;R.setAttribute("position",new H9(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let B=new NJ(R,N),D=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=k7;let F=this.type;this.render=function(P,O,k){if(D.enabled===!1)return;if(D.autoUpdate===!1&&D.needsUpdate===!1)return;if(P.length===0)return;if(this.type===M6)y0("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=k7;let T=J.getRenderTarget(),p=J.getActiveCubeFace(),w=J.getActiveMipmapLevel(),b=J.state;if(b.setBlending(X8),b.buffers.depth.getReversed()===!0)b.buffers.color.setClear(0,0,0,0);else b.buffers.color.setClear(1,1,1,1);b.buffers.depth.setTest(!0),b.setScissorTest(!1);let s=F!==this.type;if(s)O.traverse(function(C){if(C.material)if(Array.isArray(C.material))C.material.forEach((a)=>a.needsUpdate=!0);else C.material.needsUpdate=!0});for(let C=0,a=P.length;C<a;C++){let x=P[C],j=x.shadow;if(j===void 0){y0("WebGLShadowMap:",x,"has no shadow.");continue}if(j.autoUpdate===!1&&j.needsUpdate===!1)continue;Z.copy(j.mapSize);let c=j.getFrameExtents();if(Z.multiply(c),K.copy(j.mapSize),Z.x>E||Z.y>E){if(Z.x>E)K.x=Math.floor(E/c.x),Z.x=K.x*c.x,j.mapSize.x=K.x;if(Z.y>E)K.y=Math.floor(E/c.y),Z.y=K.y*c.y,j.mapSize.y=K.y}let g=J.state.buffers.depth.getReversed();if(j.camera._reversedDepth=g,j.map===null||s===!0){if(j.map!==null){if(j.map.depthTexture!==null)j.map.depthTexture.dispose(),j.map.depthTexture=null;j.map.dispose()}if(this.type===m8){if(x.isPointLight){y0("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}j.map=new tJ(Z.x,Z.y,{format:N8,type:D9,minFilter:rJ,magFilter:rJ,generateMipmaps:!1}),j.map.texture.name=x.name+".shadowMap",j.map.depthTexture=new o9(Z.x,Z.y,C9),j.map.depthTexture.name=x.name+".shadowMapDepth",j.map.depthTexture.format=c8,j.map.depthTexture.compareFunction=null,j.map.depthTexture.minFilter=d9,j.map.depthTexture.magFilter=d9}else{if(x.isPointLight)j.map=new QQ(Z.x),j.map.depthTexture=new p6(Z.x,c9);else j.map=new tJ(Z.x,Z.y),j.map.depthTexture=new o9(Z.x,Z.y,c9);if(j.map.depthTexture.name=x.name+".shadowMap",j.map.depthTexture.format=c8,this.type===k7)j.map.depthTexture.compareFunction=g?v$:j$,j.map.depthTexture.minFilter=rJ,j.map.depthTexture.magFilter=rJ;else j.map.depthTexture.compareFunction=null,j.map.depthTexture.minFilter=d9,j.map.depthTexture.magFilter=d9}j.camera.updateProjectionMatrix()}if(j.map.isWebGLCubeRenderTarget!==!0&&(j.map.width!==Z.x||j.map.height!==Z.y))j.map.setSize(Z.x,Z.y);let u=j.map.isWebGLCubeRenderTarget?6:j.getViewportCount();if(x.isPointLight!==!0)j.updateMatrices(x,k);let e=(j.camera.layers.mask&4294967294)!==0?j.camera.layers:k.layers;for(let K0=0;K0<u;K0++){let h=j.getCamera(K0);if(x.isPointLight){let{camera:i,matrix:Q0}=j,Z0=x.distance||i.far;if(Z0!==i.far)i.far=Z0,i.updateProjectionMatrix();b7.setFromMatrixPosition(x.matrixWorld),i.position.copy(b7),FW.copy(i.position),FW.add(qG[K0]),i.up.copy(FG[K0]),i.lookAt(FW),i.updateMatrixWorld(),Q0.makeTranslation(-b7.x,-b7.y,-b7.z),oK.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),j._frustum.setFromProjectionMatrix(oK,i.coordinateSystem,i.reversedDepth)}if(j.map.isWebGLCubeRenderTarget)J.setRenderTarget(j.map,K0),J.clear();else{if(K0===0)J.setRenderTarget(j.map),J.clear();let i=j.getViewport(K0);H.set(K.x*i.x,K.y*i.y,K.x*i.z,K.y*i.w),b.viewport(H)}W=j.getFrustum(K0),M(O,k,h,x,e,this.type)}if(j.isPointLightShadow!==!0&&this.type===m8)I(j,k);j.needsUpdate=!1}F=this.type,D.needsUpdate=!1,J.setRenderTarget(T,p,w)};function I(P,O){let k=Q.update(B);if(N.defines.VSM_SAMPLES!==P.blurSamples)N.defines.VSM_SAMPLES=P.blurSamples,q.defines.VSM_SAMPLES=P.blurSamples,N.needsUpdate=!0,q.needsUpdate=!0;if(P.mapPass===null)P.mapPass=new tJ(Z.x,Z.y,{format:N8,type:D9});else if(P.mapPass.width!==P.map.width||P.mapPass.height!==P.map.height)P.mapPass.setSize(P.map.width,P.map.height);N.uniforms.shadow_pass.value=P.map.depthTexture,N.uniforms.resolution.value.set(P.map.width,P.map.height),N.uniforms.radius.value=P.radius,J.setRenderTarget(P.mapPass),J.clear(),J.renderBufferDirect(O,null,k,N,B,null),q.uniforms.shadow_pass.value=P.mapPass.texture,q.uniforms.resolution.value.set(P.map.width,P.map.height),q.uniforms.radius.value=P.radius,J.setRenderTarget(P.map),J.clear(),J.renderBufferDirect(O,null,k,q,B,null)}function z(P,O,k,T){let p=null,w=k.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(w!==void 0)p=w;else if(p=k.isPointLight===!0?X:Y,J.localClippingEnabled&&O.clipShadows===!0&&Array.isArray(O.clippingPlanes)&&O.clippingPlanes.length!==0||O.displacementMap&&O.displacementScale!==0||O.alphaMap&&O.alphaTest>0||O.map&&O.alphaTest>0||O.alphaToCoverage===!0){let b=p.uuid,s=O.uuid,C=U[b];if(C===void 0)C={},U[b]=C;let a=C[s];if(a===void 0)a=p.clone(),C[s]=a,O.addEventListener("dispose",A);p=a}if(p.visible=O.visible,p.wireframe=O.wireframe,T===m8)p.side=O.shadowSide!==null?O.shadowSide:O.side;else p.side=O.shadowSide!==null?O.shadowSide:G[O.side];if(p.alphaMap=O.alphaMap,p.alphaTest=O.alphaToCoverage===!0?0.5:O.alphaTest,p.map=O.map,p.clipShadows=O.clipShadows,p.clippingPlanes=O.clippingPlanes,p.clipIntersection=O.clipIntersection,p.displacementMap=O.displacementMap,p.displacementScale=O.displacementScale,p.displacementBias=O.displacementBias,p.wireframeLinewidth=O.wireframeLinewidth,p.linewidth=O.linewidth,k.isPointLight===!0&&p.isMeshDistanceMaterial===!0){let b=J.properties.get(p);b.light=k}return p}function M(P,O,k,T,p,w){if(P.visible===!1)return;if(P.layers.test(p)&&(P.isMesh||P.isLine||P.isPoints)){if((P.castShadow||P.receiveShadow&&w===m8)&&(!P.frustumCulled||P.intersectsFrustum(W))){P.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,P.matrixWorld);let C=Q.update(P),a=P.material;if(Array.isArray(a)){let x=C.groups;for(let j=0,c=x.length;j<c;j++){let g=x[j],u=a[g.materialIndex];if(u&&u.visible){let e=z(P,u,T,w);P.onBeforeShadow(J,P,O,k,C,e,g),J.renderBufferDirect(k,null,C,e,P,g),P.onAfterShadow(J,P,O,k,C,e,g)}}}else if(a.visible){let x=z(P,a,T,w);P.onBeforeShadow(J,P,O,k,C,x,null),J.renderBufferDirect(k,null,C,x,P,null),P.onAfterShadow(J,P,O,k,C,x,null)}}}let s=P.children;for(let C=0,a=s.length;C<a;C++)M(s[C],O,k,T,p,w)}function A(P){P.target.removeEventListener("dispose",A);for(let k in U){let T=U[k],p=P.target.uuid;if(p in T)T[p].dispose(),delete T[p]}}}function OG(J,Q){function $(){let S=!1,t=new qJ,r=null,H0=new qJ(0,0,0,0);return{setMask:function(Y0){if(r!==Y0&&!S)J.colorMask(Y0,Y0,Y0,Y0),r=Y0},setLocked:function(Y0){S=Y0},setClear:function(Y0,D0,P0,_0,L0){if(L0===!0)Y0*=_0,D0*=_0,P0*=_0;if(t.set(Y0,D0,P0,_0),H0.equals(t)===!1)J.clearColor(Y0,D0,P0,_0),H0.copy(t)},reset:function(){S=!1,r=null,H0.set(-1,0,0,0)}}}function W(){let S=!1,t=!1,r=null,H0=null,Y0=null;return{setReversed:function(D0){if(t!==D0){let P0=Q.get("EXT_clip_control");if(D0)P0.clipControlEXT(P0.LOWER_LEFT_EXT,P0.ZERO_TO_ONE_EXT);else P0.clipControlEXT(P0.LOWER_LEFT_EXT,P0.NEGATIVE_ONE_TO_ONE_EXT);t=D0;let _0=Y0;Y0=null,this.setClear(_0)}},getReversed:function(){return t},setTest:function(D0){if(D0)F0(J.DEPTH_TEST);else b0(J.DEPTH_TEST)},setMask:function(D0){if(r!==D0&&!S)J.depthMask(D0),r=D0},setFunc:function(D0){if(t)D0=GK[D0];if(H0!==D0){switch(D0){case hZ:J.depthFunc(J.NEVER);break;case xZ:J.depthFunc(J.ALWAYS);break;case gZ:J.depthFunc(J.LESS);break;case pQ:J.depthFunc(J.LEQUAL);break;case pZ:J.depthFunc(J.EQUAL);break;case mZ:J.depthFunc(J.GEQUAL);break;case lZ:J.depthFunc(J.GREATER);break;case dZ:J.depthFunc(J.NOTEQUAL);break;default:J.depthFunc(J.LEQUAL)}H0=D0}},setLocked:function(D0){S=D0},setClear:function(D0){if(Y0!==D0){if(Y0=D0,t)D0=1-D0;J.clearDepth(D0)}},reset:function(){S=!1,r=null,H0=null,Y0=null,t=!1}}}function Z(){let S=!1,t=null,r=null,H0=null,Y0=null,D0=null,P0=null,_0=null,L0=null;return{setTest:function(w0){if(!S)if(w0)F0(J.STENCIL_TEST);else b0(J.STENCIL_TEST)},setMask:function(w0){if(t!==w0&&!S)J.stencilMask(w0),t=w0},setFunc:function(w0,p0,V0){if(r!==w0||H0!==p0||Y0!==V0)J.stencilFunc(w0,p0,V0),r=w0,H0=p0,Y0=V0},setOp:function(w0,p0,V0){if(D0!==w0||P0!==p0||_0!==V0)J.stencilOp(w0,p0,V0),D0=w0,P0=p0,_0=V0},setLocked:function(w0){S=w0},setClear:function(w0){if(L0!==w0)J.clearStencil(w0),L0=w0},reset:function(){S=!1,t=null,r=null,H0=null,Y0=null,D0=null,P0=null,_0=null,L0=null}}}let K=new $,H=new W,Y=new Z,X={},U=new WeakMap,E={},G={},N={},q=new WeakMap,R=[],B=null,D=!1,F=null,I=null,z=null,M=null,A=null,P=null,O=null,k=new j0(0,0,0),T=0,p=!1,w=null,b=null,s=null,C=null,a=null,x=J.getParameter(J.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,c=0,g=J.getParameter(J.VERSION);if(g.indexOf("WebGL")!==-1)c=parseFloat(/^WebGL (\d)/.exec(g)[1]),j=c>=1;else if(g.indexOf("OpenGL ES")!==-1)c=parseFloat(/^OpenGL ES (\d)/.exec(g)[1]),j=c>=2;let u=null,e={},K0=J.getParameter(J.SCISSOR_BOX),h=J.getParameter(J.VIEWPORT),i=new qJ().fromArray(K0),Q0=new qJ().fromArray(h);function Z0(S,t,r,H0){let Y0=new Uint8Array(4),D0=J.createTexture();J.bindTexture(S,D0),J.texParameteri(S,J.TEXTURE_MIN_FILTER,J.NEAREST),J.texParameteri(S,J.TEXTURE_MAG_FILTER,J.NEAREST);for(let P0=0;P0<r;P0++)if(S===J.TEXTURE_3D||S===J.TEXTURE_2D_ARRAY)J.texImage3D(t,0,J.RGBA,1,1,H0,0,J.RGBA,J.UNSIGNED_BYTE,Y0);else J.texImage2D(t+P0,0,J.RGBA,1,1,0,J.RGBA,J.UNSIGNED_BYTE,Y0);return D0}let O0={};O0[J.TEXTURE_2D]=Z0(J.TEXTURE_2D,J.TEXTURE_2D,1),O0[J.TEXTURE_CUBE_MAP]=Z0(J.TEXTURE_CUBE_MAP,J.TEXTURE_CUBE_MAP_POSITIVE_X,6),O0[J.TEXTURE_2D_ARRAY]=Z0(J.TEXTURE_2D_ARRAY,J.TEXTURE_2D_ARRAY,1,1),O0[J.TEXTURE_3D]=Z0(J.TEXTURE_3D,J.TEXTURE_3D,1,1),K.setClear(0,0,0,1),H.setClear(1),Y.setClear(0),F0(J.DEPTH_TEST),H.setFunc(pQ),c0(!1),t0(bQ),F0(J.CULL_FACE),o0(X8);function F0(S){if(E[S]!==!0)J.enable(S),E[S]=!0}function b0(S){if(E[S]!==!1)J.disable(S),E[S]=!1}function C0(S,t){if(N[S]!==t){if(J.bindFramebuffer(S,t),N[S]=t,S===J.DRAW_FRAMEBUFFER)N[J.FRAMEBUFFER]=t;if(S===J.FRAMEBUFFER)N[J.DRAW_FRAMEBUFFER]=t;return!0}return!1}function T0(S,t){let r=R,H0=!1;if(S){if(r=q.get(t),r===void 0)r=[],q.set(t,r);let Y0=S.textures;if(r.length!==Y0.length||r[0]!==J.COLOR_ATTACHMENT0){for(let D0=0,P0=Y0.length;D0<P0;D0++)r[D0]=J.COLOR_ATTACHMENT0+D0;r.length=Y0.length,H0=!0}}else if(r[0]!==J.BACK)r[0]=J.BACK,H0=!0;if(H0)J.drawBuffers(r)}function l0(S){if(B!==S)return J.useProgram(S),B=S,!0;return!1}let S0={[d8]:J.FUNC_ADD,[MZ]:J.FUNC_SUBTRACT,[LZ]:J.FUNC_REVERSE_SUBTRACT};S0[VZ]=J.MIN,S0[kZ]=J.MAX;let r0={[BZ]:J.ZERO,[zZ]:J.ONE,[IZ]:J.SRC_COLOR,[_Z]:J.SRC_ALPHA,[jZ]:J.SRC_ALPHA_SATURATE,[wZ]:J.DST_COLOR,[CZ]:J.DST_ALPHA,[AZ]:J.ONE_MINUS_SRC_COLOR,[PZ]:J.ONE_MINUS_SRC_ALPHA,[SZ]:J.ONE_MINUS_DST_COLOR,[TZ]:J.ONE_MINUS_DST_ALPHA,[vZ]:J.CONSTANT_COLOR,[yZ]:J.ONE_MINUS_CONSTANT_COLOR,[fZ]:J.CONSTANT_ALPHA,[bZ]:J.ONE_MINUS_CONSTANT_ALPHA};function o0(S,t,r,H0,Y0,D0,P0,_0,L0,w0){if(S===X8){if(D===!0)b0(J.BLEND),D=!1;return}if(D===!1)F0(J.BLEND),D=!0;if(S!==RZ){if(S!==F||w0!==p){if(I!==d8||A!==d8)J.blendEquation(J.FUNC_ADD),I=d8,A=d8;if(w0)switch(S){case B7:J.blendFuncSeparate(J.ONE,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case hQ:J.blendFunc(J.ONE,J.ONE);break;case xQ:J.blendFuncSeparate(J.ZERO,J.ONE_MINUS_SRC_COLOR,J.ZERO,J.ONE);break;case gQ:J.blendFuncSeparate(J.DST_COLOR,J.ONE_MINUS_SRC_ALPHA,J.ZERO,J.ONE);break;default:f0("WebGLState: Invalid blending: ",S);break}else switch(S){case B7:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case hQ:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE,J.ONE,J.ONE);break;case xQ:f0("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gQ:f0("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:f0("WebGLState: Invalid blending: ",S);break}z=null,M=null,P=null,O=null,k.set(0,0,0),T=0,F=S,p=w0}return}if(Y0=Y0||t,D0=D0||r,P0=P0||H0,t!==I||Y0!==A)J.blendEquationSeparate(S0[t],S0[Y0]),I=t,A=Y0;if(r!==z||H0!==M||D0!==P||P0!==O)J.blendFuncSeparate(r0[r],r0[H0],r0[D0],r0[P0]),z=r,M=H0,P=D0,O=P0;if(_0.equals(k)===!1||L0!==T)J.blendColor(_0.r,_0.g,_0.b,L0),k.copy(_0),T=L0;F=S,p=!1}function ZJ(S,t){S.side===PJ?b0(J.CULL_FACE):F0(J.CULL_FACE);let r=S.side===hJ;if(t)r=!r;c0(r),S.blending===B7&&S.transparent===!1?o0(X8):o0(S.blending,S.blendEquation,S.blendSrc,S.blendDst,S.blendEquationAlpha,S.blendSrcAlpha,S.blendDstAlpha,S.blendColor,S.blendAlpha,S.premultipliedAlpha),H.setFunc(S.depthFunc),H.setTest(S.depthTest),H.setMask(S.depthWrite),K.setMask(S.colorWrite);let H0=S.stencilWrite;if(Y.setTest(H0),H0)Y.setMask(S.stencilWriteMask),Y.setFunc(S.stencilFunc,S.stencilRef,S.stencilFuncMask),Y.setOp(S.stencilFail,S.stencilZFail,S.stencilZPass);FJ(S.polygonOffset,S.polygonOffsetFactor,S.polygonOffsetUnits),S.alphaToCoverage===!0?F0(J.SAMPLE_ALPHA_TO_COVERAGE):b0(J.SAMPLE_ALPHA_TO_COVERAGE)}function c0(S){if(w!==S){if(S)J.frontFace(J.CW);else J.frontFace(J.CCW);w=S}}function t0(S){if(S!==DZ){if(F0(J.CULL_FACE),S!==b)if(S===bQ)J.cullFace(J.BACK);else if(S===OZ)J.cullFace(J.FRONT);else J.cullFace(J.FRONT_AND_BACK)}else b0(J.CULL_FACE);b=S}function YJ(S){if(S!==s){if(j)J.lineWidth(S);s=S}}function FJ(S,t,r){if(S){if(F0(J.POLYGON_OFFSET_FILL),C!==t||a!==r){if(C=t,a=r,H.getReversed())t=-t,r=-r;J.polygonOffset(t,r)}}else b0(J.POLYGON_OFFSET_FILL)}function LJ(S){if(S)F0(J.SCISSOR_TEST);else b0(J.SCISSOR_TEST)}function CJ(S){if(S===void 0)S=J.TEXTURE0+x-1;if(u!==S)J.activeTexture(S),u=S}function y(S,t,r){if(r===void 0)if(u===null)r=J.TEXTURE0+x-1;else r=u;let H0=e[r];if(H0===void 0)H0={type:void 0,texture:void 0},e[r]=H0;if(H0.type!==S||H0.texture!==t){if(u!==r)J.activeTexture(r),u=r;J.bindTexture(S,t||O0[S]),H0.type=S,H0.texture=t}}function gJ(){let S=e[u];if(S!==void 0&&S.type!==void 0)J.bindTexture(S.type,null),S.type=void 0,S.texture=void 0}function $J(){try{J.compressedTexImage2D(...arguments)}catch(S){f0("WebGLState:",S)}}function BJ(){try{J.compressedTexImage3D(...arguments)}catch(S){f0("WebGLState:",S)}}function R0(){try{J.texSubImage2D(...arguments)}catch(S){f0("WebGLState:",S)}}function XJ(){try{J.texSubImage3D(...arguments)}catch(S){f0("WebGLState:",S)}}function v0(){try{J.compressedTexSubImage2D(...arguments)}catch(S){f0("WebGLState:",S)}}function x0(){try{J.compressedTexSubImage3D(...arguments)}catch(S){f0("WebGLState:",S)}}function jJ(){try{J.texStorage2D(...arguments)}catch(S){f0("WebGLState:",S)}}function _(){try{J.texStorage3D(...arguments)}catch(S){f0("WebGLState:",S)}}function L(){try{J.texImage2D(...arguments)}catch(S){f0("WebGLState:",S)}}function m(){try{J.texImage3D(...arguments)}catch(S){f0("WebGLState:",S)}}function W0(S){if(G[S]!==void 0)return G[S];else return J.getParameter(S)}function $0(S,t){if(G[S]!==t)J.pixelStorei(S,t),G[S]=t}function X0(S){if(i.equals(S)===!1)J.scissor(S.x,S.y,S.z,S.w),i.copy(S)}function E0(S){if(Q0.equals(S)===!1)J.viewport(S.x,S.y,S.z,S.w),Q0.copy(S)}function o(S,t){let r=U.get(t);if(r===void 0)r=new WeakMap,U.set(t,r);let H0=r.get(S);if(H0===void 0)H0=J.getUniformBlockIndex(t,S.name),J.uniformBlockBinding(t,H0,H0),r.set(S,H0)}function J0(S,t,r){let Y0=U.get(t).get(S);if(X[Y0]!==r)J.bindBufferBase(J.UNIFORM_BUFFER,Y0,r),X[Y0]=r}function U0(){J.disable(J.BLEND),J.disable(J.CULL_FACE),J.disable(J.DEPTH_TEST),J.disable(J.POLYGON_OFFSET_FILL),J.disable(J.SCISSOR_TEST),J.disable(J.STENCIL_TEST),J.disable(J.SAMPLE_ALPHA_TO_COVERAGE),J.blendEquation(J.FUNC_ADD),J.blendFunc(J.ONE,J.ZERO),J.blendFuncSeparate(J.ONE,J.ZERO,J.ONE,J.ZERO),J.blendColor(0,0,0,0),J.colorMask(!0,!0,!0,!0),J.clearColor(0,0,0,0),J.depthMask(!0),J.depthFunc(J.LESS),H.setReversed(!1),J.clearDepth(1),J.stencilMask(4294967295),J.stencilFunc(J.ALWAYS,0,4294967295),J.stencilOp(J.KEEP,J.KEEP,J.KEEP),J.clearStencil(0),J.cullFace(J.BACK),J.frontFace(J.CCW),J.polygonOffset(0,0),J.activeTexture(J.TEXTURE0),J.bindFramebuffer(J.FRAMEBUFFER,null),J.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),J.bindFramebuffer(J.READ_FRAMEBUFFER,null),J.useProgram(null),J.lineWidth(1),J.scissor(0,0,J.canvas.width,J.canvas.height),J.viewport(0,0,J.canvas.width,J.canvas.height),J.pixelStorei(J.PACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,!1),J.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),J.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,J.BROWSER_DEFAULT_WEBGL),J.pixelStorei(J.PACK_ROW_LENGTH,0),J.pixelStorei(J.PACK_SKIP_PIXELS,0),J.pixelStorei(J.PACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_ROW_LENGTH,0),J.pixelStorei(J.UNPACK_IMAGE_HEIGHT,0),J.pixelStorei(J.UNPACK_SKIP_PIXELS,0),J.pixelStorei(J.UNPACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_SKIP_IMAGES,0),E={},G={},u=null,e={},N={},X={},q=new WeakMap,R=[],B=null,D=!1,F=null,I=null,z=null,M=null,A=null,P=null,O=null,k=new j0(0,0,0),T=0,p=!1,w=null,b=null,s=null,C=null,a=null,i.set(0,0,J.canvas.width,J.canvas.height),Q0.set(0,0,J.canvas.width,J.canvas.height),K.reset(),H.reset(),Y.reset()}return{buffers:{color:K,depth:H,stencil:Y},enable:F0,disable:b0,bindFramebuffer:C0,drawBuffers:T0,useProgram:l0,setBlending:o0,setMaterial:ZJ,setFlipSided:c0,setCullFace:t0,setLineWidth:YJ,setPolygonOffset:FJ,setScissorTest:LJ,activeTexture:CJ,bindTexture:y,unbindTexture:gJ,compressedTexImage2D:$J,compressedTexImage3D:BJ,texImage2D:L,texImage3D:m,pixelStorei:$0,getParameter:W0,updateUBOMapping:o,uniformBlockBinding:J0,texStorage2D:jJ,texStorage3D:_,texSubImage2D:R0,texSubImage3D:XJ,compressedTexSubImage2D:v0,compressedTexSubImage3D:x0,scissor:X0,viewport:E0,reset:U0}}function RG(J,Q,$,W,Z,K,H){let Y=Q.has("WEBGL_multisampled_render_to_texture")?Q.get("WEBGL_multisampled_render_to_texture"):null,X=typeof navigator==="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),U=new G0,E=new WeakMap,G=new Set,N,q=new WeakMap,R=new Set,B=new FinalizationRegistry((_)=>R.delete(_)),D=!1;try{D=typeof OffscreenCanvas!=="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(_){}function F(_,L){return D?new OffscreenCanvas(_,L):D7("canvas")}function I(_,L,m){let W0=1,$0=jJ(_);if($0.width>m||$0.height>m)W0=m/Math.max($0.width,$0.height);if(W0<1)if(typeof HTMLImageElement!=="undefined"&&_ instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&_ instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&_ instanceof ImageBitmap||typeof VideoFrame!=="undefined"&&_ instanceof VideoFrame){let X0=Math.floor(W0*$0.width),E0=Math.floor(W0*$0.height);if(N===void 0)N=F(X0,E0);let o=L?F(X0,E0):N;return o.width=X0,o.height=E0,o.getContext("2d").drawImage(_,0,0,X0,E0),y0("WebGLRenderer: Texture has been resized from ("+$0.width+"x"+$0.height+") to ("+X0+"x"+E0+")."),o}else{if("data"in _)y0("WebGLRenderer: Image in DataTexture is too big ("+$0.width+"x"+$0.height+").");return _}return _}function z(_){return _.generateMipmaps}function M(_){J.generateMipmap(_)}function A(_){if(_.isWebGLCubeRenderTarget)return J.TEXTURE_CUBE_MAP;if(_.isWebGL3DRenderTarget)return J.TEXTURE_3D;if(_.isWebGLArrayRenderTarget||_.isCompressedArrayTexture)return J.TEXTURE_2D_ARRAY;return J.TEXTURE_2D}function P(_,L,m,W0,$0,X0=!1){if(_!==null){if(J[_]!==void 0)return J[_];y0("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+_+"'")}let E0;if(W0){if(E0=Q.get("EXT_texture_norm16"),!E0)y0("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let o=L;if(L===J.RED){if(m===J.FLOAT)o=J.R32F;if(m===J.HALF_FLOAT)o=J.R16F;if(m===J.UNSIGNED_BYTE)o=J.R8;if(m===J.UNSIGNED_SHORT&&E0)o=E0.R16_EXT;if(m===J.SHORT&&E0)o=E0.R16_SNORM_EXT}if(L===J.RED_INTEGER){if(m===J.UNSIGNED_BYTE)o=J.R8UI;if(m===J.UNSIGNED_SHORT)o=J.R16UI;if(m===J.UNSIGNED_INT)o=J.R32UI;if(m===J.BYTE)o=J.R8I;if(m===J.SHORT)o=J.R16I;if(m===J.INT)o=J.R32I}if(L===J.RG){if(m===J.FLOAT)o=J.RG32F;if(m===J.HALF_FLOAT)o=J.RG16F;if(m===J.UNSIGNED_BYTE)o=J.RG8;if(m===J.UNSIGNED_SHORT&&E0)o=E0.RG16_EXT;if(m===J.SHORT&&E0)o=E0.RG16_SNORM_EXT}if(L===J.RG_INTEGER){if(m===J.UNSIGNED_BYTE)o=J.RG8UI;if(m===J.UNSIGNED_SHORT)o=J.RG16UI;if(m===J.UNSIGNED_INT)o=J.RG32UI;if(m===J.BYTE)o=J.RG8I;if(m===J.SHORT)o=J.RG16I;if(m===J.INT)o=J.RG32I}if(L===J.RGB_INTEGER){if(m===J.UNSIGNED_BYTE)o=J.RGB8UI;if(m===J.UNSIGNED_SHORT)o=J.RGB16UI;if(m===J.UNSIGNED_INT)o=J.RGB32UI;if(m===J.BYTE)o=J.RGB8I;if(m===J.SHORT)o=J.RGB16I;if(m===J.INT)o=J.RGB32I}if(L===J.RGBA_INTEGER){if(m===J.UNSIGNED_BYTE)o=J.RGBA8UI;if(m===J.UNSIGNED_SHORT)o=J.RGBA16UI;if(m===J.UNSIGNED_INT)o=J.RGBA32UI;if(m===J.BYTE)o=J.RGBA8I;if(m===J.SHORT)o=J.RGBA16I;if(m===J.INT)o=J.RGBA32I}if(L===J.RGB){if(m===J.UNSIGNED_SHORT&&E0)o=E0.RGB16_EXT;if(m===J.SHORT&&E0)o=E0.RGB16_SNORM_EXT;if(m===J.UNSIGNED_INT_5_9_9_9_REV)o=J.RGB9_E5;if(m===J.UNSIGNED_INT_10F_11F_11F_REV)o=J.R11F_G11F_B10F}if(L===J.RGBA){let J0=X0?S$:i0.getTransfer($0);if(m===J.FLOAT)o=J.RGBA32F;if(m===J.HALF_FLOAT)o=J.RGBA16F;if(m===J.UNSIGNED_BYTE)o=J0===HJ?J.SRGB8_ALPHA8:J.RGBA8;if(m===J.UNSIGNED_SHORT&&E0)o=E0.RGBA16_EXT;if(m===J.SHORT&&E0)o=E0.RGBA16_SNORM_EXT;if(m===J.UNSIGNED_SHORT_4_4_4_4)o=J.RGBA4;if(m===J.UNSIGNED_SHORT_5_5_5_1)o=J.RGB5_A1}if(o===J.R16F||o===J.R32F||o===J.RG16F||o===J.RG32F||o===J.RGBA16F||o===J.RGBA32F)Q.get("EXT_color_buffer_float");return o}function O(_,L){let m;if(_){if(L===null||L===c9||L===U8)m=J.DEPTH24_STENCIL8;else if(L===C9)m=J.DEPTH32F_STENCIL8;else if(L===P7)m=J.DEPTH24_STENCIL8,y0("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(L===null||L===c9||L===U8)m=J.DEPTH_COMPONENT24;else if(L===C9)m=J.DEPTH_COMPONENT32F;else if(L===P7)m=J.DEPTH_COMPONENT16;return m}function k(_,L){if(z(_)===!0||_.isFramebufferTexture&&_.minFilter!==d9&&_.minFilter!==rJ)return Math.log2(Math.max(L.width,L.height))+1;else if(_.mipmaps.length>0)return _.mipmaps.length;else if(_.isCompressedTexture&&Array.isArray(_.image))return L.mipmaps.length;else return 1}function T(_){let L=new WeakRef(_);W.get(_).__ref=L,R.add(L),B.register(_,L,L)}function p(_){let L=W.get(_).__ref;if(L===void 0)return;R.delete(L),B.unregister(L)}function w(_){s(_.target)}function b(_){C(_.target)}function s(_){if(_.removeEventListener("dispose",w),p(_),x(_),_.isVideoTexture)E.delete(_);if(_.isHTMLTexture)G.delete(_)}function C(_){_.removeEventListener("dispose",b),p(_),c(_)}function a(){for(let _ of R){let L=_.deref();if(L===void 0)continue;if(L.isRenderTarget===!0)C(L);else s(L)}R.clear(),G.clear()}function x(_){let L=W.get(_);if(L.__webglInit===void 0)return;let m=_.source,W0=q.get(m);if(W0){let $0=W0[L.__cacheKey];if($0.usedTimes--,$0.usedTimes===0)j(_);if(Object.keys(W0).length===0)q.delete(m)}W.remove(_)}function j(_){let L=W.get(_);J.deleteTexture(L.__webglTexture);let m=_.source,W0=q.get(m);delete W0[L.__cacheKey],H.memory.textures--}function c(_){let L=W.get(_);if(L.__depthDisposeCallback)L.__depthDisposeCallback();let m=_.depthTexture;if(m&&m.renderTarget===_)s(m);if(_.isWebGLCubeRenderTarget)for(let $0=0;$0<6;$0++){if(Array.isArray(L.__webglFramebuffer[$0]))for(let X0=0;X0<L.__webglFramebuffer[$0].length;X0++)J.deleteFramebuffer(L.__webglFramebuffer[$0][X0]);else J.deleteFramebuffer(L.__webglFramebuffer[$0]);if(L.__webglDepthbuffer)J.deleteRenderbuffer(L.__webglDepthbuffer[$0])}else{if(Array.isArray(L.__webglFramebuffer))for(let $0=0;$0<L.__webglFramebuffer.length;$0++)J.deleteFramebuffer(L.__webglFramebuffer[$0]);else J.deleteFramebuffer(L.__webglFramebuffer);if(L.__webglDepthbuffer)J.deleteRenderbuffer(L.__webglDepthbuffer);if(L.__webglMultisampledFramebuffer)J.deleteFramebuffer(L.__webglMultisampledFramebuffer);if(L.__webglColorRenderbuffer){for(let $0=0;$0<L.__webglColorRenderbuffer.length;$0++)if(L.__webglColorRenderbuffer[$0])J.deleteRenderbuffer(L.__webglColorRenderbuffer[$0])}if(L.__webglDepthRenderbuffer)J.deleteRenderbuffer(L.__webglDepthRenderbuffer)}let W0=_.textures;for(let $0=0,X0=W0.length;$0<X0;$0++){let E0=W.get(W0[$0]);if(E0.__webglTexture)J.deleteTexture(E0.__webglTexture),H.memory.textures--;W.remove(W0[$0])}W.remove(_)}let g=0;function u(){g=0}function e(){return g}function K0(_){g=_}function h(){let _=g;if(_>=Z.maxTextures)y0("WebGLTextures: Trying to use "+(_+1)+" texture units while this GPU supports only "+Z.maxTextures);return g+=1,_}function i(_){let L=[];return L.push(_.wrapS),L.push(_.wrapT),L.push(_.wrapR||0),L.push(_.magFilter),L.push(_.minFilter),L.push(_.anisotropy),L.push(_.internalFormat),L.push(_.format),L.push(_.type),L.push(_.generateMipmaps),L.push(_.mipmapsAutoUpdate),L.push(_.premultiplyAlpha),L.push(_.flipY),L.push(_.unpackAlignment),L.push(_.colorSpace),L.join()}function Q0(_,L){let m=W.get(_);if(_.isVideoTexture)v0(_);if(_.isRenderTargetTexture===!1&&_.isExternalTexture!==!0&&_.version>0&&m.__version!==_.version){let W0=_.image;if(W0===null)y0("WebGLRenderer: Texture marked for update but no image data found.");else if(W0.complete===!1)y0("WebGLRenderer: Texture marked for update but image is incomplete");else{ZJ(m,_,L);return}}else if(_.isExternalTexture)m.__webglTexture=_.sourceTexture?_.sourceTexture:null;$.bindTexture(J.TEXTURE_2D,m.__webglTexture,J.TEXTURE0+L)}function Z0(_,L){let m=W.get(_);if(_.isRenderTargetTexture===!1&&_.version>0&&m.__version!==_.version){ZJ(m,_,L);return}else if(_.isExternalTexture)m.__webglTexture=_.sourceTexture?_.sourceTexture:null;$.bindTexture(J.TEXTURE_2D_ARRAY,m.__webglTexture,J.TEXTURE0+L)}function O0(_,L){let m=W.get(_);if(_.isRenderTargetTexture===!1&&_.version>0&&m.__version!==_.version){ZJ(m,_,L);return}$.bindTexture(J.TEXTURE_3D,m.__webglTexture,J.TEXTURE0+L)}function F0(_,L){let m=W.get(_);if(_.version>0&&m.__version!==_.version){c0(m,_,L);return}$.bindTexture(J.TEXTURE_CUBE_MAP,m.__webglTexture,J.TEXTURE0+L)}let b0={[A7]:J.REPEAT,[k6]:J.CLAMP_TO_EDGE,[sZ]:J.MIRRORED_REPEAT},C0={[d9]:J.NEAREST,[iZ]:J.NEAREST_MIPMAP_NEAREST,[_7]:J.NEAREST_MIPMAP_LINEAR,[rJ]:J.LINEAR,[B6]:J.LINEAR_MIPMAP_NEAREST,[u9]:J.LINEAR_MIPMAP_LINEAR},T0={[WK]:J.NEVER,[y$]:J.ALWAYS,[ZK]:J.LESS,[j$]:J.LEQUAL,[KK]:J.EQUAL,[v$]:J.GEQUAL,[HK]:J.GREATER,[YK]:J.NOTEQUAL};function l0(_,L){if(L.type===C9&&Q.has("OES_texture_float_linear")===!1&&(L.magFilter===rJ||L.magFilter===B6||L.magFilter===_7||L.magFilter===u9||L.minFilter===rJ||L.minFilter===B6||L.minFilter===_7||L.minFilter===u9))y0("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");if(J.texParameteri(_,J.TEXTURE_WRAP_S,b0[L.wrapS]),J.texParameteri(_,J.TEXTURE_WRAP_T,b0[L.wrapT]),_===J.TEXTURE_3D||_===J.TEXTURE_2D_ARRAY)J.texParameteri(_,J.TEXTURE_WRAP_R,b0[L.wrapR]);if(J.texParameteri(_,J.TEXTURE_MAG_FILTER,C0[L.magFilter]),J.texParameteri(_,J.TEXTURE_MIN_FILTER,C0[L.minFilter]),L.compareFunction)J.texParameteri(_,J.TEXTURE_COMPARE_MODE,J.COMPARE_REF_TO_TEXTURE),J.texParameteri(_,J.TEXTURE_COMPARE_FUNC,T0[L.compareFunction]);if(Q.has("EXT_texture_filter_anisotropic")===!0){if(L.magFilter===d9)return;if(L.minFilter!==_7&&L.minFilter!==u9)return;if(L.type===C9&&Q.has("OES_texture_float_linear")===!1)return;if(L.anisotropy>1||W.get(L).__currentAnisotropy){let m=Q.get("EXT_texture_filter_anisotropic");J.texParameterf(_,m.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(L.anisotropy,Z.getMaxAnisotropy())),W.get(L).__currentAnisotropy=L.anisotropy}}}function S0(_,L){let m=!1;if(_.__webglInit===void 0)_.__webglInit=!0,L.addEventListener("dispose",w),T(L);let W0=L.source,$0=q.get(W0);if($0===void 0)$0={},q.set(W0,$0);let X0=i(L);if(X0!==_.__cacheKey){if($0[X0]===void 0)$0[X0]={texture:J.createTexture(),usedTimes:0},H.memory.textures++,m=!0;$0[X0].usedTimes++;let E0=$0[_.__cacheKey];if(E0!==void 0){if($0[_.__cacheKey].usedTimes--,E0.usedTimes===0)j(L)}_.__cacheKey=X0,_.__webglTexture=$0[X0].texture}return m}function r0(_,L,m){return Math.floor(Math.floor(_/m)/L)}function o0(_,L,m,W0){let X0=_.updateRanges;if(X0.length===0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,L.width,L.height,m,W0,L.data);else{X0.sort((S,t)=>S.start-t.start);let E0=0;for(let S=1;S<X0.length;S++){let t=X0[E0],r=X0[S],H0=t.start+t.count,Y0=r0(r.start,L.width,4),D0=r0(t.start,L.width,4);if(r.start<=H0+1&&Y0===D0&&r0(r.start+r.count-1,L.width,4)===Y0)t.count=Math.max(t.count,r.start+r.count-t.start);else++E0,X0[E0]=r}X0.length=E0+1;let o=$.getParameter(J.UNPACK_ROW_LENGTH),J0=$.getParameter(J.UNPACK_SKIP_PIXELS),U0=$.getParameter(J.UNPACK_SKIP_ROWS);$.pixelStorei(J.UNPACK_ROW_LENGTH,L.width);for(let S=0,t=X0.length;S<t;S++){let r=X0[S],H0=Math.floor(r.start/4),Y0=Math.ceil(r.count/4),D0=H0%L.width,P0=Math.floor(H0/L.width),_0=Y0,L0=1;$.pixelStorei(J.UNPACK_SKIP_PIXELS,D0),$.pixelStorei(J.UNPACK_SKIP_ROWS,P0),$.texSubImage2D(J.TEXTURE_2D,0,D0,P0,_0,1,m,W0,L.data)}_.clearUpdateRanges(),$.pixelStorei(J.UNPACK_ROW_LENGTH,o),$.pixelStorei(J.UNPACK_SKIP_PIXELS,J0),$.pixelStorei(J.UNPACK_SKIP_ROWS,U0)}}function ZJ(_,L,m){let W0=J.TEXTURE_2D;if(L.isDataArrayTexture||L.isCompressedArrayTexture)W0=J.TEXTURE_2D_ARRAY;if(L.isData3DTexture)W0=J.TEXTURE_3D;let $0=S0(_,L),X0=L.source;$.bindTexture(W0,_.__webglTexture,J.TEXTURE0+m);let E0=W.get(X0);if(X0.version!==E0.__version||$0===!0){if($.activeTexture(J.TEXTURE0+m),(typeof ImageBitmap!=="undefined"&&L.image instanceof ImageBitmap)===!1){let L0=i0.getPrimaries(i0.workingColorSpace),w0=L.colorSpace===G8?null:i0.getPrimaries(L.colorSpace),p0=L.colorSpace===G8||L0===w0?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,L.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,p0)}$.pixelStorei(J.UNPACK_ALIGNMENT,L.unpackAlignment);let J0=I(L.image,!1,Z.maxTextureSize);J0=x0(L,J0);let U0=K.convert(L.format,L.colorSpace),S=K.convert(L.type),t=P(L.internalFormat,U0,S,L.normalized,L.colorSpace,L.isVideoTexture);l0(W0,L);let r,H0=L.mipmaps,Y0=L.isVideoTexture!==!0,D0=E0.__version===void 0||$0===!0,P0=X0.dataReady,_0=k(L,J0);if(L.isDepthTexture){if(t=O(L.format===n9,L.type),D0)if(Y0)$.texStorage2D(J.TEXTURE_2D,1,t,J0.width,J0.height);else $.texImage2D(J.TEXTURE_2D,0,t,J0.width,J0.height,0,U0,S,null)}else if(L.isDataTexture)if(H0.length>0){if(Y0&&D0)$.texStorage2D(J.TEXTURE_2D,_0,t,H0[0].width,H0[0].height);for(let L0=0,w0=H0.length;L0<w0;L0++)if(r=H0[L0],Y0){if(P0)$.texSubImage2D(J.TEXTURE_2D,L0,0,0,r.width,r.height,U0,S,r.data)}else $.texImage2D(J.TEXTURE_2D,L0,t,r.width,r.height,0,U0,S,r.data);L.generateMipmaps=!1}else if(Y0){if(D0)$.texStorage2D(J.TEXTURE_2D,_0,t,J0.width,J0.height);if(P0)o0(L,J0,U0,S)}else $.texImage2D(J.TEXTURE_2D,0,t,J0.width,J0.height,0,U0,S,J0.data);else if(L.isCompressedTexture)if(L.isCompressedArrayTexture){if(Y0&&D0)$.texStorage3D(J.TEXTURE_2D_ARRAY,_0,t,H0[0].width,H0[0].height,J0.depth);for(let L0=0,w0=H0.length;L0<w0;L0++)if(r=H0[L0],L.format!==T9)if(U0!==null)if(Y0){if(P0)if(L.layerUpdates.size>0){let p0=EW(r.width,r.height,L.format,L.type);for(let V0 of L.layerUpdates){let WJ=r.data.subarray(V0*p0/r.data.BYTES_PER_ELEMENT,(V0+1)*p0/r.data.BYTES_PER_ELEMENT);$.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,L0,0,0,V0,r.width,r.height,1,U0,WJ)}}else $.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,L0,0,0,0,r.width,r.height,J0.depth,U0,r.data)}else $.compressedTexImage3D(J.TEXTURE_2D_ARRAY,L0,t,r.width,r.height,J0.depth,0,r.data,0,0);else y0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(Y0){if(P0)$.texSubImage3D(J.TEXTURE_2D_ARRAY,L0,0,0,0,r.width,r.height,J0.depth,U0,S,r.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,L0,t,r.width,r.height,J0.depth,0,U0,S,r.data);if(L.layerUpdates.size>0)L.clearLayerUpdates()}else{if(Y0&&D0)$.texStorage2D(J.TEXTURE_2D,_0,t,H0[0].width,H0[0].height);for(let L0=0,w0=H0.length;L0<w0;L0++)if(r=H0[L0],L.format!==T9)if(U0!==null)if(Y0){if(P0)$.compressedTexSubImage2D(J.TEXTURE_2D,L0,0,0,r.width,r.height,U0,r.data)}else $.compressedTexImage2D(J.TEXTURE_2D,L0,t,r.width,r.height,0,r.data);else y0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(Y0){if(P0)$.texSubImage2D(J.TEXTURE_2D,L0,0,0,r.width,r.height,U0,S,r.data)}else $.texImage2D(J.TEXTURE_2D,L0,t,r.width,r.height,0,U0,S,r.data)}else if(L.isDataArrayTexture)if(Y0){if(D0)$.texStorage3D(J.TEXTURE_2D_ARRAY,_0,t,J0.width,J0.height,J0.depth);if(P0)if(L.layerUpdates.size>0){let L0=EW(J0.width,J0.height,L.format,L.type);for(let w0 of L.layerUpdates){let p0=J0.data.subarray(w0*L0/J0.data.BYTES_PER_ELEMENT,(w0+1)*L0/J0.data.BYTES_PER_ELEMENT);$.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,w0,J0.width,J0.height,1,U0,S,p0)}L.clearLayerUpdates()}else $.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,0,J0.width,J0.height,J0.depth,U0,S,J0.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,0,t,J0.width,J0.height,J0.depth,0,U0,S,J0.data);else if(L.isData3DTexture)if(Y0){if(D0)$.texStorage3D(J.TEXTURE_3D,_0,t,J0.width,J0.height,J0.depth);if(P0)$.texSubImage3D(J.TEXTURE_3D,0,0,0,0,J0.width,J0.height,J0.depth,U0,S,J0.data)}else $.texImage3D(J.TEXTURE_3D,0,t,J0.width,J0.height,J0.depth,0,U0,S,J0.data);else if(L.isFramebufferTexture){if(D0)if(Y0)$.texStorage2D(J.TEXTURE_2D,_0,t,J0.width,J0.height);else{let{width:L0,height:w0}=J0;for(let p0=0;p0<_0;p0++)$.texImage2D(J.TEXTURE_2D,p0,t,L0,w0,0,U0,S,null),L0>>=1,w0>>=1}}else if(L.isHTMLTexture){if("texElementImage2D"in J){let L0=J.canvas;if(!L0.hasAttribute("layoutsubtree"))L0.setAttribute("layoutsubtree","true");if(J0.parentNode!==L0){L0.appendChild(J0),G.add(L),L0.onpaint=(w0)=>{let p0=w0.changedElements;for(let V0 of G)if(p0.includes(V0.image))V0.needsUpdate=!0},L0.requestPaint();return}if(J.texElementImage2D.length===3)J.texElementImage2D(J.TEXTURE_2D,J.RGBA8,J0);else{let{RGBA:p0,RGBA:V0,UNSIGNED_BYTE:WJ}=J;J.texElementImage2D(J.TEXTURE_2D,0,p0,V0,WJ,J0)}J.texParameteri(J.TEXTURE_2D,J.TEXTURE_MIN_FILTER,J.LINEAR),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_S,J.CLAMP_TO_EDGE),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_T,J.CLAMP_TO_EDGE)}}else if(H0.length>0){if(Y0&&D0){let L0=jJ(H0[0]);$.texStorage2D(J.TEXTURE_2D,_0,t,L0.width,L0.height)}for(let L0=0,w0=H0.length;L0<w0;L0++)if(r=H0[L0],Y0){if(P0)$.texSubImage2D(J.TEXTURE_2D,L0,0,0,U0,S,r)}else $.texImage2D(J.TEXTURE_2D,L0,t,U0,S,r);L.generateMipmaps=!1}else if(Y0){if(D0){let L0=jJ(J0);$.texStorage2D(J.TEXTURE_2D,_0,t,L0.width,L0.height)}if(P0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,U0,S,J0)}else $.texImage2D(J.TEXTURE_2D,0,t,U0,S,J0);if(z(L)&&L.mipmapsAutoUpdate===!0)M(W0);if(E0.__version=X0.version,L.onUpdate)L.onUpdate(L)}_.__version=L.version}function c0(_,L,m){if(L.image.length!==6)return;let W0=S0(_,L),$0=L.source;$.bindTexture(J.TEXTURE_CUBE_MAP,_.__webglTexture,J.TEXTURE0+m);let X0=W.get($0);if($0.version!==X0.__version||W0===!0){$.activeTexture(J.TEXTURE0+m);let E0=i0.getPrimaries(i0.workingColorSpace),o=L.colorSpace===G8?null:i0.getPrimaries(L.colorSpace),J0=L.colorSpace===G8||E0===o?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,L.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),$.pixelStorei(J.UNPACK_ALIGNMENT,L.unpackAlignment),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,J0);let U0=L.isCompressedTexture||L.image[0].isCompressedTexture,S=L.image[0]&&L.image[0].isDataTexture,t=[];for(let V0=0;V0<6;V0++){if(!U0&&!S)t[V0]=I(L.image[V0],!0,Z.maxCubemapSize);else t[V0]=S?L.image[V0].image:L.image[V0];t[V0]=x0(L,t[V0])}let r=t[0],H0=K.convert(L.format,L.colorSpace),Y0=K.convert(L.type),D0=P(L.internalFormat,H0,Y0,L.normalized,L.colorSpace),P0=L.isVideoTexture!==!0,_0=X0.__version===void 0||W0===!0,L0=$0.dataReady,w0=k(L,r);l0(J.TEXTURE_CUBE_MAP,L);let p0;if(L.isDepthTexture){if(D0=O(L.format===n9,L.type),_0)if(P0)$.texStorage2D(J.TEXTURE_CUBE_MAP,1,D0,r.width,r.height);else for(let V0=0;V0<6;V0++)$.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,0,D0,r.width,r.height,0,H0,Y0,null)}else if(U0){if(P0&&_0)$.texStorage2D(J.TEXTURE_CUBE_MAP,w0,D0,r.width,r.height);for(let V0=0;V0<6;V0++){p0=t[V0].mipmaps;for(let WJ=0;WJ<p0.length;WJ++){let zJ=p0[WJ];if(L.format!==T9)if(H0!==null)if(P0){if(L0)$.compressedTexSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ,0,0,zJ.width,zJ.height,H0,zJ.data)}else $.compressedTexImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ,D0,zJ.width,zJ.height,0,zJ.data);else y0("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(P0){if(L0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ,0,0,zJ.width,zJ.height,H0,Y0,zJ.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ,D0,zJ.width,zJ.height,0,H0,Y0,zJ.data)}}}else{if(p0=L.mipmaps,P0&&_0){if(p0.length>0)w0++;let V0=jJ(t[0]);$.texStorage2D(J.TEXTURE_CUBE_MAP,w0,D0,V0.width,V0.height)}for(let V0=0;V0<6;V0++)if(S){if(P0){if(L0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,0,0,0,t[V0].width,t[V0].height,H0,Y0,t[V0].data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,0,D0,t[V0].width,t[V0].height,0,H0,Y0,t[V0].data);for(let WJ=0;WJ<p0.length;WJ++){let V9=p0[WJ].image[V0].image;if(P0){if(L0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ+1,0,0,V9.width,V9.height,H0,Y0,V9.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ+1,D0,V9.width,V9.height,0,H0,Y0,V9.data)}}else{if(P0){if(L0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,0,0,0,H0,Y0,t[V0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,0,D0,H0,Y0,t[V0]);for(let WJ=0;WJ<p0.length;WJ++){let zJ=p0[WJ];if(P0){if(L0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ+1,0,0,H0,Y0,zJ.image[V0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+V0,WJ+1,D0,H0,Y0,zJ.image[V0])}}}if(z(L)&&L.mipmapsAutoUpdate===!0)M(J.TEXTURE_CUBE_MAP);if(X0.__version=$0.version,L.onUpdate)L.onUpdate(L)}_.__version=L.version}function t0(_,L,m,W0,$0,X0){let E0=K.convert(m.format,m.colorSpace),o=K.convert(m.type),J0=P(m.internalFormat,E0,o,m.normalized,m.colorSpace),U0=W.get(L),S=W.get(m);if(S.__renderTarget=L,!U0.__hasExternalTextures){let t=Math.max(1,L.width>>X0),r=Math.max(1,L.height>>X0);if($0===J.TEXTURE_3D||$0===J.TEXTURE_2D_ARRAY)$.texImage3D($0,X0,J0,t,r,L.depth,0,E0,o,null);else $.texImage2D($0,X0,J0,t,r,0,E0,o,null)}if($.bindFramebuffer(J.FRAMEBUFFER,_),XJ(L))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,W0,$0,S.__webglTexture,0,R0(L));else if($0===J.TEXTURE_2D||$0>=J.TEXTURE_CUBE_MAP_POSITIVE_X&&$0<=J.TEXTURE_CUBE_MAP_NEGATIVE_Z)J.framebufferTexture2D(J.FRAMEBUFFER,W0,$0,S.__webglTexture,X0);$.bindFramebuffer(J.FRAMEBUFFER,null)}function YJ(_,L,m){if(J.bindRenderbuffer(J.RENDERBUFFER,_),L.depthBuffer){let W0=L.depthTexture,$0=W0&&W0.isDepthTexture?W0.type:null,X0=O(L.stencilBuffer,$0),E0=L.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(XJ(L))Y.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,R0(L),X0,L.width,L.height);else if(m)J.renderbufferStorageMultisample(J.RENDERBUFFER,R0(L),X0,L.width,L.height);else J.renderbufferStorage(J.RENDERBUFFER,X0,L.width,L.height);J.framebufferRenderbuffer(J.FRAMEBUFFER,E0,J.RENDERBUFFER,_)}else{let W0=L.textures;for(let $0=0;$0<W0.length;$0++){let X0=W0[$0],E0=K.convert(X0.format,X0.colorSpace),o=K.convert(X0.type),J0=P(X0.internalFormat,E0,o,X0.normalized,X0.colorSpace);if(XJ(L))Y.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,R0(L),J0,L.width,L.height);else if(m)J.renderbufferStorageMultisample(J.RENDERBUFFER,R0(L),J0,L.width,L.height);else J.renderbufferStorage(J.RENDERBUFFER,J0,L.width,L.height)}}J.bindRenderbuffer(J.RENDERBUFFER,null)}function FJ(_,L,m){let W0=L.isWebGLCubeRenderTarget===!0;if($.bindFramebuffer(J.FRAMEBUFFER,_),!(L.depthTexture&&L.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $0=W.get(L.depthTexture);$0.__renderTarget=L;let X0=W0?L.depthTexture.image[0]:L.depthTexture.image;if(!$0.__webglTexture||X0.width!==L.width||X0.height!==L.height)X0.width=L.width,X0.height=L.height,L.depthTexture.needsUpdate=!0;if(W0)F0(L.depthTexture,0);else Q0(L.depthTexture,0);let E0=$0.__webglTexture,o=R0(L),J0=W0?J.TEXTURE_CUBE_MAP_POSITIVE_X+m:J.TEXTURE_2D,U0=L.depthTexture.format===n9?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(L.depthTexture.format===c8)if(XJ(L))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,U0,J0,E0,0,o);else J.framebufferTexture2D(J.FRAMEBUFFER,U0,J0,E0,0);else if(L.depthTexture.format===n9)if(XJ(L))Y.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,U0,J0,E0,0,o);else J.framebufferTexture2D(J.FRAMEBUFFER,U0,J0,E0,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function LJ(_){let L=W.get(_),m=_.isWebGLCubeRenderTarget===!0;if(L.__boundDepthTexture!==_.depthTexture){let W0=_.depthTexture;if(L.__depthDisposeCallback)L.__depthDisposeCallback();if(W0){let $0=()=>{delete L.__boundDepthTexture,delete L.__depthDisposeCallback,W0.removeEventListener("dispose",$0)};W0.addEventListener("dispose",$0),L.__depthDisposeCallback=$0}L.__boundDepthTexture=W0}if(_.depthTexture&&!L.__autoAllocateDepthBuffer)if(m)for(let W0=0;W0<6;W0++)FJ(L.__webglFramebuffer[W0],_,W0);else if(_.texture.mipmaps.length>0)FJ(L.__webglFramebuffer[0],_,0);else FJ(L.__webglFramebuffer,_,0);else if(m){L.__webglDepthbuffer=[];for(let W0=0;W0<6;W0++)if($.bindFramebuffer(J.FRAMEBUFFER,L.__webglFramebuffer[W0]),L.__webglDepthbuffer[W0]===void 0)L.__webglDepthbuffer[W0]=J.createRenderbuffer(),YJ(L.__webglDepthbuffer[W0],_,!1);else{let $0=_.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,X0=L.__webglDepthbuffer[W0];J.bindRenderbuffer(J.RENDERBUFFER,X0),J.framebufferRenderbuffer(J.FRAMEBUFFER,$0,J.RENDERBUFFER,X0)}}else{if(_.texture.mipmaps.length>0)$.bindFramebuffer(J.FRAMEBUFFER,L.__webglFramebuffer[0]);else $.bindFramebuffer(J.FRAMEBUFFER,L.__webglFramebuffer);if(L.__webglDepthbuffer===void 0)L.__webglDepthbuffer=J.createRenderbuffer(),YJ(L.__webglDepthbuffer,_,!1);else{let $0=_.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,X0=L.__webglDepthbuffer;J.bindRenderbuffer(J.RENDERBUFFER,X0),J.framebufferRenderbuffer(J.FRAMEBUFFER,$0,J.RENDERBUFFER,X0)}}$.bindFramebuffer(J.FRAMEBUFFER,null)}function CJ(_,L,m){let W0=W.get(_);if(L!==void 0)t0(W0.__webglFramebuffer,_,_.texture,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,0);if(m!==void 0)LJ(_)}function y(_){let L=_.texture,m=W.get(_),W0=W.get(L);_.addEventListener("dispose",b),T(_);let $0=_.textures,X0=_.isWebGLCubeRenderTarget===!0,E0=$0.length>1;if(!E0){if(W0.__webglTexture===void 0)W0.__webglTexture=J.createTexture();W0.__version=L.version,H.memory.textures++}if(X0){m.__webglFramebuffer=[];for(let o=0;o<6;o++)if(L.mipmaps.length>0){m.__webglFramebuffer[o]=[];for(let J0=0;J0<L.mipmaps.length;J0++)m.__webglFramebuffer[o][J0]=J.createFramebuffer()}else m.__webglFramebuffer[o]=J.createFramebuffer()}else{if(L.mipmaps.length>0){m.__webglFramebuffer=[];for(let o=0;o<L.mipmaps.length;o++)m.__webglFramebuffer[o]=J.createFramebuffer()}else m.__webglFramebuffer=J.createFramebuffer();if(E0)for(let o=0,J0=$0.length;o<J0;o++){let U0=W.get($0[o]);if(U0.__webglTexture===void 0)U0.__webglTexture=J.createTexture(),H.memory.textures++}if(_.samples>0&&XJ(_)===!1){m.__webglMultisampledFramebuffer=J.createFramebuffer(),m.__webglColorRenderbuffer=[],$.bindFramebuffer(J.FRAMEBUFFER,m.__webglMultisampledFramebuffer);for(let o=0;o<$0.length;o++){let J0=$0[o];m.__webglColorRenderbuffer[o]=J.createRenderbuffer(),J.bindRenderbuffer(J.RENDERBUFFER,m.__webglColorRenderbuffer[o]);let U0=K.convert(J0.format,J0.colorSpace),S=K.convert(J0.type),t=P(J0.internalFormat,U0,S,J0.normalized,J0.colorSpace,_.isXRRenderTarget===!0),r=R0(_);J.renderbufferStorageMultisample(J.RENDERBUFFER,r,t,_.width,_.height),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+o,J.RENDERBUFFER,m.__webglColorRenderbuffer[o])}if(J.bindRenderbuffer(J.RENDERBUFFER,null),_.depthBuffer)m.__webglDepthRenderbuffer=J.createRenderbuffer(),YJ(m.__webglDepthRenderbuffer,_,!0);$.bindFramebuffer(J.FRAMEBUFFER,null)}}if(X0){$.bindTexture(J.TEXTURE_CUBE_MAP,W0.__webglTexture),l0(J.TEXTURE_CUBE_MAP,L);for(let o=0;o<6;o++)if(L.mipmaps.length>0)for(let J0=0;J0<L.mipmaps.length;J0++)t0(m.__webglFramebuffer[o][J0],_,L,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+o,J0);else t0(m.__webglFramebuffer[o],_,L,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+o,0);if(z(L))M(J.TEXTURE_CUBE_MAP);else if(L.mipmaps.length>0)J.texParameteri(J.TEXTURE_CUBE_MAP,J.TEXTURE_MAX_LEVEL,L.mipmaps.length-1);$.unbindTexture()}else if(E0){for(let o=0,J0=$0.length;o<J0;o++){let U0=$0[o],S=W.get(U0),t=J.TEXTURE_2D;if(_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)t=_.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(t,S.__webglTexture),l0(t,U0),t0(m.__webglFramebuffer,_,U0,J.COLOR_ATTACHMENT0+o,t,0),z(U0))M(t)}$.unbindTexture()}else{let o=J.TEXTURE_2D;if(_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)o=_.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(o,W0.__webglTexture),l0(o,L),L.mipmaps.length>0)for(let J0=0;J0<L.mipmaps.length;J0++)t0(m.__webglFramebuffer[J0],_,L,J.COLOR_ATTACHMENT0,o,J0);else t0(m.__webglFramebuffer,_,L,J.COLOR_ATTACHMENT0,o,0);if(z(L))M(o);else if(L.mipmaps.length>0)J.texParameteri(o,J.TEXTURE_MAX_LEVEL,L.mipmaps.length-1);$.unbindTexture()}if(_.depthBuffer)LJ(_)}function gJ(_){let L=_.textures;for(let m=0,W0=L.length;m<W0;m++){let $0=L[m];if(z($0)&&$0.mipmapsAutoUpdate===!0){let X0=A(_),E0=W.get($0).__webglTexture;$.bindTexture(X0,E0),M(X0),$.unbindTexture()}}}let $J=[];function BJ(_){if(_.samples>0){if(XJ(_)===!1){let{textures:L,width:m,height:W0}=_,$0=J.COLOR_BUFFER_BIT,X0=_.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,E0=W.get(_),o=L.length>1;if(o)for(let U0=0;U0<L.length;U0++)$.bindFramebuffer(J.FRAMEBUFFER,E0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+U0,J.RENDERBUFFER,null),$.bindFramebuffer(J.FRAMEBUFFER,E0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+U0,J.TEXTURE_2D,null,0);if($.bindFramebuffer(J.READ_FRAMEBUFFER,E0.__webglMultisampledFramebuffer),_.texture.mipmaps.length>0)$.bindFramebuffer(J.DRAW_FRAMEBUFFER,E0.__webglFramebuffer[0]);else $.bindFramebuffer(J.DRAW_FRAMEBUFFER,E0.__webglFramebuffer);for(let U0=0;U0<L.length;U0++){if(_.resolveDepthBuffer){if(_.depthBuffer)$0|=J.DEPTH_BUFFER_BIT;if(_.stencilBuffer&&_.resolveStencilBuffer)$0|=J.STENCIL_BUFFER_BIT}if(o){J.framebufferRenderbuffer(J.READ_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.RENDERBUFFER,E0.__webglColorRenderbuffer[U0]);let S=W.get(L[U0]).__webglTexture;J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,S,0)}if(J.blitFramebuffer(0,0,m,W0,0,0,m,W0,$0,J.NEAREST),X===!0){if($J.length=0,$J.push(J.COLOR_ATTACHMENT0+U0),_.depthBuffer&&_.storeMultisampledDepthBuffer===!1)$J.push(X0);J.invalidateFramebuffer(J.READ_FRAMEBUFFER,$J)}}if($.bindFramebuffer(J.READ_FRAMEBUFFER,null),$.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),o)for(let U0=0;U0<L.length;U0++){$.bindFramebuffer(J.FRAMEBUFFER,E0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+U0,J.RENDERBUFFER,E0.__webglColorRenderbuffer[U0]);let S=W.get(L[U0]).__webglTexture;$.bindFramebuffer(J.FRAMEBUFFER,E0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+U0,J.TEXTURE_2D,S,0)}$.bindFramebuffer(J.DRAW_FRAMEBUFFER,E0.__webglMultisampledFramebuffer)}else if(_.depthBuffer&&_.storeMultisampledDepthBuffer===!1&&X){let L=_.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;J.invalidateFramebuffer(J.DRAW_FRAMEBUFFER,[L])}}}function R0(_){return Math.min(Z.maxSamples,_.samples)}function XJ(_){let L=W.get(_);return _.samples>0&&Q.has("WEBGL_multisampled_render_to_texture")===!0&&L.__useRenderToTexture!==!1}function v0(_){let L=H.render.frame;if(E.get(_)!==L)E.set(_,L),_.update()}function x0(_,L){let{colorSpace:m,format:W0,type:$0}=_;if(_.isCompressedTexture===!0||_.isVideoTexture===!0)return L;if(m!==w$&&m!==G8)if(i0.getTransfer(m)===HJ){if(W0!==T9||$0!==Y9)y0("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else f0("WebGLTextures: Unsupported texture color space:",m);return L}function jJ(_){if(typeof HTMLImageElement!=="undefined"&&_ instanceof HTMLImageElement)U.width=_.naturalWidth||_.width,U.height=_.naturalHeight||_.height;else if(typeof VideoFrame!=="undefined"&&_ instanceof VideoFrame)U.width=_.displayWidth,U.height=_.displayHeight;else U.width=_.width,U.height=_.height;return U}this.allocateTextureUnit=h,this.resetTextureUnits=u,this.getTextureUnits=e,this.setTextureUnits=K0,this.setTexture2D=Q0,this.setTexture2DArray=Z0,this.setTexture3D=O0,this.setTextureCube=F0,this.rebindTextures=CJ,this.setupRenderTarget=y,this.updateRenderTargetMipmap=gJ,this.updateMultisampleRenderTarget=BJ,this.setupDepthRenderbuffer=LJ,this.setupFrameBufferTexture=t0,this.useMultisampledRTT=XJ,this.dispose=a}function MG(J,Q){function $(W,Z=G8){let K,H=i0.getTransfer(Z);if(W===Y9)return J.UNSIGNED_BYTE;if(W===iQ)return J.UNSIGNED_SHORT_4_4_4_4;if(W===oQ)return J.UNSIGNED_SHORT_5_5_5_1;if(W===rZ)return J.UNSIGNED_INT_5_9_9_9_REV;if(W===tZ)return J.UNSIGNED_INT_10F_11F_11F_REV;if(W===oZ)return J.BYTE;if(W===aZ)return J.SHORT;if(W===P7)return J.UNSIGNED_SHORT;if(W===sQ)return J.INT;if(W===c9)return J.UNSIGNED_INT;if(W===C9)return J.FLOAT;if(W===D9)return J.HALF_FLOAT;if(W===eZ)return J.ALPHA;if(W===JK)return J.RGB;if(W===T9)return J.RGBA;if(W===c8)return J.DEPTH_COMPONENT;if(W===n9)return J.DEPTH_STENCIL;if(W===QK)return J.RED;if(W===aQ)return J.RED_INTEGER;if(W===N8)return J.RG;if(W===rQ)return J.RG_INTEGER;if(W===tQ)return J.RGBA_INTEGER;if(W===z6||W===I6||W===A6||W===_6)if(H===HJ)if(K=Q.get("WEBGL_compressed_texture_s3tc_srgb"),K!==null){if(W===z6)return K.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(W===I6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(W===A6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(W===_6)return K.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(K=Q.get("WEBGL_compressed_texture_s3tc"),K!==null){if(W===z6)return K.COMPRESSED_RGB_S3TC_DXT1_EXT;if(W===I6)return K.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(W===A6)return K.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(W===_6)return K.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(W===eQ||W===J$||W===Q$||W===$$)if(K=Q.get("WEBGL_compressed_texture_pvrtc"),K!==null){if(W===eQ)return K.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(W===J$)return K.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(W===Q$)return K.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(W===$$)return K.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(W===W$||W===Z$||W===K$||W===H$||W===Y$||W===P6||W===X$)if(K=Q.get("WEBGL_compressed_texture_etc"),K!==null){if(W===W$||W===Z$)return H===HJ?K.COMPRESSED_SRGB8_ETC2:K.COMPRESSED_RGB8_ETC2;if(W===K$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:K.COMPRESSED_RGBA8_ETC2_EAC;if(W===H$)return K.COMPRESSED_R11_EAC;if(W===Y$)return K.COMPRESSED_SIGNED_R11_EAC;if(W===P6)return K.COMPRESSED_RG11_EAC;if(W===X$)return K.COMPRESSED_SIGNED_RG11_EAC}else return null;if(W===U$||W===N$||W===G$||W===E$||W===q$||W===F$||W===D$||W===O$||W===R$||W===M$||W===L$||W===V$||W===k$||W===B$)if(K=Q.get("WEBGL_compressed_texture_astc"),K!==null){if(W===U$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:K.COMPRESSED_RGBA_ASTC_4x4_KHR;if(W===N$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:K.COMPRESSED_RGBA_ASTC_5x4_KHR;if(W===G$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:K.COMPRESSED_RGBA_ASTC_5x5_KHR;if(W===E$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:K.COMPRESSED_RGBA_ASTC_6x5_KHR;if(W===q$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:K.COMPRESSED_RGBA_ASTC_6x6_KHR;if(W===F$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:K.COMPRESSED_RGBA_ASTC_8x5_KHR;if(W===D$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:K.COMPRESSED_RGBA_ASTC_8x6_KHR;if(W===O$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:K.COMPRESSED_RGBA_ASTC_8x8_KHR;if(W===R$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:K.COMPRESSED_RGBA_ASTC_10x5_KHR;if(W===M$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:K.COMPRESSED_RGBA_ASTC_10x6_KHR;if(W===L$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:K.COMPRESSED_RGBA_ASTC_10x8_KHR;if(W===V$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:K.COMPRESSED_RGBA_ASTC_10x10_KHR;if(W===k$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:K.COMPRESSED_RGBA_ASTC_12x10_KHR;if(W===B$)return H===HJ?K.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:K.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(W===z$||W===I$||W===A$)if(K=Q.get("EXT_texture_compression_bptc"),K!==null){if(W===z$)return H===HJ?K.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:K.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(W===I$)return K.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(W===A$)return K.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(W===_$||W===P$||W===C6||W===C$)if(K=Q.get("EXT_texture_compression_rgtc"),K!==null){if(W===_$)return K.COMPRESSED_RED_RGTC1_EXT;if(W===P$)return K.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(W===C6)return K.COMPRESSED_RED_GREEN_RGTC2_EXT;if(W===C$)return K.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(W===U8)return J.UNSIGNED_INT_24_8;return J[W]!==void 0?J[W]:null}return{convert:$}}var LG=`
void main() {

\tgl_Position = vec4( position, 1.0 );

}`,VG=`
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

}`;class GH{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(J,Q){if(this.texture===null){let $=new m6(J.texture);if(J.depthNear!==Q.depthNear||J.depthFar!==Q.depthFar)this.depthNear=J.depthNear,this.depthFar=J.depthFar;this.texture=$}}getMesh(J){if(this.texture!==null){if(this.mesh===null){let Q=J.cameras[0].viewport,$=new b9({vertexShader:LG,fragmentShader:VG,uniforms:{depthColor:{value:this.texture},depthWidth:{value:Q.z},depthHeight:{value:Q.w}}});this.mesh=new NJ(new f9(20,20),$)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class EH extends w9{constructor(J,Q){super();let $=this,W=null,Z=1,K=null,H="local-floor",Y=1,X=null,U=null,E=null,G=null,N=null,q=null,R=typeof XRWebGLBinding!=="undefined",B=new GH,D={},F=Q.getContextAttributes(),I=null,z=null,M=[],A=[],P=new G0,O=null,k=null,T=new lJ;T.viewport=new qJ;let p=new lJ;p.viewport=new qJ;let w=[T,p],b=new UW,s=null,C=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(h){let i=M[h];if(i===void 0)i=new T7,M[h]=i;return i.getTargetRaySpace()},this.getControllerGrip=function(h){let i=M[h];if(i===void 0)i=new T7,M[h]=i;return i.getGripSpace()},this.getHand=function(h){let i=M[h];if(i===void 0)i=new T7,M[h]=i;return i.getHandSpace()};function a(h){let i=A.indexOf(h.inputSource);if(i===-1)return;let Q0=M[i];if(Q0!==void 0)Q0.update(h.inputSource,h.frame,X||K),Q0.dispatchEvent({type:h.type,data:h.inputSource})}function x(){W.removeEventListener("select",a),W.removeEventListener("selectstart",a),W.removeEventListener("selectend",a),W.removeEventListener("squeeze",a),W.removeEventListener("squeezestart",a),W.removeEventListener("squeezeend",a),W.removeEventListener("end",x),W.removeEventListener("inputsourceschange",j);for(let h=0;h<M.length;h++){let i=A[h];if(i===null)continue;A[h]=null,M[h].disconnect(i)}s=null,C=null,B.reset();for(let h in D)delete D[h];if(J.setRenderTarget(I),N=null,G=null,E=null,W=null,z=null,K0.stop(),$.isPresenting=!1,J.setPixelRatio(O),J.setSize(P.width,P.height,!1),k!==null){let h=k.camera;h.fov=k.fov,h.zoom=k.zoom,h.updateProjectionMatrix(),k=null}$.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(h){if(Z=h,$.isPresenting===!0)y0("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(h){if(H=h,$.isPresenting===!0)y0("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return X||K},this.setReferenceSpace=function(h){X=h},this.getBaseLayer=function(){return G!==null?G:N},this.getBinding=function(){if(E===null&&R)E=new XRWebGLBinding(W,Q);return E},this.getFrame=function(){return q},this.getSession=function(){return W},this.setSession=async function(h){if(W=h,W!==null){if(I=J.getRenderTarget(),W.addEventListener("select",a),W.addEventListener("selectstart",a),W.addEventListener("selectend",a),W.addEventListener("squeeze",a),W.addEventListener("squeezestart",a),W.addEventListener("squeezeend",a),W.addEventListener("end",x),W.addEventListener("inputsourceschange",j),F.xrCompatible!==!0)await Q.makeXRCompatible();if(O=J.getPixelRatio(),J.getSize(P),!(R&&("createProjectionLayer"in XRWebGLBinding.prototype))){let Q0={antialias:F.antialias,alpha:!0,depth:F.depth,stencil:F.stencil,framebufferScaleFactor:Z};N=new XRWebGLLayer(W,Q,Q0),W.updateRenderState({baseLayer:N}),J.setPixelRatio(1),J.setSize(N.framebufferWidth,N.framebufferHeight,!1),z=new tJ(N.framebufferWidth,N.framebufferHeight,{format:T9,type:Y9,colorSpace:J.outputColorSpace,stencilBuffer:F.stencil,resolveDepthBuffer:N.ignoreDepthValues===!1,resolveStencilBuffer:N.ignoreDepthValues===!1,storeMultisampledDepthBuffer:N.ignoreDepthValues===!1,storeMultisampledStencilBuffer:N.ignoreDepthValues===!1})}else{let Q0=null,Z0=null,O0=null;if(F.depth)O0=F.stencil?Q.DEPTH24_STENCIL8:Q.DEPTH_COMPONENT24,Q0=F.stencil?n9:c8,Z0=F.stencil?U8:c9;let F0={colorFormat:Q.RGBA8,depthFormat:O0,scaleFactor:Z};E=this.getBinding(),G=E.createProjectionLayer(F0),W.updateRenderState({layers:[G]}),J.setPixelRatio(1),J.setSize(G.textureWidth,G.textureHeight,!1),z=new tJ(G.textureWidth,G.textureHeight,{format:T9,type:Y9,depthTexture:new o9(G.textureWidth,G.textureHeight,Z0,void 0,void 0,void 0,void 0,void 0,void 0,Q0),stencilBuffer:F.stencil,colorSpace:J.outputColorSpace,samples:F.antialias?4:0,resolveDepthBuffer:G.ignoreDepthValues===!1,resolveStencilBuffer:G.ignoreDepthValues===!1,storeMultisampledDepthBuffer:G.ignoreDepthValues===!1,storeMultisampledStencilBuffer:G.ignoreDepthValues===!1})}z.isXRRenderTarget=!0,this.setFoveation(Y),X=null,K=await W.requestReferenceSpace(H),K0.setContext(W),K0.start(),$.isPresenting=!0,$.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(W!==null)return W.environmentBlendMode},this.getDepthTexture=function(){return B.getDepthTexture()};function j(h){for(let i=0;i<h.removed.length;i++){let Q0=h.removed[i],Z0=A.indexOf(Q0);if(Z0>=0)A[Z0]=null,M[Z0].disconnect(Q0)}for(let i=0;i<h.added.length;i++){let Q0=h.added[i],Z0=A.indexOf(Q0);if(Z0===-1){for(let F0=0;F0<M.length;F0++)if(F0>=A.length){A.push(Q0),Z0=F0;break}else if(A[F0]===null){A[F0]=Q0,Z0=F0;break}if(Z0===-1)break}let O0=M[Z0];if(O0)O0.connect(Q0)}}function c(h,i){if(i===null)h.matrixWorld.copy(h.matrix);else h.matrixWorld.multiplyMatrices(i.matrixWorld,h.matrix);h.matrixWorldInverse.copy(h.matrixWorld).invert()}this.updateCamera=function(h){if(W===null)return;let{near:i,far:Q0}=h;if(B.texture!==null){if(B.depthNear>0)i=B.depthNear;if(B.depthFar>0)Q0=B.depthFar}if(b.near=p.near=T.near=i,b.far=p.far=T.far=Q0,s!==b.near||C!==b.far)W.updateRenderState({depthNear:b.near,depthFar:b.far}),s=b.near,C=b.far;b.layers.mask=h.layers.mask|6,T.layers.mask=b.layers.mask&-5,p.layers.mask=b.layers.mask&-3;let Z0=h.parent,O0=b.cameras;c(b,Z0);for(let F0=0;F0<O0.length;F0++)c(O0[F0],Z0);if(b.projectionMatrix.copy(T.projectionMatrix),b.projectionMatrixInverse.copy(T.projectionMatrixInverse),k===null&&h.isPerspectiveCamera)k={camera:h,fov:h.fov,zoom:h.zoom};g(h,b,Z0)};function g(h,i,Q0){if(Q0===null)h.matrix.copy(i.matrixWorld);else h.matrix.copy(Q0.matrixWorld),h.matrix.invert(),h.matrix.multiply(i.matrixWorld);if(h.matrix.decompose(h.position,h.quaternion,h.scale),h.updateMatrixWorld(!0),h.projectionMatrix.copy(i.projectionMatrix),h.projectionMatrixInverse.copy(i.projectionMatrixInverse),h.isPerspectiveCamera)h.fov=D6*2*Math.atan(1/h.projectionMatrix.elements[5]),h.zoom=1}this.getCamera=function(){return b},this.getFoveation=function(){if(G===null&&N===null)return;return Y},this.setFoveation=function(h){if(Y=h,G!==null)G.fixedFoveation=h;if(N!==null&&N.fixedFoveation!==void 0)N.fixedFoveation=h},this.hasDepthSensing=function(){return B.texture!==null},this.getDepthSensingMesh=function(){return B.getMesh(b)},this.getCameraTexture=function(h){return D[h]};let u=null;function e(h,i){if(U=i.getViewerPose(X||K),q=i,U!==null){let Q0=U.views;if(N!==null)J.setRenderTargetFramebuffer(z,N.framebuffer),J.setRenderTarget(z);let Z0=!1;if(Q0.length!==b.cameras.length)b.cameras.length=0,Z0=!0;for(let C0=0;C0<Q0.length;C0++){let T0=Q0[C0],l0=null;if(N!==null)l0=N.getViewport(T0);else{let r0=E.getViewSubImage(G,T0);if(l0=r0.viewport,C0===0)J.setRenderTargetTextures(z,r0.colorTexture,r0.depthStencilTexture),J.setRenderTarget(z)}let S0=w[C0];if(S0===void 0)S0=new lJ,S0.layers.enable(C0),S0.viewport=new qJ,w[C0]=S0;if(S0.matrix.fromArray(T0.transform.matrix),S0.matrix.decompose(S0.position,S0.quaternion,S0.scale),S0.projectionMatrix.fromArray(T0.projectionMatrix),S0.projectionMatrixInverse.copy(S0.projectionMatrix).invert(),S0.viewport.set(l0.x,l0.y,l0.width,l0.height),C0===0)b.matrix.copy(S0.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale);if(Z0===!0)b.cameras.push(S0)}let O0=W.enabledFeatures;if(O0&&O0.includes("depth-sensing")&&W.depthUsage=="gpu-optimized"&&R){E=$.getBinding();let C0=E.getDepthInformation(Q0[0]);if(C0&&C0.isValid&&C0.texture)B.init(C0,W.renderState)}if(O0&&O0.includes("camera-access")&&R){J.state.unbindTexture(),E=$.getBinding();for(let C0=0;C0<Q0.length;C0++){let T0=Q0[C0].camera;if(T0){let l0=D[T0];if(!l0)l0=new m6,D[T0]=l0;let S0=E.getCameraImage(T0);l0.sourceTexture=S0}}}}for(let Q0=0;Q0<M.length;Q0++){let Z0=A[Q0],O0=M[Q0];if(Z0!==null&&O0!==void 0)O0.update(Z0,i,X||K)}if(u)u(h,i);if(i.detectedPlanes)$.dispatchEvent({type:"planesdetected",data:i});q=null}let K0=new aK;K0.setAnimationLoop(e),this.setAnimationLoop=function(h){u=h},this.dispose=function(){}}}var kG=new JJ,qH=new h0;qH.set(-1,0,0,0,1,0,0,0,1);function BG(J,Q){function $(D,F){if(D.matrixAutoUpdate===!0)D.updateMatrix();F.value.copy(D.matrix)}function W(D,F){if(F.color.getRGB(D.fogColor.value,o$(J)),F.isFog)D.fogNear.value=F.near,D.fogFar.value=F.far;else if(F.isFogExp2)D.fogDensity.value=F.density}function Z(D,F,I,z,M){if(F.isNodeMaterial)F.uniformsNeedUpdate=!1;else if(F.isMeshBasicMaterial)K(D,F);else if(F.isMeshLambertMaterial){if(K(D,F),F.envMap)D.envMapIntensity.value=F.envMapIntensity}else if(F.isMeshToonMaterial)K(D,F),G(D,F);else if(F.isMeshPhongMaterial){if(K(D,F),E(D,F),F.envMap)D.envMapIntensity.value=F.envMapIntensity}else if(F.isMeshStandardMaterial){if(K(D,F),N(D,F),F.isMeshPhysicalMaterial)q(D,F,M)}else if(F.isMeshMatcapMaterial)K(D,F),R(D,F);else if(F.isMeshDepthMaterial)K(D,F);else if(F.isMeshDistanceMaterial)K(D,F),B(D,F);else if(F.isMeshNormalMaterial)K(D,F);else if(F.isLineBasicMaterial){if(H(D,F),F.isLineDashedMaterial)Y(D,F)}else if(F.isPointsMaterial)X(D,F,I,z);else if(F.isSpriteMaterial)U(D,F);else if(F.isShadowMaterial)D.color.value.copy(F.color),D.opacity.value=F.opacity;else if(F.isShaderMaterial)F.uniformsNeedUpdate=!1}function K(D,F){if(D.opacity.value=F.opacity,F.color)D.diffuse.value.copy(F.color);if(F.emissive)D.emissive.value.copy(F.emissive).multiplyScalar(F.emissiveIntensity);if(F.map)D.map.value=F.map,$(F.map,D.mapTransform);if(F.alphaMap)D.alphaMap.value=F.alphaMap,$(F.alphaMap,D.alphaMapTransform);if(F.bumpMap){if(D.bumpMap.value=F.bumpMap,$(F.bumpMap,D.bumpMapTransform),D.bumpScale.value=F.bumpScale,F.side===hJ)D.bumpScale.value*=-1}if(F.normalMap){if(D.normalMap.value=F.normalMap,$(F.normalMap,D.normalMapTransform),D.normalScale.value.copy(F.normalScale),F.side===hJ)D.normalScale.value.negate()}if(F.displacementMap)D.displacementMap.value=F.displacementMap,$(F.displacementMap,D.displacementMapTransform),D.displacementScale.value=F.displacementScale,D.displacementBias.value=F.displacementBias;if(F.emissiveMap)D.emissiveMap.value=F.emissiveMap,$(F.emissiveMap,D.emissiveMapTransform);if(F.specularMap)D.specularMap.value=F.specularMap,$(F.specularMap,D.specularMapTransform);if(F.alphaTest>0)D.alphaTest.value=F.alphaTest;let I=Q.get(F),z=I.envMap,M=I.envMapRotation;if(z){if(D.envMap.value=z,D.envMapRotation.value.setFromMatrix4(kG.makeRotationFromEuler(M)).transpose(),z.isCubeTexture&&z.isRenderTargetTexture===!1)D.envMapRotation.value.premultiply(qH);D.reflectivity.value=F.reflectivity,D.ior.value=F.ior,D.refractionRatio.value=F.refractionRatio}if(F.lightMap)D.lightMap.value=F.lightMap,D.lightMapIntensity.value=F.lightMapIntensity,$(F.lightMap,D.lightMapTransform);if(F.aoMap)D.aoMap.value=F.aoMap,D.aoMapIntensity.value=F.aoMapIntensity,$(F.aoMap,D.aoMapTransform)}function H(D,F){if(D.diffuse.value.copy(F.color),D.opacity.value=F.opacity,F.map)D.map.value=F.map,$(F.map,D.mapTransform)}function Y(D,F){D.dashSize.value=F.dashSize,D.totalSize.value=F.dashSize+F.gapSize,D.scale.value=F.scale}function X(D,F,I,z){if(D.diffuse.value.copy(F.color),D.opacity.value=F.opacity,D.size.value=F.size*I,D.scale.value=z*0.5,F.map)D.map.value=F.map,$(F.map,D.uvTransform);if(F.alphaMap)D.alphaMap.value=F.alphaMap,$(F.alphaMap,D.alphaMapTransform);if(F.alphaTest>0)D.alphaTest.value=F.alphaTest}function U(D,F){if(D.diffuse.value.copy(F.color),D.opacity.value=F.opacity,D.rotation.value=F.rotation,F.map)D.map.value=F.map,$(F.map,D.mapTransform);if(F.alphaMap)D.alphaMap.value=F.alphaMap,$(F.alphaMap,D.alphaMapTransform);if(F.alphaTest>0)D.alphaTest.value=F.alphaTest}function E(D,F){D.specular.value.copy(F.specular),D.shininess.value=Math.max(F.shininess,0.0001)}function G(D,F){if(F.gradientMap)D.gradientMap.value=F.gradientMap}function N(D,F){if(D.metalness.value=F.metalness,F.metalnessMap)D.metalnessMap.value=F.metalnessMap,$(F.metalnessMap,D.metalnessMapTransform);if(D.roughness.value=F.roughness,F.roughnessMap)D.roughnessMap.value=F.roughnessMap,$(F.roughnessMap,D.roughnessMapTransform);if(F.envMap)D.envMapIntensity.value=F.envMapIntensity}function q(D,F,I){if(D.ior.value=F.ior,F.diffuseRoughness>0){if(D.diffuseRoughness.value=F.diffuseRoughness,F.diffuseRoughnessMap)D.diffuseRoughnessMap.value=F.diffuseRoughnessMap,$(F.diffuseRoughnessMap,D.diffuseRoughnessMapTransform)}if(F.sheen>0){if(D.sheenColor.value.copy(F.sheenColor).multiplyScalar(F.sheen),D.sheenRoughness.value=F.sheenRoughness,F.sheenColorMap)D.sheenColorMap.value=F.sheenColorMap,$(F.sheenColorMap,D.sheenColorMapTransform);if(F.sheenRoughnessMap)D.sheenRoughnessMap.value=F.sheenRoughnessMap,$(F.sheenRoughnessMap,D.sheenRoughnessMapTransform)}if(F.clearcoat>0){if(D.clearcoat.value=F.clearcoat,D.clearcoatRoughness.value=F.clearcoatRoughness,F.clearcoatMap)D.clearcoatMap.value=F.clearcoatMap,$(F.clearcoatMap,D.clearcoatMapTransform);if(F.clearcoatRoughnessMap)D.clearcoatRoughnessMap.value=F.clearcoatRoughnessMap,$(F.clearcoatRoughnessMap,D.clearcoatRoughnessMapTransform);if(F.clearcoatNormalMap){if(D.clearcoatNormalMap.value=F.clearcoatNormalMap,$(F.clearcoatNormalMap,D.clearcoatNormalMapTransform),D.clearcoatNormalScale.value.copy(F.clearcoatNormalScale),F.side===hJ)D.clearcoatNormalScale.value.negate()}}if(F.dispersion>0)D.dispersion.value=F.dispersion;if(F.retroreflectivity>0)D.retroreflectivity.value=F.retroreflectivity;if(F.iridescence>0){if(D.iridescence.value=F.iridescence,D.iridescenceIOR.value=F.iridescenceIOR,D.iridescenceThicknessMinimum.value=F.iridescenceThicknessMinimum,D.iridescenceThicknessMaximum.value=F.iridescenceThicknessMaximum,F.iridescenceMap)D.iridescenceMap.value=F.iridescenceMap,$(F.iridescenceMap,D.iridescenceMapTransform);if(F.iridescenceThicknessMap)D.iridescenceThicknessMap.value=F.iridescenceThicknessMap,$(F.iridescenceThicknessMap,D.iridescenceThicknessMapTransform)}if(F.transmission>0){if(D.transmission.value=F.transmission,D.transmissionSamplerMap.value=I.texture,D.transmissionSamplerSize.value.set(I.width,I.height),F.transmissionMap)D.transmissionMap.value=F.transmissionMap,$(F.transmissionMap,D.transmissionMapTransform);if(D.thickness.value=F.thickness,F.thicknessMap)D.thicknessMap.value=F.thicknessMap,$(F.thicknessMap,D.thicknessMapTransform);D.attenuationDistance.value=F.attenuationDistance,D.attenuationColor.value.copy(F.attenuationColor)}if(F.anisotropy>0){if(D.anisotropyVector.value.set(F.anisotropy*Math.cos(F.anisotropyRotation),F.anisotropy*Math.sin(F.anisotropyRotation)),F.anisotropyMap)D.anisotropyMap.value=F.anisotropyMap,$(F.anisotropyMap,D.anisotropyMapTransform)}if(D.specularIntensity.value=F.specularIntensity,D.specularColor.value.copy(F.specularColor),F.specularColorMap)D.specularColorMap.value=F.specularColorMap,$(F.specularColorMap,D.specularColorMapTransform);if(F.specularIntensityMap)D.specularIntensityMap.value=F.specularIntensityMap,$(F.specularIntensityMap,D.specularIntensityMapTransform)}function R(D,F){if(F.matcap)D.matcap.value=F.matcap}function B(D,F){let I=Q.get(F).light;D.referencePosition.value.setFromMatrixPosition(I.matrixWorld),D.nearDistance.value=I.shadow.camera.near,D.farDistance.value=I.shadow.camera.far}return{refreshFogUniforms:W,refreshMaterialUniforms:Z}}function zG(J,Q,$,W){let Z={},K={};function H(I,z){let M=z.program;W.uniformBlockBinding(I,M,Z[I.id])}function Y(I,z){let M=Z[I.id];if(M===void 0)R(I),M=X(I),Z[I.id]=M,I.addEventListener("dispose",D);let A=z.program;W.updateUBOMapping(I,A);let P=Q.render.frame;if(K[I.id]!==P)U(I),K[I.id]=P}function X(I){let z=J.createBuffer(),M=I.__size,A=I.usage;return J.bindBuffer(J.UNIFORM_BUFFER,z),J.bufferData(J.UNIFORM_BUFFER,M,A),J.bindBuffer(J.UNIFORM_BUFFER,null),z}function U(I){let z=Z[I.id],M=I.uniforms,A=I.__cache;J.bindBuffer(J.UNIFORM_BUFFER,z);for(let P=0,O=M.length;P<O;P++){let k=M[P];if(Array.isArray(k))for(let T=0,p=k.length;T<p;T++)E(k[T],P,T,A);else E(k,P,0,A)}J.bindBuffer(J.UNIFORM_BUFFER,null)}function E(I,z,M,A){if(N(I,z,M,A)===!0){let{__offset:P,value:O}=I;if(Array.isArray(O)){let k=0;for(let T=0;T<O.length;T++){let p=O[T],w=B(p,!0);G(p,I.__data,k),k+=w.storage/Float32Array.BYTES_PER_ELEMENT}}else G(O,I.__data,0);J.bufferSubData(J.UNIFORM_BUFFER,P,I.__data)}}function G(I,z,M){if(typeof I==="number"||typeof I==="boolean")z[M]=I;else if(I.isMatrix3)z[M]=I.elements[0],z[M+1]=I.elements[1],z[M+2]=I.elements[2],z[M+3]=0,z[M+4]=I.elements[3],z[M+5]=I.elements[4],z[M+6]=I.elements[5],z[M+7]=0,z[M+8]=I.elements[6],z[M+9]=I.elements[7],z[M+10]=I.elements[8],z[M+11]=0;else if(ArrayBuffer.isView(I))z.set(I.subarray(0,z.length-M),M);else I.toArray(z,M)}function N(I,z,M,A){let P=I.value,O=z+"_"+M;if(Array.isArray(P)){if(A[O]===void 0)A[O]=[];let k=A[O],T=!1;for(let p=0;p<P.length;p++)if(q(P[p],k,p)===!0)T=!0;return T}return q(P,A,O)}function q(I,z,M){if(z[M]===void 0){if(typeof I==="number"||typeof I==="boolean")z[M]=I;else if(ArrayBuffer.isView(I))z[M]=I.slice();else z[M]=I.clone();return!0}else{let A=z[M];if(typeof I==="number"||typeof I==="boolean"){if(A!==I)return z[M]=I,!0}else if(ArrayBuffer.isView(I))return!0;else if(A.equals(I)===!1)return A.copy(I),!0}return!1}function R(I){let z=I.uniforms,M=0,A=16;for(let O=0,k=z.length;O<k;O++){let T=Array.isArray(z[O])?z[O]:[z[O]];for(let p=0,w=T.length;p<w;p++){let b=T[p],s=Array.isArray(b.value)?b.value:[b.value],C=Array.isArray(z[O])||Array.isArray(b.value),a=M;for(let j=0,c=s.length;j<c;j++){let g=s[j],u=B(g,C),e=M%A,K0=e%u.boundary,h=e+K0;if(M+=K0,h!==0&&A-h<u.storage)M+=A-h;if(j===0)a=M;M+=u.storage}let x=b.type==="int"?Int32Array:b.type==="uint"?Uint32Array:Float32Array;b.__data=new x((M-a)/Float32Array.BYTES_PER_ELEMENT),b.__offset=a}}let P=M%A;if(P>0)M+=A-P;return I.__size=M,I.__cache={},this}function B(I,z){let M={boundary:0,storage:0};if(typeof I==="number"||typeof I==="boolean")M.boundary=4,M.storage=4;else if(I.isVector2)M.boundary=8,M.storage=8;else if(I.isVector3||I.isColor)M.boundary=16,M.storage=12;else if(I.isVector4)M.boundary=16,M.storage=16;else if(I.isMatrix3)M.boundary=16,M.storage=48;else if(I.isMatrix4)M.boundary=16,M.storage=64;else if(I.isTexture)y0("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(I))M.boundary=16,M.storage=I.byteLength;else y0("WebGLRenderer: Unsupported uniform value type.",I);if(z===!0)M.boundary=16,M.storage=Math.ceil(M.storage/16)*16;return M}function D(I){let z=I.target;z.removeEventListener("dispose",D),J.deleteBuffer(Z[z.id]),delete Z[z.id],delete K[z.id]}function F(){for(let I in Z)J.deleteBuffer(Z[I]);Z={},K={}}return{bind:H,update:Y,dispose:F}}var IG=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),R9=null;function AG(){if(R9===null)R9=new b6(IG,16,16,N8,D9),R9.name="DFG_LUT",R9.minFilter=rJ,R9.magFilter=rJ,R9.wrapS=k6,R9.wrapT=k6,R9.generateMipmaps=!1,R9.needsUpdate=!0;return R9}class OW{constructor(J={}){let{canvas:Q=XK(),context:$=null,depth:W=!0,stencil:Z=!1,alpha:K=!1,antialias:H=!1,premultipliedAlpha:Y=!0,preserveDrawingBuffer:X=!1,powerPreference:U="default",failIfMajorPerformanceCaveat:E=!1,reversedDepthBuffer:G=!1,outputBufferType:N=Y9}=J;this.isWebGLRenderer=!0;let q;if($!==null){if(typeof WebGLRenderingContext!=="undefined"&&$ instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");q=$.getContextAttributes().alpha}else q=K;let R=N,B=new Set([tQ,rQ,aQ]),D=new Set([Y9,c9,P7,U8,iQ,oQ]),F=new Uint32Array(4),I=new Int32Array(4),z={textures:[],min:[],max:[],resolution:[]},M=null,A=null,P=[],O=[],k=null;this.domElement=Q,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=F9,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,p=!1,w=null,b=null,s=null,C=null;this._outputColorSpace=T6;let a=0,x=0,j=null,c=-1,g=null,u=new qJ,e=new qJ,K0=null,h=new j0(0),i=0,Q0=Q.width,Z0=Q.height,O0=1,F0=null,b0=null,C0=new qJ(0,0,Q0,Z0),T0=new qJ(0,0,Q0,Z0),l0=!1,S0=new H8,r0=new h6,o0=!1,ZJ=!1,c0=new JJ,t0=new f,YJ=new qJ,FJ={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},LJ=!1;function CJ(){return j===null?O0:1}let y=$;function gJ(V,v){return Q.getContext(V,v)}let $J,BJ,R0,XJ,v0,x0,jJ,_,L,m,W0,$0,X0,E0,o,J0,U0,S,t,r,H0,Y0,D0;try{let V={alpha:!0,depth:W,stencil:Z,antialias:H,premultipliedAlpha:Y,preserveDrawingBuffer:X,powerPreference:U,failIfMajorPerformanceCaveat:E};if("setAttribute"in Q)Q.setAttribute("data-engine",`three.js r${FZ}`);if(Q.addEventListener("webglcontextlost",L0,!1),Q.addEventListener("webglcontextrestored",w0,!1),Q.addEventListener("webglcontextcreationerror",p0,!1),y===null){if(y=gJ("webgl2",V),y===null)if(gJ("webgl2"))throw new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw new Error("THREE.WebGLRenderer: Error creating WebGL context.")}P0()}catch(V){throw Q.removeEventListener("webglcontextlost",L0,!1),Q.removeEventListener("webglcontextrestored",w0,!1),Q.removeEventListener("webglcontextcreationerror",p0,!1),f0("WebGLRenderer: "+V.message),V}function P0(){if($J=new bN(y),$J.init(),H0=new MG(y,$J),BJ=new AN(y,$J,J,H0),R0=new OG(y,$J),BJ.reversedDepthBuffer&&G)R0.buffers.depth.setReversed(!0);b=y.createFramebuffer(),s=y.createFramebuffer(),C=y.createFramebuffer(),XJ=new gN(y),v0=new $G,x0=new RG(y,$J,R0,v0,BJ,H0,XJ),jJ=new fN(T),_=new mY(y),Y0=new zN(y,_),L=new hN(y,_,XJ,Y0),m=new mN(y,L,_,Y0,XJ),S=new pN(y,BJ,x0),o=new _N(v0),W0=new QG(T,jJ,$J,BJ,Y0,o),$0=new BG(T,v0),X0=new ZG,E0=new NG($J),U0=new BN(T,jJ,R0,m,q,Y),J0=new DG(T,m,BJ),D0=new zG(y,XJ,BJ,R0),t=new IN(y,$J,XJ),r=new xN(y,$J,XJ),XJ.programs=W0.programs,T.capabilities=BJ,T.extensions=$J,T.properties=v0,T.renderLists=X0,T.shadowMap=J0,T.state=R0,T.info=XJ}if(R!==Y9)k=new dN(R,Q.width,Q.height,H,W,Z);let _0=new EH(T,y);this.xr=_0,this.getContext=function(){return y},this.getContextAttributes=function(){return y.getContextAttributes()},this.forceContextLoss=function(){let V=$J.get("WEBGL_lose_context");if(V)V.loseContext()},this.forceContextRestore=function(){let V=$J.get("WEBGL_lose_context");if(V)V.restoreContext()},this.getPixelRatio=function(){return O0},this.setPixelRatio=function(V){if(V===void 0)return;O0=V,this.setSize(Q0,Z0,!1)},this.getSize=function(V){return V.set(Q0,Z0)},this.setSize=function(V,v,n=!0){if(_0.isPresenting){y0("WebGLRenderer: Can't change size while VR device is presenting.");return}if(Q0=V,Z0=v,Q.width=Math.floor(V*O0),Q.height=Math.floor(v*O0),n===!0)Q.style.width=V+"px",Q.style.height=v+"px";if(k!==null)k.setSize(Q.width,Q.height);this.setViewport(0,0,V,v)},this.getDrawingBufferSize=function(V){return V.set(Q0*O0,Z0*O0).floor()},this.setDrawingBufferSize=function(V,v,n){Q0=V,Z0=v,O0=n,Q.width=Math.floor(V*n),Q.height=Math.floor(v*n),this.setViewport(0,0,V,v)},this.setEffects=function(V){if(R===Y9){f0("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(V){for(let v=0;v<V.length;v++)if(V[v].isOutputPass===!0){y0("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}k.setEffects(V||[])},this.getCurrentViewport=function(V){return V.copy(u)},this.getViewport=function(V){return V.copy(C0)},this.setViewport=function(V,v,n,l){if(V.isVector4)C0.set(V.x,V.y,V.z,V.w);else C0.set(V,v,n,l);R0.viewport(u.copy(C0).multiplyScalar(CJ()).round())},this.getScissor=function(V){return V.copy(T0)},this.setScissor=function(V,v,n,l){if(V.isVector4)T0.set(V.x,V.y,V.z,V.w);else T0.set(V,v,n,l);R0.scissor(e.copy(T0).multiplyScalar(CJ()).round())},this.getScissorTest=function(){return l0},this.setScissorTest=function(V){R0.setScissorTest(l0=V)},this.setOpaqueSort=function(V){F0=V},this.setTransparentSort=function(V){b0=V},this.getClearColor=function(V){return V.copy(U0.getClearColor())},this.setClearColor=function(){U0.setClearColor(...arguments)},this.getClearAlpha=function(){return U0.getClearAlpha()},this.setClearAlpha=function(){U0.setClearAlpha(...arguments)},this.clear=function(V=!0,v=!0,n=!0){let l=0;if(V){let d=!1;if(j!==null){let q0=j.texture.format;d=B.has(q0)}if(d){let q0=j.texture.type,B0=D.has(q0),N0=U0.getClearColor(),k0=U0.getClearAlpha(),A0=N0.r,g0=N0.g,n0=N0.b;if(B0)F[0]=A0,F[1]=g0,F[2]=n0,F[3]=k0,y.clearBufferuiv(y.COLOR,0,F);else I[0]=A0,I[1]=g0,I[2]=n0,I[3]=k0,y.clearBufferiv(y.COLOR,0,I)}else l|=y.COLOR_BUFFER_BIT}if(v)l|=y.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0);if(n)l|=y.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);if(l!==0)y.clear(l)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(V){V.setRenderer(this),w=V},this.dispose=function(){Q.removeEventListener("webglcontextlost",L0,!1),Q.removeEventListener("webglcontextrestored",w0,!1),Q.removeEventListener("webglcontextcreationerror",p0,!1),U0.dispose(),X0.dispose(),E0.dispose(),x0.dispose(),v0.dispose(),jJ.dispose(),m.dispose(),L.dispose(),Y0.dispose(),D0.dispose(),W0.dispose(),_0.dispose(),_0.removeEventListener("sessionstart",zW),_0.removeEventListener("sessionend",IW),t9.stop()};function L0(V){V.preventDefault(),O7("WebGLRenderer: Context Lost."),p=!0}function w0(){O7("WebGLRenderer: Context Restored."),p=!1;let V=XJ.autoReset,v=J0.enabled,n=J0.autoUpdate,l=J0.needsUpdate,d=J0.type;P0(),XJ.autoReset=V,J0.enabled=v,J0.autoUpdate=n,J0.needsUpdate=l,J0.type=d}function p0(V){f0("WebGLRenderer: A WebGL context could not be created. Reason: ",V.statusMessage)}function V0(V){let v=V.target;v.removeEventListener("dispose",V0),WJ(v)}function WJ(V){zJ(V),v0.remove(V)}function zJ(V){let v=v0.get(V).programs;if(v!==void 0){if(v.forEach(function(n){W0.releaseProgram(n)}),V.isShaderMaterial)W0.releaseShaderCache(V)}}this.renderBufferDirect=function(V,v,n,l,d,q0){if(v===null)v=FJ;let B0=d.isMesh&&d.matrixWorld.determinantAffine()<0,N0=SH(V,v,n,l,d);R0.setMaterial(l,B0);let k0=n.index,A0=1;if(l.wireframe===!0){if(k0=L.getWireframeAttribute(n),k0===void 0)return;A0=2}let g0=n.drawRange,n0=n.attributes.position,z0=g0.start*A0,s0=(g0.start+g0.count)*A0;if(q0!==null)z0=Math.max(z0,q0.start*A0),s0=Math.min(s0,(q0.start+q0.count)*A0);if(k0!==null)z0=Math.max(z0,0),s0=Math.min(s0,k0.count);else if(n0!==void 0&&n0!==null)z0=Math.max(z0,0),s0=Math.min(s0,n0.count);let OJ=s0-z0;if(OJ<0||OJ===1/0)return;Y0.setup(d,l,N0,n,k0);let UJ,KJ=t;if(k0!==null)UJ=_.get(k0),KJ=r,KJ.setIndex(UJ);if(d.isMesh)if(l.wireframe===!0)R0.setLineWidth(l.wireframeLinewidth*CJ()),KJ.setMode(y.LINES);else KJ.setMode(y.TRIANGLES);else if(d.isLine){let vJ=l.linewidth;if(vJ===void 0)vJ=1;if(R0.setLineWidth(vJ*CJ()),d.isLineSegments)KJ.setMode(y.LINES);else if(d.isLineLoop)KJ.setMode(y.LINE_LOOP);else KJ.setMode(y.LINE_STRIP)}else if(d.isPoints)KJ.setMode(y.POINTS);else if(d.isSprite)KJ.setMode(y.TRIANGLES);if(d.isBatchedMesh)if(!$J.get("WEBGL_multi_draw")){let{_multiDrawStarts:vJ,_multiDrawCounts:I0,_multiDrawCount:pJ}=d,e0=k0?_.get(k0).bytesPerElement:1,e9=v0.get(l).currentProgram.getUniforms();for(let yJ=0;yJ<pJ;yJ++)e9.setValue(y,"_gl_DrawID",yJ),KJ.render(vJ[yJ]/e0,I0[yJ])}else KJ.renderMultiDraw(d._multiDrawStarts,d._multiDrawCounts,d._multiDrawCount);else if(d.isInstancedMesh)KJ.renderInstances(z0,OJ,d.count);else if(n.isInstancedBufferGeometry){let vJ=n._maxInstanceCount!==void 0?n._maxInstanceCount:1/0,I0=Math.min(n.instanceCount,vJ);KJ.renderInstances(z0,OJ,I0)}else KJ.render(z0,OJ)};function V9(V,v,n,l){if(w!==null&&V.isNodeMaterial)w.setObject(l,V);if(o0===!0)o.setState(V,n,!1);if(V.transparent===!0&&V.side===PJ&&V.forceSinglePass===!1)V.side=hJ,V.needsUpdate=!0,$7(V,v,l),V.side=l8,V.needsUpdate=!0,$7(V,v,l),V.side=PJ;else $7(V,v,l)}this.compile=function(V,v,n=null){if(n===null)n=V;if(w!==null)w.renderStart(V,v,n);if(A=E0.get(n),A.init(v),O.push(A),n.traverseVisible(function(d){if(d.isLight&&d.layers.test(v.layers)){if(A.pushLight(d),d.castShadow)A.pushShadow(d)}}),V!==n)V.traverseVisible(function(d){if(d.isLight&&d.layers.test(v.layers)){if(A.pushLight(d),d.castShadow)A.pushShadow(d)}});if(A.setupLights(),w!==null)w.updateLights(A.state.lightsArray);if(ZJ=this.localClippingEnabled,o0=o.init(this.clippingPlanes,ZJ),o0===!0)o.setGlobalState(this.clippingPlanes,v);if(w!==null)J0.render(A.state.shadowsArray,n,v);let l=new Set;if(V.traverse(function(d){if(!(d.isMesh||d.isPoints||d.isLine||d.isSprite))return;let q0=d.material;if(q0)if(Array.isArray(q0))for(let B0=0;B0<q0.length;B0++){let N0=q0[B0];V9(N0,n,v,d),l.add(N0)}else V9(q0,n,v,d),l.add(q0)}),A=O.pop(),w!==null)w.renderEnd();return l},this.compileAsync=function(V,v,n=null){let l=this.compile(V,v,n);return new Promise((d)=>{function q0(){if(l.forEach(function(B0){let k0=v0.get(B0).currentProgram;if(k0===void 0||k0.isReady())l.delete(B0)}),l.size===0){d(V);return}setTimeout(q0,10)}if($J.get("KHR_parallel_shader_compile")!==null)q0();else setTimeout(q0,10)})};let HQ=null;function TH(V){if(HQ)HQ(V)}function zW(){t9.stop()}function IW(){t9.start()}let t9=new aK;if(t9.setAnimationLoop(TH),typeof self!=="undefined")t9.setContext(self);this.setAnimationLoop=function(V){HQ=V,_0.setAnimationLoop(V),V===null?t9.stop():t9.start()},_0.addEventListener("sessionstart",zW),_0.addEventListener("sessionend",IW),this.render=function(V,v){if(v!==void 0&&v.isCamera!==!0){f0("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(p===!0)return;if(w!==null)w.renderStart(V,v);let n=_0.enabled===!0&&_0.isPresenting===!0,l=k!==null&&(j===null||n)&&k.begin(T,j);if(V.matrixWorldAutoUpdate===!0)V.updateMatrixWorld();if(v.parent===null&&v.matrixWorldAutoUpdate===!0)v.updateMatrixWorld();if(_0.enabled===!0&&_0.isPresenting===!0&&(k===null||k.isCompositing()===!1)){if(_0.cameraAutoUpdate===!0)_0.updateCamera(v);v=_0.getCamera()}if(V.isScene===!0)V.onBeforeRender(T,V,v,j);if(A=E0.get(V,O.length),A.init(v),A.state.textureUnits=x0.getTextureUnits(),O.push(A),c0.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse),v.isArrayCamera)r0.setFromArrayCamera(v);else S0.setFromProjectionMatrix(c0,b$,v.reversedDepth);if(ZJ=this.localClippingEnabled,o0=o.init(this.clippingPlanes,ZJ),M=X0.get(V,P.length),M.init(),P.push(M),this.info.render.frame++,_0.enabled===!0&&_0.isPresenting===!0){let B0=T.xr.getDepthSensingMesh();if(B0!==null)YQ(B0,v,-1/0,T.sortObjects)}if(YQ(V,v,0,T.sortObjects),M.finish(),w!==null)w.updateLights(A.state.lightsArray);if(T.sortObjects===!0)M.sort(F0,b0);if(LJ=_0.enabled===!1||_0.isPresenting===!1||_0.hasDepthSensing()===!1,LJ)U0.addToRenderList(M,V);if(this.info.autoReset===!0)this.info.reset();if(o0===!0)o.beginShadows();let d=A.state.shadowsArray;if(J0.render(d,V,v),o0===!0)o.endShadows();if((l&&k.hasRenderPass())===!1){let{opaque:B0,transmissive:N0}=M;if(A.setupLights(),v.isArrayCamera){let k0=v.cameras;if(N0.length>0)for(let A0=0,g0=k0.length;A0<g0;A0++){let n0=k0[A0];_W(B0,N0,V,n0)}if(LJ)U0.render(V);for(let A0=0,g0=k0.length;A0<g0;A0++){let n0=k0[A0];AW(M,V,n0,n0.viewport)}}else{if(N0.length>0)_W(B0,N0,V,v);if(LJ)U0.render(V);AW(M,V,v)}}if(j!==null&&x===0)x0.updateMultisampleRenderTarget(j),x0.updateRenderTargetMipmap(j);if(l)k.end(T);if(V.isScene===!0)V.onAfterRender(T,V,v);if(Y0.resetDefaultState(),c=-1,g=null,O.pop(),O.length>0){if(A=O[O.length-1],x0.setTextureUnits(A.state.textureUnits),o0===!0)o.setGlobalState(T.clippingPlanes,A.state.camera)}else A=null;if(P.pop(),P.length>0)M=P[P.length-1];else M=null;if(w!==null)w.renderEnd()};function YQ(V,v,n,l){if(V.visible===!1)return;if(V.layers.test(v.layers)){if(V.isGroup)n=V.renderOrder;else if(V.isLOD){if(V.autoUpdate===!0)V.update(v)}else if(V.isLight){if(A.pushLight(V),V.castShadow)A.pushShadow(V)}else if(V.isSprite){let B0=v.isArrayCamera?r0:S0;if(!V.frustumCulled||V.intersectsFrustum(B0)){if(l)YJ.setFromMatrixPosition(V.matrixWorld).applyMatrix4(c0);let N0=m.update(V),k0=V.material;if(k0.visible)M.push(V,N0,k0,n,YJ.z,null,v)}}else if(V.isMesh||V.isLine||V.isPoints){let B0=v.isArrayCamera?r0:S0;if(!V.frustumCulled||V.intersectsFrustum(B0)){let N0=m.update(V),k0=V.material;if(l){if(V.boundingSphere!==void 0){if(V.boundingSphere===null)V.computeBoundingSphere();YJ.copy(V.boundingSphere.center)}else{if(N0.boundingSphere===null)N0.computeBoundingSphere();YJ.copy(N0.boundingSphere.center)}YJ.applyMatrix4(V.matrixWorld).applyMatrix4(c0)}if(Array.isArray(k0)){let A0=N0.groups;for(let g0=0,n0=A0.length;g0<n0;g0++){let z0=A0[g0],s0=k0[z0.materialIndex];if(s0&&s0.visible)M.push(V,N0,s0,n,YJ.z,z0,v)}}else if(k0.visible)M.push(V,N0,k0,n,YJ.z,null,v)}}}let q0=V.children;for(let B0=0,N0=q0.length;B0<N0;B0++)YQ(q0[B0],v,n,l)}function AW(V,v,n,l){let{opaque:d,transmissive:q0,transparent:B0}=V;if(A.setupLightsView(n),o0===!0)o.setGlobalState(T.clippingPlanes,n);if(l)R0.viewport(u.copy(l));if(d.length>0)m7(d,v,n);if(q0.length>0)m7(q0,v,n);if(B0.length>0)m7(B0,v,n);R0.buffers.depth.setTest(!0),R0.buffers.depth.setMask(!0),R0.buffers.color.setMask(!0),R0.setPolygonOffset(!1)}function _W(V,v,n,l){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[l.id]===void 0){let z0=$J.has("EXT_color_buffer_half_float")||$J.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[l.id]=new tJ(1,1,{generateMipmaps:!0,type:z0?D9:Y9,minFilter:u9,samples:Math.max(4,BJ.samples),stencilBuffer:Z,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:i0.workingColorSpace})}let q0=A.state.transmissionRenderTarget[l.id],B0=l.viewport||u;q0.setSize(B0.z*T.transmissionResolutionScale,B0.w*T.transmissionResolutionScale);let N0=T.getRenderTarget(),k0=T.getActiveCubeFace(),A0=T.getActiveMipmapLevel();if(T.setRenderTarget(q0),T.getClearColor(h),i=T.getClearAlpha(),i<1)T.setClearColor(16777215,0.5);if(T.clear(),LJ)U0.render(n);let g0=T.toneMapping;T.toneMapping=F9;let n0=l.viewport;if(l.viewport!==void 0)l.viewport=void 0;if(A.setupLightsView(l),o0===!0)o.setGlobalState(T.clippingPlanes,l);if(m7(V,n,l),x0.updateMultisampleRenderTarget(q0),x0.updateRenderTargetMipmap(q0),$J.has("WEBGL_multisampled_render_to_texture")===!1){let z0=!1;for(let s0=0,OJ=v.length;s0<OJ;s0++){let UJ=v[s0],{object:KJ,geometry:vJ,material:I0,group:pJ}=UJ;if(I0.side===PJ&&KJ.layers.test(l.layers)){let e0=I0.side;I0.side=hJ,I0.needsUpdate=!0,PW(KJ,n,l,vJ,I0,pJ),I0.side=e0,I0.needsUpdate=!0,z0=!0}}if(z0===!0)x0.updateMultisampleRenderTarget(q0),x0.updateRenderTargetMipmap(q0)}if(T.setRenderTarget(N0,k0,A0),T.setClearColor(h,i),n0!==void 0)l.viewport=n0;T.toneMapping=g0}function m7(V,v,n){let l=v.isScene===!0?v.overrideMaterial:null;for(let d=0,q0=V.length;d<q0;d++){let B0=V[d],{object:N0,geometry:k0,group:A0}=B0,g0=B0.material;if(g0.allowOverride===!0&&l!==null)g0=l;if(N0.layers.test(n.layers))PW(N0,v,n,k0,g0,A0)}}function PW(V,v,n,l,d,q0){if(w!==null&&d.isNodeMaterial)w.setObject(V,d);if(V.onBeforeRender(T,v,n,l,d,q0),V.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,V.matrixWorld),V.normalMatrix.getNormalMatrix(V.modelViewMatrix),d.onBeforeRender(T,v,n,l,V,q0),d.transparent===!0&&d.side===PJ&&d.forceSinglePass===!1)d.side=hJ,d.needsUpdate=!0,T.renderBufferDirect(n,v,l,d,V,q0),d.side=l8,d.needsUpdate=!0,T.renderBufferDirect(n,v,l,d,V,q0),d.side=PJ;else T.renderBufferDirect(n,v,l,d,V,q0);V.onAfterRender(T,v,n,l,d,q0)}function CW(V){let v=0;for(let n of V)if(n.texture!==null)v++;return v}function $7(V,v,n){if(v.isScene!==!0)v=FJ;let l=v0.get(V),d=A.state.lights,q0=A.state.shadowsArray,B0=d.state.version,N0=W0.getParameters(V,d.state,q0,v,n,A.state.lightProbeGridArray),k0=W0.getProgramCacheKey(N0),A0=l.programs;l.environment=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?v.environment:null,l.fog=v.fog;let g0=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap;if(l.envMap=jJ.get(V.envMap||l.environment,g0),l.envMapRotation=l.environment!==null&&V.envMap===null?v.environmentRotation:V.envMapRotation,A0===void 0)V.addEventListener("dispose",V0),A0=new Map,l.programs=A0,l.programVariants=new Map;let n0=A0.get(k0);if(n0!==void 0){if(l.currentProgram===n0&&l.lightsStateVersion===B0)return wW(V,N0),n0}else{if(N0.uniforms=W0.getUniforms(V),w!==null&&V.isNodeMaterial)w.build(V,n,N0);V.onBeforeCompile(N0,T),n0=W0.acquireProgram(N0,k0),A0.set(k0,n0),l.uniforms=N0.uniforms}let z0=l.uniforms;if(!V.isShaderMaterial&&!V.isRawShaderMaterial||V.clipping===!0)z0.clippingPlanes=o.uniform;if(wW(V,N0),l.needsLights=vH(V),l.lightsStateVersion=B0,l.needsLights)z0.ambientLightColor.value=d.state.ambient,z0.lightProbe.value=d.state.probe,z0.sunLights.value=d.state.sun,z0.sunLightShadows.value=d.state.sunShadow,z0.directionalLights.value=d.state.directional,z0.directionalLightShadows.value=d.state.directionalShadow,z0.spotLights.value=d.state.spot,z0.spotLightShadows.value=d.state.spotShadow,z0.rectAreaLights.value=d.state.rectArea,z0.ltc_1.value=d.state.rectAreaLTC1,z0.ltc_2.value=d.state.rectAreaLTC2,z0.pointLights.value=d.state.point,z0.pointLightShadows.value=d.state.pointShadow,z0.hemisphereLights.value=d.state.hemi,z0.sunShadowMatrix.value=d.state.sunShadowMatrix,z0.sunShadowCascade.value=d.state.sunShadowCascade,z0.directionalShadowMatrix.value=d.state.directionalShadowMatrix,z0.spotLightMatrix.value=d.state.spotLightMatrix,z0.spotLightMap.value=d.state.spotLightMap,z0.pointShadowMatrix.value=d.state.pointShadowMatrix;return l.numLightProbeGrids=CW(A.state.lightProbeGridArray),l.currentProgram=n0,l.uniformsList=null,n0}function wH(V,v,n,l,d){let q0=v0.get(V),B0=q0.currentProgram.id+","+l+","+d,N0=q0.programVariants.get(B0);if(N0===void 0)N0=$7(V,v,n),q0.programVariants.set(B0,N0);else q0.currentProgram=N0,q0.uniformsList=null,q0.outputColorSpace=l,q0.toneMapping=d;return N0}function TW(V){if(V.uniformsList===null){let v=V.currentProgram.getUniforms();V.uniformsList=x7.seqWithValue(v.seq,V.uniforms)}return V.uniformsList}function wW(V,v){let n=v0.get(V);n.outputColorSpace=v.outputColorSpace,n.batching=v.batching,n.batchingColor=v.batchingColor,n.instancing=v.instancing,n.instancingColor=v.instancingColor,n.instancingMorph=v.instancingMorph,n.skinning=v.skinning,n.morphTargets=v.morphTargets,n.morphNormals=v.morphNormals,n.morphColors=v.morphColors,n.morphTargetsCount=v.morphTargetsCount,n.numClippingPlanes=v.numClippingPlanes,n.numIntersection=v.numClipIntersection,n.vertexAlphas=v.vertexAlphas,n.vertexTangents=v.vertexTangents,n.toneMapping=v.toneMapping}function SH(V,v,n,l,d){if(v.isScene!==!0)v=FJ;x0.resetTextureUnits();let q0=v.fog,B0=l.isMeshStandardMaterial||l.isMeshLambertMaterial||l.isMeshPhongMaterial?v.environment:null,N0=j===null?T.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:i0.workingColorSpace,k0=l.isMeshStandardMaterial||l.isMeshLambertMaterial&&!l.envMap||l.isMeshPhongMaterial&&!l.envMap,A0=jJ.get(l.envMap||B0,k0),g0=l.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,n0=!!n.attributes.tangent&&(!!l.normalMap||l.anisotropy>0),z0=!!n.morphAttributes.position,s0=!!n.morphAttributes.normal,OJ=!!n.morphAttributes.color,UJ=F9;if(l.toneMapped){if(j===null||j.isXRRenderTarget===!0)UJ=T.toneMapping}let KJ=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,vJ=KJ!==void 0?KJ.length:0,I0=v0.get(l),pJ=A.state.lights;if(o0===!0){if(ZJ===!0||V!==g){let GJ=V===g&&l.id===c;o.setState(l,V,GJ)}}let e0=!1,e9=!1;if(l.version===I0.__version){if(I0.needsLights&&I0.lightsStateVersion!==pJ.state.version)e0=!0;else if(d.isBatchedMesh&&I0.batching===!1)e0=!0;else if(!d.isBatchedMesh&&I0.batching===!0)e0=!0;else if(d.isBatchedMesh&&I0.batchingColor===!0&&d._colorsTexture===null)e0=!0;else if(d.isBatchedMesh&&I0.batchingColor===!1&&d._colorsTexture!==null)e0=!0;else if(d.isInstancedMesh&&I0.instancing===!1)e0=!0;else if(!d.isInstancedMesh&&I0.instancing===!0)e0=!0;else if(d.isSkinnedMesh&&I0.skinning===!1)e0=!0;else if(!d.isSkinnedMesh&&I0.skinning===!0)e0=!0;else if(d.isInstancedMesh&&I0.instancingColor===!0&&d.instanceColor===null)e0=!0;else if(d.isInstancedMesh&&I0.instancingColor===!1&&d.instanceColor!==null)e0=!0;else if(d.isInstancedMesh&&I0.instancingMorph===!0&&d.morphTexture===null)e0=!0;else if(d.isInstancedMesh&&I0.instancingMorph===!1&&d.morphTexture!==null)e0=!0;else if(I0.envMap!==A0)e0=!0;else if(l.fog===!0&&I0.fog!==q0)e0=!0;else if(I0.numClippingPlanes!==void 0&&(I0.numClippingPlanes!==o.numPlanes||I0.numIntersection!==o.numIntersection))e0=!0;else if(I0.vertexAlphas!==g0)e0=!0;else if(I0.vertexTangents!==n0)e0=!0;else if(I0.morphTargets!==z0)e0=!0;else if(I0.morphNormals!==s0)e0=!0;else if(I0.morphColors!==OJ)e0=!0;else if(I0.morphTargetsCount!==vJ)e0=!0;else if(I0.numLightProbeGrids!==CW(A.state.lightProbeGridArray))e0=!0;else if(I0.outputColorSpace!==N0||I0.toneMapping!==UJ)e9=!0}else e0=!0,I0.__version=l.version;let yJ=I0.currentProgram;if(e0===!0||e9===!0){if(yJ=e9===!0?wH(l,v,d,N0,UJ):$7(l,v,d),w&&l.isNodeMaterial)w.onUpdateProgram(l,yJ,I0)}let l7=!1,h9=!1,J8=!1,a0=yJ.getUniforms(),TJ=I0.uniforms;if(R0.useProgram(yJ.program))l7=!0,h9=!0,J8=!0;if(l.id!==c)c=l.id,h9=!0;if(l7||g!==V){if(R0.buffers.depth.getReversed()&&V.reversedDepth!==!0)V._reversedDepth=!0,V.updateProjectionMatrix();a0.setValue(y,"projectionMatrix",V.projectionMatrix),a0.setValue(y,"viewMatrix",V.matrixWorldInverse);let IJ=a0.map.cameraPosition;if(IJ!==void 0)IJ.setValue(y,t0.setFromMatrixPosition(V.matrixWorld));if(BJ.logarithmicDepthBuffer)a0.setValue(y,"logDepthBufFC",2/(Math.log(V.far+1)/Math.LN2));if(l.isMeshPhongMaterial||l.isMeshToonMaterial||l.isMeshLambertMaterial||l.isMeshBasicMaterial||l.isMeshStandardMaterial||l.isShaderMaterial)a0.setValue(y,"isOrthographic",V.isOrthographicCamera===!0);if(g!==V)g=V,h9=!0,J8=!0}if(I0.needsLights){if(pJ.state.sunShadowMap.length>0)a0.setValue(y,"sunShadowMap",pJ.state.sunShadowMap,x0);if(pJ.state.directionalShadowMap.length>0)a0.setValue(y,"directionalShadowMap",pJ.state.directionalShadowMap,x0);if(pJ.state.spotShadowMap.length>0)a0.setValue(y,"spotShadowMap",pJ.state.spotShadowMap,x0);if(pJ.state.pointShadowMap.length>0)a0.setValue(y,"pointShadowMap",pJ.state.pointShadowMap,x0)}if(d.isSkinnedMesh){a0.setOptional(y,d,"bindMatrix"),a0.setOptional(y,d,"bindMatrixInverse");let GJ=d.skeleton;if(GJ){if(GJ.boneTexture===null)GJ.computeBoneTexture();a0.setValue(y,"boneTexture",GJ.boneTexture,x0)}}if(d.isBatchedMesh){if(a0.setOptional(y,d,"batchingTexture"),a0.setValue(y,"batchingTexture",d._matricesTexture,x0),a0.setOptional(y,d,"batchingIdTexture"),a0.setValue(y,"batchingIdTexture",d._indirectTexture,x0),a0.setOptional(y,d,"batchingColorTexture"),d._colorsTexture!==null)a0.setValue(y,"batchingColorTexture",d._colorsTexture,x0)}let $9=n.morphAttributes;if($9.position!==void 0||$9.normal!==void 0||$9.color!==void 0)S.update(d,n,yJ);if(h9||I0.receiveShadow!==d.receiveShadow)I0.receiveShadow=d.receiveShadow,a0.setValue(y,"receiveShadow",d.receiveShadow);if((l.isMeshStandardMaterial||l.isMeshLambertMaterial||l.isMeshPhongMaterial)&&l.envMap===null&&v.environment!==null)TJ.envMapIntensity.value=v.environmentIntensity;if(TJ.dfgLUT!==void 0)TJ.dfgLUT.value=AG();if(h9){if(a0.setValue(y,"toneMappingExposure",T.toneMappingExposure),I0.needsLights)jH(TJ,J8);if(q0&&l.fog===!0)$0.refreshFogUniforms(TJ,q0);if($0.refreshMaterialUniforms(TJ,l,O0,Z0,A.state.transmissionRenderTarget[V.id]),I0.needsLights&&I0.numLightProbeGrids>0){let GJ=z,IJ=0;for(let k9 of A.state.lightProbeGridArray){if(k9.texture===null)continue;GJ.textures[IJ]=k9.texture,GJ.min[IJ]=k9.boundingBox.min,GJ.max[IJ]=k9.boundingBox.max,GJ.resolution[IJ]=k9.resolution,IJ++}for(let k9 in GJ)GJ[k9].length=IJ;TJ.probesSH.value=GJ.textures,TJ.probesMin.value=GJ.min,TJ.probesMax.value=GJ.max,TJ.probesResolution.value=GJ.resolution}x7.upload(y,TW(I0),TJ,x0)}if(l.isShaderMaterial&&l.uniformsNeedUpdate===!0)x7.upload(y,TW(I0),TJ,x0),l.uniformsNeedUpdate=!1;if(l.isSpriteMaterial)a0.setValue(y,"center",d.center);if(a0.setValue(y,"modelViewMatrix",d.modelViewMatrix),a0.setValue(y,"normalMatrix",d.normalMatrix),a0.setValue(y,"modelMatrix",d.matrixWorld),l.uniformsGroups!==void 0){let GJ=l.uniformsGroups;for(let IJ=0,k9=GJ.length;IJ<k9;IJ++){let jW=GJ[IJ];D0.update(jW,yJ),D0.bind(jW,yJ)}}return yJ}function jH(V,v){V.ambientLightColor.needsUpdate=v,V.lightProbe.needsUpdate=v,V.sunLights.needsUpdate=v,V.sunLightShadows.needsUpdate=v,V.directionalLights.needsUpdate=v,V.directionalLightShadows.needsUpdate=v,V.pointLights.needsUpdate=v,V.pointLightShadows.needsUpdate=v,V.spotLights.needsUpdate=v,V.spotLightShadows.needsUpdate=v,V.rectAreaLights.needsUpdate=v,V.hemisphereLights.needsUpdate=v}function vH(V){return V.isMeshLambertMaterial||V.isMeshToonMaterial||V.isMeshPhongMaterial||V.isMeshStandardMaterial||V.isShadowMaterial||V.isShaderMaterial&&V.lights===!0}this.getActiveCubeFace=function(){return a},this.getActiveMipmapLevel=function(){return x},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(V,v,n){let l=v0.get(V);if(l.__autoAllocateDepthBuffer=V.resolveDepthBuffer===!1,l.__autoAllocateDepthBuffer===!1)l.__useRenderToTexture=!1;v0.get(V.texture).__webglTexture=v,v0.get(V.depthTexture).__webglTexture=l.__autoAllocateDepthBuffer?void 0:n,l.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(V,v){let n=v0.get(V);n.__webglFramebuffer=v,n.__useDefaultFramebuffer=v===void 0},this.setRenderTarget=function(V,v=0,n=0){j=V,a=v,x=n;let l=null,d=!1,q0=!1;if(V){let N0=v0.get(V);if(N0.__useDefaultFramebuffer!==void 0){R0.bindFramebuffer(y.FRAMEBUFFER,N0.__webglFramebuffer),u.copy(V.viewport),e.copy(V.scissor),K0=V.scissorTest,R0.viewport(u),R0.scissor(e),R0.setScissorTest(K0),c=-1;return}else if(N0.__webglFramebuffer===void 0)x0.setupRenderTarget(V);else if(N0.__hasExternalTextures)x0.rebindTextures(V,v0.get(V.texture).__webglTexture,v0.get(V.depthTexture).__webglTexture);else if(V.depthBuffer){let g0=V.depthTexture;if(N0.__boundDepthTexture!==g0){if(g0!==null&&v0.has(g0)&&(V.width!==g0.image.width||V.height!==g0.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");x0.setupDepthRenderbuffer(V)}}let k0=V.texture;if(k0.isData3DTexture||k0.isDataArrayTexture||k0.isCompressedArrayTexture)q0=!0;let A0=v0.get(V).__webglFramebuffer;if(V.isWebGLCubeRenderTarget){if(Array.isArray(A0[v]))l=A0[v][n];else l=A0[v];d=!0}else if(V.samples>0&&x0.useMultisampledRTT(V)===!1)l=v0.get(V).__webglMultisampledFramebuffer;else if(Array.isArray(A0))l=A0[n];else l=A0;u.copy(V.viewport),e.copy(V.scissor),K0=V.scissorTest}else u.copy(C0).multiplyScalar(O0).floor(),e.copy(T0).multiplyScalar(O0).floor(),K0=l0;if(n!==0)l=b;if(R0.bindFramebuffer(y.FRAMEBUFFER,l))R0.drawBuffers(V,l);if(R0.viewport(u),R0.scissor(e),R0.setScissorTest(K0),d){let N0=v0.get(V.texture);y.framebufferTexture2D(y.FRAMEBUFFER,y.COLOR_ATTACHMENT0,y.TEXTURE_CUBE_MAP_POSITIVE_X+v,N0.__webglTexture,n)}else if(q0){let N0=v;for(let k0=0;k0<V.textures.length;k0++){let A0=v0.get(V.textures[k0]);y.framebufferTextureLayer(y.FRAMEBUFFER,y.COLOR_ATTACHMENT0+k0,A0.__webglTexture,n,N0)}}else if(V!==null&&n!==0){let N0=v0.get(V.texture);y.framebufferTexture2D(y.FRAMEBUFFER,y.COLOR_ATTACHMENT0,y.TEXTURE_2D,N0.__webglTexture,n)}c=-1};function SW(V){let v=v0.get(V);if(v.__readFormat!==V.format||v.__readType!==V.type)v.__readFormat=V.format,v.__readType=V.type,v.__formatReadable=BJ.textureFormatReadable(V.format),v.__typeReadable=BJ.textureTypeReadable(V.type);return v}if(this.readRenderTargetPixels=function(V,v,n,l,d,q0,B0,N0=0){if(!(V&&V.isWebGLRenderTarget)){f0("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let k0=v0.get(V).__webglFramebuffer;if(V.isWebGLCubeRenderTarget&&B0!==void 0){if(k0=k0[B0],Array.isArray(k0))k0=k0[0]}if(k0){R0.bindFramebuffer(y.FRAMEBUFFER,k0);try{let A0=V.textures[N0],g0=A0.format,n0=A0.type;if(V.textures.length>1)y.readBuffer(y.COLOR_ATTACHMENT0+N0);let z0=SW(A0);if(z0.__formatReadable===!1){f0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(z0.__typeReadable===!1){f0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(v>=0&&v<=V.width-l&&(n>=0&&n<=V.height-d))y.readPixels(v,n,l,d,H0.convert(g0),H0.convert(n0),q0)}finally{let A0=j!==null?v0.get(j).__webglFramebuffer:null;R0.bindFramebuffer(y.FRAMEBUFFER,A0)}}},this.readRenderTargetPixelsAsync=async function(V,v,n,l,d,q0,B0,N0=0){if(!(V&&V.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let k0=v0.get(V).__webglFramebuffer;if(V.isWebGLCubeRenderTarget&&B0!==void 0){if(k0=k0[B0],Array.isArray(k0))k0=k0[0]}if(k0)if(v>=0&&v<=V.width-l&&(n>=0&&n<=V.height-d)){R0.bindFramebuffer(y.FRAMEBUFFER,k0);let A0=V.textures[N0],g0=A0.format,n0=A0.type;if(V.textures.length>1)y.readBuffer(y.COLOR_ATTACHMENT0+N0);let z0=SW(A0);if(z0.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(z0.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let s0=y.createBuffer();y.bindBuffer(y.PIXEL_PACK_BUFFER,s0),y.bufferData(y.PIXEL_PACK_BUFFER,q0.byteLength,y.STREAM_READ),y.readPixels(v,n,l,d,H0.convert(g0),H0.convert(n0),0),y.bindBuffer(y.PIXEL_PACK_BUFFER,null);let OJ=j!==null?v0.get(j).__webglFramebuffer:null;R0.bindFramebuffer(y.FRAMEBUFFER,OJ);let UJ=y.fenceSync(y.SYNC_GPU_COMMANDS_COMPLETE,0);return y.flush(),await NK(y,UJ,4),y.bindBuffer(y.PIXEL_PACK_BUFFER,s0),y.getBufferSubData(y.PIXEL_PACK_BUFFER,0,q0),y.bindBuffer(y.PIXEL_PACK_BUFFER,null),y.deleteBuffer(s0),y.deleteSync(UJ),q0}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(V,v=null,n=0){let l=Math.pow(2,-n),d=Math.floor(V.image.width*l),q0=Math.floor(V.image.height*l),B0=v!==null?v.x:0,N0=v!==null?v.y:0;x0.setTexture2D(V,0),y.copyTexSubImage2D(y.TEXTURE_2D,n,0,0,B0,N0,d,q0),R0.unbindTexture()},this.copyTextureToTexture=function(V,v,n=null,l=null,d=0,q0=0){let B0,N0,k0,A0,g0,n0,z0,s0,OJ,UJ=V.isCompressedTexture?V.mipmaps[q0]:V.image;if(n!==null)B0=n.max.x-n.min.x,N0=n.max.y-n.min.y,k0=n.isBox3?n.max.z-n.min.z:1,A0=n.min.x,g0=n.min.y,n0=n.isBox3?n.min.z:0;else{let a0=Math.pow(2,-d);if(B0=Math.floor(UJ.width*a0),N0=Math.floor(UJ.height*a0),V.isDataArrayTexture)k0=UJ.depth;else if(V.isData3DTexture)k0=Math.floor(UJ.depth*a0);else k0=1;A0=0,g0=0,n0=0}if(l!==null)z0=l.x,s0=l.y,OJ=l.z;else z0=0,s0=0,OJ=0;let KJ=H0.convert(v.format),vJ=H0.convert(v.type),I0;if(v.isData3DTexture)x0.setTexture3D(v,0),I0=y.TEXTURE_3D;else if(v.isDataArrayTexture||v.isCompressedArrayTexture)x0.setTexture2DArray(v,0),I0=y.TEXTURE_2D_ARRAY;else x0.setTexture2D(v,0),I0=y.TEXTURE_2D;R0.activeTexture(y.TEXTURE0),R0.pixelStorei(y.UNPACK_FLIP_Y_WEBGL,v.flipY),R0.pixelStorei(y.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),R0.pixelStorei(y.UNPACK_ALIGNMENT,v.unpackAlignment);let pJ=R0.getParameter(y.UNPACK_ROW_LENGTH),e0=R0.getParameter(y.UNPACK_IMAGE_HEIGHT),e9=R0.getParameter(y.UNPACK_SKIP_PIXELS),yJ=R0.getParameter(y.UNPACK_SKIP_ROWS),l7=R0.getParameter(y.UNPACK_SKIP_IMAGES);R0.pixelStorei(y.UNPACK_ROW_LENGTH,UJ.width),R0.pixelStorei(y.UNPACK_IMAGE_HEIGHT,UJ.height),R0.pixelStorei(y.UNPACK_SKIP_PIXELS,A0),R0.pixelStorei(y.UNPACK_SKIP_ROWS,g0),R0.pixelStorei(y.UNPACK_SKIP_IMAGES,n0);let h9=V.isDataArrayTexture||V.isData3DTexture,J8=v.isDataArrayTexture||v.isData3DTexture;if(V.isDepthTexture){let a0=v0.get(V),TJ=v0.get(v),$9=v0.get(a0.__renderTarget),GJ=v0.get(TJ.__renderTarget);R0.bindFramebuffer(y.READ_FRAMEBUFFER,$9.__webglFramebuffer),R0.bindFramebuffer(y.DRAW_FRAMEBUFFER,GJ.__webglFramebuffer);for(let IJ=0;IJ<k0;IJ++){if(h9)y.framebufferTextureLayer(y.READ_FRAMEBUFFER,y.COLOR_ATTACHMENT0,v0.get(V).__webglTexture,d,n0+IJ),y.framebufferTextureLayer(y.DRAW_FRAMEBUFFER,y.COLOR_ATTACHMENT0,v0.get(v).__webglTexture,q0,OJ+IJ);y.blitFramebuffer(A0,g0,A0+B0,g0+N0,z0,s0,z0+B0,s0+N0,y.DEPTH_BUFFER_BIT,y.NEAREST)}R0.bindFramebuffer(y.READ_FRAMEBUFFER,null),R0.bindFramebuffer(y.DRAW_FRAMEBUFFER,null)}else if(d!==0||V.isRenderTargetTexture||v0.has(V)){let a0=v0.get(V),TJ=v0.get(v);R0.bindFramebuffer(y.READ_FRAMEBUFFER,s),R0.bindFramebuffer(y.DRAW_FRAMEBUFFER,C);for(let $9=0;$9<k0;$9++){if(h9)y.framebufferTextureLayer(y.READ_FRAMEBUFFER,y.COLOR_ATTACHMENT0,a0.__webglTexture,d,n0+$9);else y.framebufferTexture2D(y.READ_FRAMEBUFFER,y.COLOR_ATTACHMENT0,y.TEXTURE_2D,a0.__webglTexture,d);if(J8)y.framebufferTextureLayer(y.DRAW_FRAMEBUFFER,y.COLOR_ATTACHMENT0,TJ.__webglTexture,q0,OJ+$9);else y.framebufferTexture2D(y.DRAW_FRAMEBUFFER,y.COLOR_ATTACHMENT0,y.TEXTURE_2D,TJ.__webglTexture,q0);if(d!==0)y.blitFramebuffer(A0,g0,A0+B0,g0+N0,z0,s0,z0+B0,s0+N0,y.COLOR_BUFFER_BIT,y.NEAREST);else if(J8)y.copyTexSubImage3D(I0,q0,z0,s0,OJ+$9,A0,g0,B0,N0);else y.copyTexSubImage2D(I0,q0,z0,s0,A0,g0,B0,N0)}R0.bindFramebuffer(y.READ_FRAMEBUFFER,null),R0.bindFramebuffer(y.DRAW_FRAMEBUFFER,null)}else if(J8)if(V.isDataTexture||V.isData3DTexture)y.texSubImage3D(I0,q0,z0,s0,OJ,B0,N0,k0,KJ,vJ,UJ.data);else if(v.isCompressedArrayTexture)y.compressedTexSubImage3D(I0,q0,z0,s0,OJ,B0,N0,k0,KJ,UJ.data);else y.texSubImage3D(I0,q0,z0,s0,OJ,B0,N0,k0,KJ,vJ,UJ);else if(V.isDataTexture)y.texSubImage2D(y.TEXTURE_2D,q0,z0,s0,B0,N0,KJ,vJ,UJ.data);else if(V.isCompressedTexture)y.compressedTexSubImage2D(y.TEXTURE_2D,q0,z0,s0,UJ.width,UJ.height,KJ,UJ.data);else y.texSubImage2D(y.TEXTURE_2D,q0,z0,s0,B0,N0,KJ,vJ,UJ);if(R0.pixelStorei(y.UNPACK_ROW_LENGTH,pJ),R0.pixelStorei(y.UNPACK_IMAGE_HEIGHT,e0),R0.pixelStorei(y.UNPACK_SKIP_PIXELS,e9),R0.pixelStorei(y.UNPACK_SKIP_ROWS,yJ),R0.pixelStorei(y.UNPACK_SKIP_IMAGES,l7),q0===0&&v.generateMipmaps===!0&&v.mipmapsAutoUpdate===!0)y.generateMipmap(I0);R0.unbindTexture()},this.initRenderTarget=function(V){if(v0.get(V).__webglFramebuffer===void 0)x0.setupRenderTarget(V)},this.initTexture=function(V){if(V.isCubeTexture)x0.setTextureCube(V,0);else if(V.isData3DTexture)x0.setTexture3D(V,0);else if(V.isDataArrayTexture||V.isCompressedArrayTexture)x0.setTexture2DArray(V,0);else x0.setTexture2D(V,0);R0.unbindTexture()},this.resetState=function(){a=0,x=0,j=null,R0.reset(),Y0.reset()},typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return b$}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(J){this._outputColorSpace=J;let Q=this.getContext();Q.drawingBufferColorSpace=i0._getDrawingBufferColorSpace(J),Q.unpackColorSpace=i0._getUnpackColorSpace()}}class RW extends n8{constructor(){super();this.name="RoomEnvironment",this.position.y=-3.5;let J=new SJ;J.deleteAttribute("uv");let Q=new O9({side:hJ}),$=new O9,W=new r6(16777215,900,28,2);W.position.set(0.418,16.199,0.3),this.add(W);let Z=new NJ(J,Q);Z.position.set(-0.757,13.219,0.717),Z.scale.set(31.713,28.305,28.591),this.add(Z);let K=new s8(J,$,6),H=new DJ;H.position.set(-10.906,2.009,1.846),H.rotation.set(0,-0.195,0),H.scale.set(2.328,7.905,4.651),H.updateMatrix(),K.setMatrixAt(0,H.matrix),H.position.set(-5.607,-0.754,-0.758),H.rotation.set(0,0.994,0),H.scale.set(1.97,1.534,3.955),H.updateMatrix(),K.setMatrixAt(1,H.matrix),H.position.set(6.167,0.857,7.803),H.rotation.set(0,0.561,0),H.scale.set(3.927,6.285,3.687),H.updateMatrix(),K.setMatrixAt(2,H.matrix),H.position.set(-2.017,0.018,6.124),H.rotation.set(0,0.333,0),H.scale.set(2.002,4.566,2.064),H.updateMatrix(),K.setMatrixAt(3,H.matrix),H.position.set(2.291,-0.756,-2.621),H.rotation.set(0,-0.286,0),H.scale.set(1.546,1.552,1.496),H.updateMatrix(),K.setMatrixAt(4,H.matrix),H.position.set(-2.193,-0.369,-5.547),H.rotation.set(0,0.516,0),H.scale.set(3.875,3.487,2.986),H.updateMatrix(),K.setMatrixAt(5,H.matrix),this.add(K);let Y=new NJ(J,r8(50));Y.position.set(-16.116,14.37,8.208),Y.scale.set(0.1,2.428,2.739),this.add(Y);let X=new NJ(J,r8(50));X.position.set(-16.109,18.021,-8.207),X.scale.set(0.1,2.425,2.751),this.add(X);let U=new NJ(J,r8(17));U.position.set(14.904,12.198,-1.832),U.scale.set(0.15,4.265,6.331),this.add(U);let E=new NJ(J,r8(43));E.position.set(-0.462,8.89,14.52),E.scale.set(4.38,5.441,0.088),this.add(E);let G=new NJ(J,r8(20));G.position.set(3.235,11.486,-12.541),G.scale.set(2.5,2,0.1),this.add(G);let N=new NJ(J,r8(100));N.position.set(0,20,0),N.scale.set(1,0.1,1),this.add(N)}dispose(){let J=new Set;this.traverse((Q)=>{if(Q.isMesh)J.add(Q.geometry),J.add(Q.material)});for(let Q of J)Q.dispose()}}function r8(J){return new n6({color:0,emissive:16777215,emissiveIntensity:J})}function t8(J,Q,$,W){let Z=document.createElement("canvas");Z.width=J,Z.height=Q,$(Z.getContext("2d"),J,Q);let K=new g6(Z);if(W)K.colorSpace=T6;return K.wrapS=A7,K.anisotropy=4,K}var MW=(J,Q,$,W,Z,K)=>{J.fillStyle=K,J.beginPath(),J.ellipse(Q,$,W,Z,0,0,Math.PI*2),J.fill()};function DH(J,Q,$,W,Z,K,H){J.fillStyle=Z,J.fillRect(0,Q,W,$-Q);let Y=W*($-Q)/70;for(let X=0;X<Y;X++){let U=H()*W,E=Q+H()*($-Q),G=0.6+H()**3*4;if(H()<0.6)MW(J,U,E,G,G*0.7,N9(Z,-0.2-H()*0.15));else MW(J,U,E-1,G*0.8,G*0.5,N9(Z,0.2+H()*0.2))}if(K==="carrot"){J.strokeStyle="#B5521C",J.lineWidth=2;for(let X=0;X<Y/25;X++){let U=H()*W,E=Q+H()*($-Q);J.beginPath(),J.moveTo(U,E),J.lineTo(U+H()*10-5,E+H()*5-2),J.stroke()}}}function OH(J,Q,$,W,Z){let K=dJ("sponge",W.sponge),H=(Y)=>$*(1-Y);DH(J,0,$,Q,K,W.sponge,Z);for(let Y=0;Y<5;Y++){let X=M8[Y],U=M8[Y+1];if(!(Y%2)){J.fillStyle=N9(K,-0.28),J.globalAlpha=0.5,J.fillRect(0,H(X+0.02),Q,$*0.02),J.globalAlpha=1;continue}let E=W.fillings.length?W.fillings[(Y>>1)%W.fillings.length]:"",G=E?dJ("filling",E):N9(K,-0.1),N=(q,R)=>Math.sin(q/Q*21+R*30)*$*0.006+Math.sin(q/Q*57+R*17)*$*0.004;J.fillStyle=G,J.beginPath();for(let q=0;q<=Q;q+=8)J.lineTo(q,H(U)+N(q,U));for(let q=Q;q>=0;q-=8)J.lineTo(q,H(X)+N(q,X));J.fill(),J.strokeStyle=N9(G,0.35),J.lineWidth=2,J.beginPath();for(let q=0;q<=Q;q+=8)J.lineTo(q,H(U)+N(q,U)+3);if(J.stroke(),E==="strawberry")for(let q=0;q<Q/40;q++)MW(J,Z()*Q,H(X+(U-X)*(0.3+Z()*0.4)),5+Z()*6,3+Z()*3,"#9E2238")}}function RH(J,Q,$,W){return t8(512,384,(Z,K,H)=>{OH(Z,K,H,J,L9(W)),Z.fillStyle=Q,Z.fillRect(0,0,K,H*($?0.02:0.055)),Z.fillRect(K*($?0.985:0.945),0,K,H)},!0)}function MH(J,Q,$){return t8(1536,384,(W,Z,K)=>{let H=L9($);OH(W,Z,K,J,H),W.fillStyle=Q,W.globalAlpha=0.3,W.fillRect(0,0,Z,K),W.strokeStyle=Q,W.lineCap="round";for(let Y=0;Y<260;Y++){let X=H()*Z,U=H()*K,E=40+H()*180;W.globalAlpha=0.1+H()*0.25,W.lineWidth=5+H()*26;for(let G of[0,-Z])W.beginPath(),W.moveTo(X+G,U),W.quadraticCurveTo(X+G+E/2,U+H()*10-5,X+G+E,U),W.stroke()}W.globalAlpha=1},!0)}function ZQ(J,Q){let $=t8(512,512,(W,Z,K)=>DH(W,0,K,Z,dJ("sponge",J),J,L9(Q)),!0);return $.wrapT=A7,$}var FH=new Map;function LH(J){if(J!=="whipped"&&J!=="buttercream")return null;let Q=FH.get(J);if(!Q)FH.set(J,Q=_G(J));return Q}function _G(J){return t8(1024,256,(Q,$,W)=>{let Z=L9(5);if(Q.fillStyle="#808080",Q.fillRect(0,0,$,W),Q.lineCap="round",J==="whipped"){for(let K=1;K<10;K++)for(let[H,Y,X]of[[0,"#b4b4b4",12],[11,"#585858",8]]){Q.strokeStyle=Y,Q.lineWidth=X,Q.beginPath();for(let U=0;U<=$;U+=8)Q.lineTo(U,K*W/10+H+Math.sin(U/$*Math.PI*2*5+K*2)*4);Q.stroke()}return}for(let K=0;K<150;K++){let H=Z()*$,Y=Z()*W,X=60+Z()*220,U=Z()*36-18,E=128+Math.round(Z()*90-45);Q.strokeStyle=`rgb(${E},${E},${E})`,Q.lineWidth=6+Z()*18;for(let G of[0,-$])Q.beginPath(),Q.moveTo(H+G,Y),Q.quadraticCurveTo(H+G+X/2,Y+U,H+G+X,Y),Q.stroke()}},!1)}function p7(J){return t8(128,128,(Q,$)=>{let W=Q.createRadialGradient($/2,$/2,0,$/2,$/2,$/2);for(let[Z,K]of J)W.addColorStop(Z,K);Q.fillStyle=W,Q.fillRect(0,0,$,$)},!0)}function VH(){return t8(64,256,(J,Q,$)=>{J.fillStyle="#FBF3E3",J.fillRect(0,0,Q,$),J.strokeStyle="#C29A45",J.lineWidth=12;for(let W=-Q;W<$+Q;W+=44)J.beginPath(),J.moveTo(0,W+Q*0.6),J.lineTo(Q,W),J.stroke()},!0)}var Q9=Math.PI*2;function kH(J,Q,$){let W=new _J,Z=[],K=(z)=>{return Z.push(z),z},H=(z,M=0.7,A={})=>{let P=K(new O9({color:new j0(z),roughness:M,side:PJ}));return Object.assign(P,A),P},Y=(z,M=0.25)=>K(new r9({color:new j0(z),roughness:M,clearcoat:0.7,clearcoatRoughness:0.2,side:PJ})),X=(z,M,A=0,P=0,O=0,k=W)=>{let T=new NJ(K(z),M);return T.position.set(A,P,O),T.castShadow=T.receiveShadow=!0,k.add(T),T},U=(z,M=0,A=Q9,P=96)=>new y9(z.map(([O,k])=>new G0(O,k)),P,M,A),E=(z)=>{X(U([[0,-0.09],[z-0.02,-0.09],[z,-0.05],[z-0.03,0],[0,0]]),Y("#FBF7F0",0.3));let M=X(new U9(z-0.02,0.009,8,128),H("#CDA55A",0.28,{metalness:1}),0,-0.035);M.rotation.x=Math.PI/2},G=L9(11),N=Q.tiers[0]??{sponge:"generic",fillings:[]},q=[],R=1,B=1.2,D=-0.12;if(J==="traditional"){B=1.22,R=1.05,E(B);let P=$==="cut"?0.62:0,O=$==="cut"?Q9-1.24:Q9,k=[[0.26,0],[0.9199999999999999,0],[0.98,0.08],[0.94,0.4092],[0.8,0.6072000000000001],[0.62,0.66],[0.38,0.5940000000000001],[0.26,0.36300000000000004],[0.26,0]],T=K(ZQ(N.sponge,5));if(X(U(k,P,O),H(N9(dJ("sponge",N.sponge),-0.08),0.85)),$==="cut")for(let b of[P,P+O]){let s=X(new f9(0.6699999999999999,0.5676),H("#ffffff",0.9,{map:T}),0,0.30360000000000004),C=0.6;s.position.set(Math.sin(b)*0.6,0.30360000000000004,Math.cos(b)*0.6),s.rotation.y=b-Math.PI/2}let p=Q.frosting==="generic"?KQ(Q.color):dJ("color",Q.color),w=Y(p,0.3);X(U([[0.87,0.5214000000000001],[0.8,0.6138],[0.62,0.672],[0.38,0.6006],[0.275,0.46199999999999997]].map(([b,s])=>[b,s+0.014]),P,O),w);for(let b=P+0.15;b<P+O-0.1;b+=0.24+G()*0.2){let s=0.08+G()*0.2;X(new a9(0.04+G()*0.018,s,4,10),w).position.set(Math.sin(b)*0.9,0.5412-s/2,Math.cos(b)*0.9)}}else if(J==="pot"){B=0.9,R=1.75;let z=0.56,M=1.2,A=6,P=$==="layers"?0.14:0;for(let p=0;p<A;p++){let w=N.fillings[(p>>1)%(N.fillings.length||1)],b=p%2?w?dJ("filling",w):dJ("filling","generic"):dJ("sponge",N.sponge),s=X(new v9(z-0.03,z-0.03,M/A-0.004,48),p%2?Y(b,0.45):H(b,0.9),0,M/A*(p+0.5)+0.03);q.push({object:s,from:s.position.y,to:s.position.y+P*p})}let O=$==="layers"?P*(A-1):0;R+=O;let k=K(new r9({color:"#EAF4F6",roughness:0.05,transparent:!0,opacity:0.22,side:PJ,depthWrite:!1,clearcoat:1}));if($!=="layers"){let p=X(U([[0,0],[z-0.05,0],[z,0.06],[z,M+0.02],[z-0.07,M+0.12],[z-0.07,M+0.2]]),k);p.castShadow=!1;let w=X(new U9(z-0.07,0.028,10,72),k,0,M+0.2);w.rotation.x=Math.PI/2}let T=Y(dJ("color",Q.color),0.55);for(let p=0;p<4;p++){let w=X(new U9(0.36-p*0.09,0.085-p*0.01,14,48),T,0,M+0.07+p*0.085+O);w.rotation.x=Math.PI/2}}else if(J==="savory"){B=1.3,R=0.7,E(B);let z=[H("#C9822F",0.75),H("#D9973F",0.75),H("#B56F27",0.8)],M=U([[0,0],[0.13,0.02],[0.17,0.09],[0.15,0.17],[0.09,0.26],[0.035,0.34],[0,0.36]],0,Q9,28);for(let P=0;P<8;P++){let O=P*Q9/8;X(M.clone(),z[P%3],Math.sin(O)*0.93,0,Math.cos(O)*0.93).rotation.y=O}M.dispose();for(let P=0;P<5;P++){let O=P*Q9/5+0.4;X(new iJ(0.15,20,16),z[(P+1)%3],Math.sin(O)*0.47,0.14,Math.cos(O)*0.47)}let A=U([[0,0],[0.2,0],[0.2,0.03],[0.14,0.08],[0,0.1]],-Math.PI/2,Math.PI,24);for(let P=0;P<3;P++)X(A.clone(),H("#E6B45C",0.6),(P-1)*0.13,0.015+P*0.06,(P-1)*0.05).rotation.y=P*0.7-0.6;A.dispose()}else if(J==="sweets"){B=1.3,R=0.6,E(B);let z=[{ball:"#3E2016",bit:"#5A3020"},{ball:"#F3E3BF",bit:"#FFFBF0"},{ball:"#B8485E",bit:"#F4C7CF"},{ball:"#4A2A1C",bit:"#D9B565"}],M=H("#F6ECDD",0.9),A=H("#B98D46",0.5,{metalness:0.6}),P=[[0,0]];for(let O=0;O<6;O++)P.push([Math.sin(O*Q9/6)*0.46,Math.cos(O*Q9/6)*0.46]);for(let O=0;O<11;O++)P.push([Math.sin(O*Q9/11+0.2)*0.93,Math.cos(O*Q9/11+0.2)*0.93]);P.forEach(([O,k],T)=>{let p=z[T%z.length];X(U([[0,0.004],[0.13,0.004],[0.19,0.12]],0,Q9,20),T%2?M:A,O,0,k),X(new iJ(0.155,22,16),Y(p.ball,0.5),O,0.15,k);for(let w=0;w<16;w++){let b=G()*Q9,s=0.25+G()*0.75,C=Math.sqrt(1-s*s);X(new a9(0.008,0.024,3,6),H(p.bit,0.5),O+Math.cos(b)*C*0.157,0.15+s*0.157,k+Math.sin(b)*C*0.157).rotation.set(G()*3,G()*3,G()*3)}})}else{B=1.05,R=1.15;let z=H("#EAD8C0",0.8),M=Y("#8E3F63",0.4);X(new SJ(1.4,0.62,1.4),z,0,0.31),X(new SJ(1.48,0.16,1.48),z,0,0.66),X(new SJ(1.5,0.81,0.2),M,0,0.345),X(new SJ(0.2,0.81,1.5),M,0,0.345);for(let A of[-1,1])X(new U9(0.16,0.05,12,40),M,A*0.15,0.86).rotation.set(0,0,A*-0.6);X(new iJ(0.08,16,12),M,0,0.8)}let F=K(p7([[0,"rgba(74,44,28,.34)"],[0.55,"rgba(74,44,28,.12)"],[1,"rgba(74,44,28,0)"]])),I=new NJ(K(new q8(B*1.15,64)),K(new i9({map:F,transparent:!0,depthWrite:!1})));return I.rotation.x=-Math.PI/2,I.position.set(0.06,-0.1,0),W.add(I),{group:W,height:R,radius:B,bottom:D,spread(z){for(let M of q)M.object.position.y=M.from+(M.to-M.from)*z},dispose(){for(let z of Z)z.dispose()}}}var oJ=Math.PI*2,G9=0.045;function Q7(J,Q,$,W){let[Z,K]=J(Q),H=1-$/Math.hypot(Z,K);return[Z*H,W,K*H]}function PH(J,Q){let $=[],W=[],Z=[],K=J[0].length;J.forEach((Y,X)=>Y.forEach((U,E)=>{$.push(...U),W.push(...Q(X,E))}));for(let Y=0;Y<J.length-1;Y++)for(let X=0;X<K-1;X++){let U=Y*K+X,E=U+1,G=U+K,N=G+1;Z.push(U,E,G,E,N,G)}let H=new MJ;return H.setAttribute("position",new u0($,3)),H.setAttribute("uv",new u0(W,2)),H.setIndex(Z),H.computeVertexNormals(),H}var kW=(J,Q,$)=>Array.from({length:$+1},(W,Z)=>Q-(Q-J)*Z/$);function BH(J,Q,$,W,Z=G9){let K=[[0,0],[Q*0.33,0],[Q*0.66,0],[Q-Z,0]];for(let Y=1;Y<=5;Y++){let X=Y/5*Math.PI/2;K.push([Q-Z+Z*Math.sin(X),Z*(1-Math.cos(X))])}let H=kW($,W,180);return PH(K.map(([Y,X])=>H.map((U)=>Q7(J,U,X,Y))),(Y,X)=>[X/180,K[Y][0]/Q])}function LW(J,Q,$,W,Z){let K=[0,Q,0],H=[0.5,0.5],Y=[];kW($,W,160).forEach((E,G)=>{let N=Q7(J,E,Z,Q);if(K.push(...N),H.push(0.5+N[0]/3,0.5-N[2]/3),G)Y.push(0,G,G+1)});let U=new MJ;return U.setAttribute("position",new u0(K,3)),U.setAttribute("uv",new u0(H,2)),U.setIndex(Y),U.computeVertexNormals(),U}function zH(J,Q,$){let W=[[0,0],[1,0],[1,$-G9]],[Z,K]=J(Q),H=Math.hypot(Z,K);for(let G=1;G<=5;G++){let N=G/5*Math.PI/2;W.push([1-G9*(1-Math.cos(N))/H,$-G9+G9*Math.sin(N)])}W.push([0,$]);let Y=[],X=[],U=[];W.forEach(([G,N],q)=>{if(Y.push(Z*G,N,K*G),X.push(G,N/$),q>1)U.push(0,q-1,q)});let E=new MJ;return E.setAttribute("position",new u0(Y,3)),E.setAttribute("uv",new u0(X,2)),E.setIndex(U),E.computeVertexNormals(),E}function PG(J,Q,$,W){let K=kW(Q,$,560),H=[0];for(let E=1;E<=560;E++){let G=J.plan(K[E-1]),N=J.plan(K[E]);H.push(H[E-1]+Math.hypot(N[0]-G[0],N[1]-G[1]))}let Y=[];for(let E=0.06+W()*0.1;E<H[560]-0.05;E+=0.13+W()*0.15)Y.push([E,0.028+W()*0.024,J.h*(0.1+W()**1.5*0.5)]);let X=H.map((E)=>{let G=0.045+0.012*Math.sin(E*23);for(let[N,q,R]of Y){let B=Math.abs(E-N)/q;if(B<1)G=Math.max(G,R*(1-B**4))}return G}),U=14;return PH(Array.from({length:U+1},(E,G)=>K.map((N,q)=>{if(G<5){let D=(4-G)/4*Math.PI/2;return Q7(J.plan,N,G9*(1-Math.cos(D))-0.006,J.h-G9+G9*Math.sin(D)+0.006)}let R=(G-4)/(U-4),B=0.006+0.02*Math.sqrt(Math.max(0,1-R**6))*Math.min(1,X[q]*6);return Q7(J.plan,N,G===U?0:-B,J.h-G9-X[q]*R)})),(E,G)=>[G/560,1-E/U])}function CH(J,Q){let $=J.family??"cake";if($!=="cake"&&$!=="wedding"&&$!=="mini")return kH($,J,Q);let W=new _J,Z=[],K=(x)=>{return Z.push(x),x},H=new Map,Y=(x,j)=>{if(!H.has(x))H.set(x,K(j()));return H.get(x)},X=(x,j=0.7,c={})=>{let g=K(new O9({color:new j0(x),roughness:j,side:PJ}));return Object.assign(g,c),g},U=(x,j,c={})=>{let g=K(new r9({color:new j0(x),roughness:j,side:PJ,sheen:0.5,sheenRoughness:0.6,sheenColor:new j0("#FFF6EA")}));return Object.assign(g,c),g},E=(x,j=0.22,c=0.8)=>K(new r9({color:new j0(x),roughness:j,clearcoat:c,clearcoatRoughness:0.18,side:PJ})),G=(x,j,c=W,g=!0)=>{let u=new NJ(K(x),j);return u.castShadow=g,u.receiveShadow=!0,c.add(u),u},N=dJ("color",J.color),q=KQ(J.color),R=LH(J.frosting),B=J.frosting==="ganache"?E(N,0.28):U(N,J.frosting==="buttercream"?0.55:J.frosting==="whipped"?0.82:0.68,R?{bumpMap:R,bumpScale:J.frosting==="whipped"?0.9:1.4}:{}),D=E(q,0.36,0.3),F=J.tiers.length,I=F?VW[F-1][0]/100+0.3:1.46;if($==="mini")p(I);else s(I);let z=0,M=J.tiers.map((x,j)=>{let c=VW[F-1][j]/100,g=AH[F-1][j]/100,u={r:c,h:g,y:z,plan:_H(J.shape,c)};return z+=g,u}),A=[],P=Q==="cut",O=P?J7:0,k=P?e8+oJ:oJ;if(Q==="layers"){let x=0,j=F>2?0.09:0.13;if(M.forEach((c,g)=>{let u=J.tiers[g],e=Y(`sponge-${u.sponge}`,()=>ZQ(u.sponge,3)),K0=M8.slice(1).map((i,Q0)=>{let Z0=u.fillings[(Q0>>1)%(u.fillings.length||1)];if(!(Q0%2))return{h:(i-M8[Q0])*c.h,material:X("#ffffff",0.9,{map:e})};let O0=Z0?dJ("filling",Z0):N9(dJ("sponge",u.sponge),-0.12);return{h:(i-M8[Q0])*c.h,material:E(O0,0.4)}});K0.push({h:0.07,material:J.finish==="drip"?D:B});let h=c.y;for(let i of K0){let Q0=new _J,Z0=Math.min(G9,i.h*0.45);G(BH(c.plan,i.h,0,oJ,Z0),i.material,Q0),G(LW(c.plan,i.h,0,oJ,Z0),i.material,Q0),G(LW(c.plan,0,0,oJ,0),i.material,Q0),Q0.position.y=h,W.add(Q0),A.push({object:Q0,from:h,to:h+x}),h+=i.h,x+=j}}),M.length){let c=M[M.length-1],g=new _J;C([{...c,y:c.y+0.07}],g),W.add(g),A.push({object:g,from:0,to:x-j})}z+=x}else if(M.forEach((x,j)=>{let c=new _J;c.position.y=x.y,W.add(c);let g=J.tiers[j],u=J.finish==="naked",e=u?X("#ffffff",0.85,{map:Y(`naked-${j}`,()=>MH(g,N,40+j))}):B;if(G(BH(x.plan,x.h,O,k),e,c),G(LW(x.plan,x.h,O,k,G9),J.finish==="drip"?D:B,c),P){let K0=X("#ffffff",0.88,{map:Y(`cut-${j}`,()=>RH(g,J.finish==="drip"?q:N,u,60+j))});G(zH(x.plan,e8,x.h),K0,c),G(zH(x.plan,J7,x.h),K0,c)}if(J.finish==="drip")G(PG(x,O,k,L9(31+j)),D,c);if(J.finish==="smooth"&&(J.frosting==="whipped"||J.frosting==="buttercream"))w(x,c)}),M.length)C(M,W);if($==="wedding"&&M.length&&Q!=="layers")T();function T(){let x=X("#F3EBDD",0.18,{metalness:0.55});for(let g of M){let u=[],e=P?J7:0,K0=P?e8+oJ:oJ-0.001,h=Math.round((K0-e)*g.r/0.058);for(let i=0;i<=h;i++)u.push(new f(...Q7(g.plan,e+(K0-e)*i/h,-0.022,g.y+0.028)));b(new iJ(0.028,14,10),x,u.map((i)=>({p:i})),W)}let j=X("#CDA55A",0.25,{metalness:1}),c=M[M.length-1];for(let[g,u]of[[-0.085,0.5],[0.085,-0.5]]){let e=G(new U9(0.16,0.022,16,72),j);e.position.set(g,c.y+c.h+0.17,P?-c.r*0.25:0),e.rotation.y=u}}function p(x){let j=X("#C9A27A",0.85),c=x*1.95;G(new SJ(c,0.08,c),j).position.y=-0.04;for(let[u,e,K0,h]of[[0,-c/2,c,0.05],[-c/2,0,0.05,c],[c/2,0,0.05,c]])G(new SJ(K0,0.22,h),j).position.set(u,0.03,e);let g=G(new SJ(c,c*0.5,0.05),j);g.position.set(0,c*0.23,-c/2-0.1),g.rotation.x=-0.22}function w(x,j){let c=[],g=P?J7:0,u=P?e8+oJ:oJ-0.001,e=Math.round((u-g)*x.r/0.068);for(let K0=0;K0<=e;K0++)c.push(new f(...Q7(x.plan,g+(u-g)*K0/e,-0.01,0.03)));b(new iJ(0.036,14,10),X(N9(N,0.1),0.6),c.map((K0)=>({p:K0})),j)}function b(x,j,c,g){if(!c.length)return;let u=new s8(K(x),j,c.length),e=new JJ,K0=new X9;c.forEach(({p:h,r:i,s:Q0=1,c:Z0},O0)=>{if(e.compose(h,K0.setFromEuler(i||new sJ),new f(Q0,Q0,Q0)),u.setMatrixAt(O0,e),Z0)u.setColorAt(O0,new j0(Z0))}),u.castShadow=!0,u.receiveShadow=!0,K(u),g.add(u)}function s(x){let j=E("#FBF7F0",0.3),c=X("#CDA55A",0.28,{metalness:1}),g=(u)=>new y9(u.map(([e,K0])=>new G0(e,K0)),96);G(g([[0,-0.09],[x-0.02,-0.09],[x,-0.065],[x,-0.015],[x-0.025,0],[0,0]]),j),G(g([[x*0.5,-0.8],[x*0.49,-0.775],[x*0.26,-0.7],[0.24,-0.54],[0.17,-0.34],[0.22,-0.09]]),j);for(let[u,e,K0]of[[x-0.06,0.001,0.006],[x,-0.04,0.012],[x*0.5,-0.795,0.014]]){let h=G(new U9(u,K0,8,128),c,W,!1);h.rotation.x=Math.PI/2,h.position.y=e}}function C(x,j){let c=new Set(J.decorations),g=x[x.length-1],u=L9(7),e=(Q0,Z0,O0,F0=0)=>{let[b0,C0]=Q0.plan(Z0*Math.PI/180);return new f(b0*O0,Q0.y+Q0.h+F0,C0*O0)},K0=(Q0)=>{let Z0=(Q0%360+360)%360*Math.PI/180;return P&&Z0>e8-0.1&&Z0<J7+0.1},h=Math.min(1.12,Math.max(0.86,g.r/0.9)),i=c.has("flowers");if(c.has("sprinkles")){let Q0=["#C9808B","#C29A45","#FFF8EC","#7E9468","#8E3B4A"],Z0=[];x.forEach((O0,F0)=>{let b0=x[F0+1],C0=b0?b0.r/O0.r+0.08:0;for(let T0=0;T0<(b0?110:190);T0++){let l0=u()*360,S0=C0+Math.sqrt(u())*(0.92-C0),r0=u()*oJ;if(!K0(l0))Z0.push({p:e(O0,l0,S0,0.012),r:new sJ(Math.PI/2,0,r0),c:Q0[T0%Q0.length]})}}),b(new a9(0.009,0.036,3,6),X("#ffffff",0.45),Z0,j)}if(c.has("generic")){let Q0=[];for(let Z0=0;Z0<360;Z0+=12){if(K0(Z0)||i&&Z0>135&&Z0<200)continue;let O0=Z0%24?0.65:1;Q0.push({p:e(g,Z0,0.86,0.035*O0),s:O0})}b(new iJ(0.038,20,14),X("#D9B565",0.22,{metalness:0.9}),Q0,j)}if(c.has("strawberries")){let Q0=E("#C01F3A",0.35),Z0=X("#4F7B3A",0.7),O0=new y9([[0,0],[0.035,0.012],[0.075,0.055],[0.102,0.115],[0.108,0.16],[0.09,0.2],[0.05,0.222],[0,0.214]].map(([T0,l0])=>new G0(T0,l0)),28),F0=new iJ(0.006,6,4),b0=X("#F0CB74",0.5),C0=new i8(IH(0.085,0.032));for(let T0=0;T0<10;T0++){let l0=T0*36+12;if(K0(l0)||i&&l0>120&&l0<235)continue;let S0=new _J;G(O0,Q0,S0);let r0=[];for(let o0=0;o0<34;o0++){let ZJ=0.2+o0/34*0.68,c0=o0*2.4,t0=ZJ*0.214,YJ=t0<0.115?0.035+(t0-0.012)*0.65:0.108-Math.max(0,t0-0.16)*0.5;r0.push({p:new f(Math.cos(c0)*YJ,t0,Math.sin(c0)*YJ)})}b(F0,b0,r0,S0);for(let o0=0;o0<6;o0++){let ZJ=G(C0,Z0,S0);ZJ.rotation.set(-Math.PI/2+0.25,0,o0*oJ/6,"YXZ"),ZJ.position.y=0.22}G(new v9(0.008,0.012,0.06,6),Z0,S0).position.set(0.006,0.245,0),S0.position.copy(e(g,l0,c.has("generic")?0.6:0.68,-0.012)),S0.rotation.set((u()-0.5)*0.35,u()*oJ,(u()-0.5)*0.35),S0.scale.setScalar(h*(0.9+u()*0.2)),j.add(S0)}}if(i){let Q0=["#F8C9D0","#F2AEBB"],Z0=["#FFFBF2","#FBEBD0"],O0=CG(),F0=new i8(IH(0.27,0.085),12),b0=X("#738C5E",0.75),C0=X("#C29A45",0.4,{metalness:0.6}),T0=(S0)=>{let r0=new _J,o0=S0.map((c0)=>X(c0,0.72,{emissive:new j0(c0).multiplyScalar(0.14)}));[[8,1.02,0.32,0],[7,0.88,0.72,1],[6,0.7,1.05,0],[5,0.52,1.3,1],[3,0.38,1.45,0]].forEach(([c0,t0,YJ,FJ],LJ)=>{for(let CJ=0;CJ<c0;CJ++){let y=new _J;y.rotation.y=CJ*oJ/c0+LJ*0.5;let gJ=G(O0,o0[FJ],y);gJ.rotation.x=-YJ,gJ.scale.setScalar(t0),gJ.position.y=LJ*0.012,r0.add(y)}});let ZJ=[];for(let c0=0;c0<11;c0++)ZJ.push({p:new f(Math.cos(c0*2.4)*c0*0.0026,0.088,Math.sin(c0*2.4)*c0*0.0026)});return b(new iJ(0.011,8,6),C0,ZJ,r0),r0},l0=(S0,r0,o0,ZJ)=>{let c0=new _J;c0.position.copy(S0),c0.rotation.y=o0,c0.scale.setScalar(r0);for(let YJ of ZJ?[0.2,2.5,4.3]:[0.4,3.4]){let FJ=G(F0,b0,c0);FJ.rotation.set(-Math.PI/2+0.08,0,YJ,"YXZ"),FJ.position.y=0.014}let t0=T0(ZJ?Q0:Z0);if(t0.position.y=0.055,t0.rotation.x=0.6,t0.scale.setScalar(ZJ?1.15:0.8),c0.add(t0),ZJ)for(let[YJ,FJ,LJ,CJ]of[[-0.17,0.05,0.66,Z0],[0.15,0.09,0.6,Q0]]){let y=T0(CJ);y.position.set(YJ,0.032,FJ),y.rotation.set(0.55,0,-YJ*2),y.scale.setScalar(LJ),c0.add(y)}j.add(c0)};if(l0(e(g,P?188:158,0.55),h*1.55,0.3,!0),l0(e(g,318,0.6),h*1.25,2.1,!1),x.length>1){let S0=x[0];l0(e(S0,24,(1+x[1].r/S0.r)/2),h*1.25,1.1,!0)}}if(c.has("candle")){let Q0=new _J;Q0.position.set(0,g.y+g.h,P?-g.r*0.22:0);let Z0=X("#ffffff",0.5,{map:Y("candle",VH)});G(new v9(0.028,0.034,0.46,24),Z0,Q0).position.y=0.23,G(new v9(0.004,0.004,0.045,6),X("#3A2418",1),Q0).position.y=0.48;let O0=new y9([[0,0],[0.026,0.018],[0.034,0.042],[0.022,0.08],[0.006,0.118],[0,0.13]].map(([b0,C0])=>new G0(b0,C0)),24);G(O0,K(new i9({color:"#FFB43A",toneMapped:!1})),Q0,!1).position.y=0.495;let F0=new f6(K(new w7({map:Y("glow",()=>p7([[0,"rgba(255,214,130,.75)"],[1,"rgba(255,214,130,0)"]])),depthWrite:!1,toneMapped:!1})));F0.position.y=0.55,F0.scale.setScalar(0.42),Q0.add(F0),j.add(Q0)}}let a=new NJ(K(new f9(I*2.1,I*2.1)),K(new i9({map:Y("table",()=>p7([[0,"rgba(74,44,28,.34)"],[0.55,"rgba(74,44,28,.12)"],[1,"rgba(74,44,28,0)"]])),transparent:!0,depthWrite:!1})));return a.rotation.x=-Math.PI/2,a.position.set(0.08,$==="mini"?-0.09:-0.81,0),W.add(a),{group:W,bottom:$==="mini"?-0.15:void 0,height:(F?z:0.1)+(J.decorations.includes("candle")?0.62:$==="wedding"?0.42:0.26),radius:$==="mini"?I*1.22:I,spread(x){for(let j of A)j.object.position.y=j.from+(j.to-j.from)*x},dispose(){for(let x of Z)x.dispose()}}}function IH(J,Q){let $=new j7;return $.moveTo(0,0),$.quadraticCurveTo(J*0.45,Q,J,0),$.quadraticCurveTo(J*0.45,-Q,0,0),$}function CG(){let J=new q8(1,24),Q=J.getAttribute("position");for(let $=0;$<Q.count;$++){let W=Q.getX($),K=(Q.getY($)+1)/2,H=W*0.07*(0.35+K*0.8);Q.setXYZ($,H,K**2*0.045+H*H*4,K*0.125)}return J.computeVertexNormals(),J}var BW=0.27,TG=0.08,wG=1.2,SG=0.75,jG=2.2;function L1(J,Q){let $=new OW({canvas:J,antialias:!0,alpha:!0,powerPreference:"low-power"}),W=(navigator.hardwareConcurrency||4)<=4;$.setPixelRatio(Math.min(devicePixelRatio||1,W?1.5:2)),$.toneMapping=z7,$.shadowMap.enabled=!0,$.shadowMap.type=M6,$.shadowMap.autoUpdate=!1;let Z=new n8,K=new RW,H=new o8($),Y=H.fromScene(K,0.04);Z.environment=Y.texture,Z.environmentIntensity=0.6;let X=new y7("#FFF3E2",1.9);X.position.set(-3,5.5,3.5),X.castShadow=!0,X.shadow.mapSize.setScalar(W?1024:2048),X.shadow.bias=-0.0004,X.shadow.normalBias=0.02,X.shadow.radius=4,Object.assign(X.shadow.camera,{left:-2.4,right:2.4,top:4.2,bottom:-1.8,near:1,far:14});let U=new y7("#EAF0FF",0.35);U.position.set(4,2.5,2),Z.add(X,U,new i6("#FFF8EF","#B79C86",0.35));let E=new lJ(26,1,0.1,60),G=matchMedia("(prefers-reduced-motion: reduce)"),N,q=0,R=BW,B=1,D=!1,F="whole",I="",z,M=0,A=0,P=0,O=!1;function k(){if(!N)return;let h=N.bottom??-1.08,i=N.height,Q0=(h+i)/2,Z0=Math.tan(E.fov*Math.PI/360),F0=(Math.max((i-h)/2/Z0,N.radius*1.05/(Z0*E.aspect))+N.radius*0.45)/B;E.position.set(Math.sin(q)*Math.cos(R)*F0,Q0+Math.sin(R)*F0,Math.cos(q)*Math.cos(R)*F0),E.lookAt(0,Q0,0)}function T(h){if(M=0,O)return;if(z){let i=Math.min(1,(h-z.start)/z.length);if(z.step(1-(1-Math.max(0,i))**3),$.shadowMap.needsUpdate=!0,P&&h-P>90)A++;if(P=h,i>=1)z=void 0,P=0;if(A>25)return Q.fail()}if(k(),$.render(Z,E),J.dataset.frames=String(Number(J.dataset.frames||0)+1),z)p()}let p=()=>{if(!M&&!O)M=requestAnimationFrame(T)};function w(h,i){if(G.matches)i(1),z=void 0;else z={start:performance.now(),length:h,step:i};$.shadowMap.needsUpdate=!0,p()}function b(){let{clientWidth:h,clientHeight:i}=J;if(!h||!i)return;$.setSize(h,i,!1),E.aspect=h/i,E.updateProjectionMatrix(),p()}let s=new Map,C=0,a=()=>{let[h,i]=[...s.values()];return Math.hypot(h.x-i.x,h.y-i.y)},x=(h)=>{if(!s.size)C=0;s.set(h.pointerId,{x:h.clientX,y:h.clientY}),J.setPointerCapture(h.pointerId)},j=(h)=>{let i=s.get(h.pointerId);if(!i)return;let Q0=s.size===2?a():0,Z0=h.clientX-i.x,O0=h.clientY-i.y;if(s.set(h.pointerId,{x:h.clientX,y:h.clientY}),C+=Math.abs(Z0)+Math.abs(O0),s.size===2){if(D&&Q0)K0.zoom(a()/Q0);return}if(q-=Z0*0.01,D||h.pointerType==="mouse")R=Math.min(wG,Math.max(TG,R+O0*0.006));p()},c=(h)=>{if(s.delete(h.pointerId)&&h.type==="pointerup"&&C<8&&!s.size)Q.tap()},g=(h)=>{if(!D)return;h.preventDefault(),K0.zoom(Math.exp(-h.deltaY*0.0015))},u=(h)=>{h.preventDefault(),Q.fail()};J.addEventListener("pointerdown",x),J.addEventListener("pointermove",j),J.addEventListener("pointerup",c),J.addEventListener("pointercancel",c),J.addEventListener("wheel",g,{passive:!1}),J.addEventListener("webglcontextlost",u);let e=new ResizeObserver(b);e.observe(J);let K0={update(h,i){let Q0=JSON.stringify([h,i]);if(Q0===I)return;let Z0=!N,O0=i!==F,F0=N&&JSON.parse(I)[0].tiers.length!==h.tiers.length;if(I=Q0,F=i,N)Z.remove(N.group),N.dispose();N=CH(h,i),Z.add(N.group);let b0=N;if(i==="layers")w(O0?700:1,(C0)=>b0.spread(O0?C0:1));else if(Z0||F0)w(450,(C0)=>{b0.group.position.y=(1-C0)*0.18,b0.group.scale.setScalar(0.96+0.04*C0)});else z=void 0,$.shadowMap.needsUpdate=!0,p();if(O0&&i==="cut")q=0},resize:b,rotate(h){let i=q;w(280,(Q0)=>{q=i+h*Q0})},zoom(h){B=Math.min(jG,Math.max(SG,B*h)),p()},reset(){q=0,R=BW,B=1,p()},setFull(h){if(D=h,J.classList.toggle("full",h),!h)R=BW,B=1;b()},dispose(){O=!0,cancelAnimationFrame(M),e.disconnect(),J.removeEventListener("pointerdown",x),J.removeEventListener("pointermove",j),J.removeEventListener("pointerup",c),J.removeEventListener("pointercancel",c),J.removeEventListener("wheel",g),J.removeEventListener("webglcontextlost",u),N?.dispose(),Y.dispose(),H.dispose(),K.dispose(),$.dispose(),$.forceContextLoss()}};return b(),K0}export{L1 as createViewer};
