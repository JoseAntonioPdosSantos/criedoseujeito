import{e as wJ,f as cY,g as gZ,h as nY,i as o9,j as W9,k as Y9,l as e7,m as xJ,n as d0}from"./chunk-qw83rtwk.js";var jK="187";var vK=0,$$=1,fK=2;var w7=1,v6=2,e8=3,J7=0,rJ=1,_J=2,B8=0,S7=1,Z$=2,K$=3,W$=4,bK=5;var Q7=100,yK=101,hK=102,xK=103,gK=104,pK=200,mK=201,uK=202,lK=203,dK=204,cK=205,nK=206,sK=207,iK=208,oK=209,aK=210,rK=211,tK=212,eK=213,JW=214,QW=0,$W=1,ZW=2,Y$=3,KW=4,WW=5,YW=6,XW=7,HW=0,UW=1,NW=2,T9=0,X$=1,H$=2,U$=3,N$=4,E$=5,q$=6,j7=7;var v7=301,$7=302,f6=303,b6=304,f7=1000,y6=1001,EW=1002,Z8=1003,qW=1004;var b7=1005;var E9=1006,h6=1007;var K8=1008;var B9=1009,FW=1010,DW=1011,y7=1012,F$=1013,W8=1014,l9=1015,w9=1016,D$=1017,O$=1018,I8=1020,OW=35902,RW=35899,GW=1021,MW=1022,d9=1023,Z7=1026,Y8=1027,LW=1028,R$=1029,_8=1030,G$=1031;var M$=1033,x6=33776,g6=33777,p6=33778,m6=33779,L$=35840,V$=35841,B$=35842,I$=35843,_$=36196,A$=37492,P$=37496,z$=37488,C$=37489,u6=37490,k$=37491,T$=37808,w$=37809,S$=37810,j$=37811,v$=37812,f$=37813,b$=37814,y$=37815,h$=37816,x$=37817,g$=37818,p$=37819,m$=37820,u$=37821,l$=36492,d$=36494,c$=36495,n$=36283,s$=36284,l6=36285,i$=36286;var o$=0,VW=1,A8="",d6="srgb",a$="srgb-linear",r$="linear",BJ="srgb";var BW=512,IW=513,_W=514,t$=515,AW=516,PW=517,e$=518,JZ=519;var QZ="300 es",$Z=2000;function JX(J){for(let Q=J.length-1;Q>=0;--Q)if(J[Q]>=65535)return!0;return!1}function QX(J){return ArrayBuffer.isView(J)&&!(J instanceof DataView)}function A7(J){return document.createElementNS("http://www.w3.org/1999/xhtml",J)}function zW(){let J=A7("canvas");return J.style.display="block",J}var tZ={},r8=null;function P7(...J){let Q="THREE."+J.shift();if(r8)r8("log",Q,...J);else console.log(Q,...J)}function CW(J){let Q=J[0];if(typeof Q==="string"&&Q.startsWith("TSL:")){let $=J[1];if($&&$.isStackTrace)J[0]+=" "+$.getLocation();else J[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return J}function o0(...J){J=CW(J);let Q="THREE."+J.shift();if(r8)r8("warn",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.warn($.getError(Q));else console.warn(Q,...J)}}function a0(...J){J=CW(J);let Q="THREE."+J.shift();if(r8)r8("error",Q,...J);else{let $=J[0];if($&&$.isStackTrace)console.error($.getError(Q));else console.error(Q,...J)}}function M8(...J){let Q=J.join(" ");if(Q in tZ)return;tZ[Q]=!0,o0(...J)}function kW(J,Q,$){return new Promise(function(Z,K){function W(){switch(J.clientWaitSync(Q,J.SYNC_FLUSH_COMMANDS_BIT,0)){case J.WAIT_FAILED:K();break;case J.TIMEOUT_EXPIRED:setTimeout(W,$);break;default:Z()}}setTimeout(W,$)})}var TW={[0]:0,[2]:6,[4]:4,[3]:5,[1]:1,[6]:2,[7]:7,[5]:3};class c9{addEventListener(J,Q){if(this._listeners===void 0)this._listeners={};let $=this._listeners;if($[J]===void 0)$[J]=[];if($[J].indexOf(Q)===-1)$[J].push(Q)}hasEventListener(J,Q){let $=this._listeners;if($===void 0)return!1;return $[J]!==void 0&&$[J].indexOf(Q)!==-1}removeEventListener(J,Q){let $=this._listeners;if($===void 0)return;let Z=$[J];if(Z!==void 0){let K=Z.indexOf(Q);if(K!==-1)Z.splice(K,1)}}dispatchEvent(J){let Q=this._listeners;if(Q===void 0)return;let $=Q[J.type];if($!==void 0){J.target=this;let Z=$.slice(0);for(let K=0,W=Z.length;K<W;K++)Z[K].call(this,J);J.target=null}}}var oJ=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var kQ=Math.PI/180,T6=180/Math.PI;function X8(){let J=Math.random()*4294967295|0,Q=Math.random()*4294967295|0,$=Math.random()*4294967295|0,Z=Math.random()*4294967295|0;return(oJ[J&255]+oJ[J>>8&255]+oJ[J>>16&255]+oJ[J>>24&255]+"-"+oJ[Q&255]+oJ[Q>>8&255]+"-"+oJ[Q>>16&15|64]+oJ[Q>>24&255]+"-"+oJ[$&63|128]+oJ[$>>8&255]+"-"+oJ[$>>16&255]+oJ[$>>24&255]+oJ[Z&255]+oJ[Z>>8&255]+oJ[Z>>16&255]+oJ[Z>>24&255]).toLowerCase()}function WJ(J,Q,$){return Math.max(Q,Math.min($,J))}function $X(J,Q){return(J%Q+Q)%Q}function TQ(J,Q,$){return(1-$)*J+$*Q}function wW(J){return Math.pow(2,Math.floor(Math.log(J)/Math.LN2))}function c6(J){switch(J.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function SW(J,Q){if(Q.constructor===Float32Array)return J;let $=c6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(J/$,-1)}function jW(J,Q){if(Q.constructor===Float32Array)return J;let $=c6(Q);if($===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(J*$)}class X0{static{this.prototype.isVector2=!0}constructor(J=0,Q=0){this.x=J,this.y=Q}get width(){return this.x}set width(J){this.x=J}get height(){return this.y}set height(J){this.y=J}set(J,Q){return this.x=J,this.y=Q,this}setScalar(J){return this.x=J,this.y=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;default:throw new Error("THREE.Vector2: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y)}copy(J){return this.x=J.x,this.y=J.y,this}add(J){return this.x+=J.x,this.y+=J.y,this}addScalar(J){return this.x+=J,this.y+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this}subScalar(J){return this.x-=J,this.y-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this}multiply(J){return this.x*=J.x,this.y*=J.y,this}multiplyScalar(J){return this.x*=J,this.y*=J,this}divide(J){return this.x/=J.x,this.y/=J.y,this}divideScalar(J){return this.multiplyScalar(1/J)}applyMatrix3(J){let Q=this.x,$=this.y,Z=J.elements;return this.x=Z[0]*Q+Z[3]*$+Z[6],this.y=Z[1]*Q+Z[4]*$+Z[7],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this}clamp(J,Q){return this.x=WJ(this.x,J.x,Q.x),this.y=WJ(this.y,J.y,Q.y),this}clampScalar(J,Q){return this.x=WJ(this.x,J,Q),this.y=WJ(this.y,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(WJ($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(J){return this.x*J.x+this.y*J.y}cross(J){return this.x*J.y-this.y*J.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(WJ($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y;return Q*Q+$*$}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this}equals(J){return J.x===this.x&&J.y===this.y}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this}rotateAround(J,Q){let $=Math.cos(Q),Z=Math.sin(Q),K=this.x-J.x,W=this.y-J.y;return this.x=K*$-W*Z+J.x,this.y=K*Z+W*$+J.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class I9{constructor(J=0,Q=0,$=0,Z=1){this.isQuaternion=!0,this._x=J,this._y=Q,this._z=$,this._w=Z}static slerpFlat(J,Q,$,Z,K,W,Y){let X=$[Z+0],H=$[Z+1],U=$[Z+2],N=$[Z+3],q=K[W+0],E=K[W+1],G=K[W+2],O=K[W+3];if(N!==O||X!==q||H!==E||U!==G){let _=X*q+H*E+U*G+N*O;if(_<0)q=-q,E=-E,G=-G,O=-O,_=-_;let M=1-Y;if(_<0.9995){let F=Math.acos(_),L=Math.sin(F);M=Math.sin(M*F)/L,Y=Math.sin(Y*F)/L,X=X*M+q*Y,H=H*M+E*Y,U=U*M+G*Y,N=N*M+O*Y}else{X=X*M+q*Y,H=H*M+E*Y,U=U*M+G*Y,N=N*M+O*Y;let F=1/Math.sqrt(X*X+H*H+U*U+N*N);X*=F,H*=F,U*=F,N*=F}}J[Q]=X,J[Q+1]=H,J[Q+2]=U,J[Q+3]=N}static multiplyQuaternionsFlat(J,Q,$,Z,K,W){let Y=$[Z],X=$[Z+1],H=$[Z+2],U=$[Z+3],N=K[W],q=K[W+1],E=K[W+2],G=K[W+3];return J[Q]=Y*G+U*N+X*E-H*q,J[Q+1]=X*G+U*q+H*N-Y*E,J[Q+2]=H*G+U*E+Y*q-X*N,J[Q+3]=U*G-Y*N-X*q-H*E,J}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get w(){return this._w}set w(J){this._w=J,this._onChangeCallback()}set(J,Q,$,Z){return this._x=J,this._y=Q,this._z=$,this._w=Z,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(J){return this._x=J.x,this._y=J.y,this._z=J.z,this._w=J.w,this._onChangeCallback(),this}setFromEuler(J,Q=!0){let{_x:$,_y:Z,_z:K,_order:W}=J,Y=Math.cos,X=Math.sin,H=Y($/2),U=Y(Z/2),N=Y(K/2),q=X($/2),E=X(Z/2),G=X(K/2);switch(W){case"XYZ":this._x=q*U*N+H*E*G,this._y=H*E*N-q*U*G,this._z=H*U*G+q*E*N,this._w=H*U*N-q*E*G;break;case"YXZ":this._x=q*U*N+H*E*G,this._y=H*E*N-q*U*G,this._z=H*U*G-q*E*N,this._w=H*U*N+q*E*G;break;case"ZXY":this._x=q*U*N-H*E*G,this._y=H*E*N+q*U*G,this._z=H*U*G+q*E*N,this._w=H*U*N-q*E*G;break;case"ZYX":this._x=q*U*N-H*E*G,this._y=H*E*N+q*U*G,this._z=H*U*G-q*E*N,this._w=H*U*N+q*E*G;break;case"YZX":this._x=q*U*N+H*E*G,this._y=H*E*N+q*U*G,this._z=H*U*G-q*E*N,this._w=H*U*N-q*E*G;break;case"XZY":this._x=q*U*N-H*E*G,this._y=H*E*N-q*U*G,this._z=H*U*G+q*E*N,this._w=H*U*N+q*E*G;break;default:o0("Quaternion: .setFromEuler() encountered an unknown order: "+W)}if(Q===!0)this._onChangeCallback();return this}setFromAxisAngle(J,Q){let $=Q/2,Z=Math.sin($);return this._x=J.x*Z,this._y=J.y*Z,this._z=J.z*Z,this._w=Math.cos($),this._onChangeCallback(),this}setFromRotationMatrix(J){let Q=J.elements,$=Q[0],Z=Q[4],K=Q[8],W=Q[1],Y=Q[5],X=Q[9],H=Q[2],U=Q[6],N=Q[10],q=$+Y+N;if(q>0){let E=0.5/Math.sqrt(q+1);this._w=0.25/E,this._x=(U-X)*E,this._y=(K-H)*E,this._z=(W-Z)*E}else if($>Y&&$>N){let E=2*Math.sqrt(1+$-Y-N);this._w=(U-X)/E,this._x=0.25*E,this._y=(Z+W)/E,this._z=(K+H)/E}else if(Y>N){let E=2*Math.sqrt(1+Y-$-N);this._w=(K-H)/E,this._x=(Z+W)/E,this._y=0.25*E,this._z=(X+U)/E}else{let E=2*Math.sqrt(1+N-$-Y);this._w=(W-Z)/E,this._x=(K+H)/E,this._y=(X+U)/E,this._z=0.25*E}return this._onChangeCallback(),this}setFromUnitVectors(J,Q){let $=J.dot(Q)+1;if($<0.00000001)if($=0,Math.abs(J.x)>Math.abs(J.z))this._x=-J.y,this._y=J.x,this._z=0,this._w=$;else this._x=0,this._y=-J.z,this._z=J.y,this._w=$;else this._x=J.y*Q.z-J.z*Q.y,this._y=J.z*Q.x-J.x*Q.z,this._z=J.x*Q.y-J.y*Q.x,this._w=$;return this.normalize()}angleTo(J){return 2*Math.acos(Math.abs(WJ(this.dot(J),-1,1)))}rotateTowards(J,Q){let $=this.angleTo(J);if($===0)return this;let Z=Math.min(1,Q/$);return this.slerp(J,Z),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(J){return this._x*J._x+this._y*J._y+this._z*J._z+this._w*J._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let J=this.length();if(J===0)this._x=0,this._y=0,this._z=0,this._w=1;else J=1/J,this._x=this._x*J,this._y=this._y*J,this._z=this._z*J,this._w=this._w*J;return this._onChangeCallback(),this}multiply(J){return this.multiplyQuaternions(this,J)}premultiply(J){return this.multiplyQuaternions(J,this)}multiplyQuaternions(J,Q){let{_x:$,_y:Z,_z:K,_w:W}=J,Y=Q._x,X=Q._y,H=Q._z,U=Q._w;return this._x=$*U+W*Y+Z*H-K*X,this._y=Z*U+W*X+K*Y-$*H,this._z=K*U+W*H+$*X-Z*Y,this._w=W*U-$*Y-Z*X-K*H,this._onChangeCallback(),this}slerp(J,Q){let{_x:$,_y:Z,_z:K,_w:W}=J,Y=this.dot(J);if(Y<0)$=-$,Z=-Z,K=-K,W=-W,Y=-Y;let X=1-Q;if(Y<0.9995){let H=Math.acos(Y),U=Math.sin(H);X=Math.sin(X*H)/U,Q=Math.sin(Q*H)/U,this._x=this._x*X+$*Q,this._y=this._y*X+Z*Q,this._z=this._z*X+K*Q,this._w=this._w*X+W*Q,this._onChangeCallback()}else this._x=this._x*X+$*Q,this._y=this._y*X+Z*Q,this._z=this._z*X+K*Q,this._w=this._w*X+W*Q,this.normalize();return this}slerpQuaternions(J,Q,$){return this.copy(J).slerp(Q,$)}random(){let J=2*Math.PI*Math.random(),Q=2*Math.PI*Math.random(),$=Math.random(),Z=Math.sqrt(1-$),K=Math.sqrt($);return this.set(Z*Math.sin(J),Z*Math.cos(J),K*Math.sin(Q),K*Math.cos(Q))}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._w===this._w}fromArray(J,Q=0){return this._x=J[Q],this._y=J[Q+1],this._z=J[Q+2],this._w=J[Q+3],this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._w,J}fromBufferAttribute(J,Q){return this._x=J.getX(Q),this._y=J.getY(Q),this._z=J.getZ(Q),this._w=J.getW(Q),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class x{static{this.prototype.isVector3=!0}constructor(J=0,Q=0,$=0){this.x=J,this.y=Q,this.z=$}set(J,Q,$){if($===void 0)$=this.z;return this.x=J,this.y=Q,this.z=$,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;default:throw new Error("THREE.Vector3: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this}multiplyVectors(J,Q){return this.x=J.x*Q.x,this.y=J.y*Q.y,this.z=J.z*Q.z,this}applyEuler(J){return this.applyQuaternion(eZ.setFromEuler(J))}applyAxisAngle(J,Q){return this.applyQuaternion(eZ.setFromAxisAngle(J,Q))}applyMatrix3(J){let Q=this.x,$=this.y,Z=this.z,K=J.elements;return this.x=K[0]*Q+K[3]*$+K[6]*Z,this.y=K[1]*Q+K[4]*$+K[7]*Z,this.z=K[2]*Q+K[5]*$+K[8]*Z,this}applyNormalMatrix(J){return this.applyMatrix3(J).normalize()}applyMatrix4(J){let Q=this.x,$=this.y,Z=this.z,K=J.elements,W=1/(K[3]*Q+K[7]*$+K[11]*Z+K[15]);return this.x=(K[0]*Q+K[4]*$+K[8]*Z+K[12])*W,this.y=(K[1]*Q+K[5]*$+K[9]*Z+K[13])*W,this.z=(K[2]*Q+K[6]*$+K[10]*Z+K[14])*W,this}applyQuaternion(J){let Q=this.x,$=this.y,Z=this.z,K=J.x,W=J.y,Y=J.z,X=J.w,H=2*(W*Z-Y*$),U=2*(Y*Q-K*Z),N=2*(K*$-W*Q);return this.x=Q+X*H+W*N-Y*U,this.y=$+X*U+Y*H-K*N,this.z=Z+X*N+K*U-W*H,this}project(J){return this.applyMatrix4(J.matrixWorldInverse).applyMatrix4(J.projectionMatrix)}unproject(J){return this.applyMatrix4(J.projectionMatrixInverse).applyMatrix4(J.matrixWorld)}transformDirection(J){let Q=this.x,$=this.y,Z=this.z,K=J.elements;return this.x=K[0]*Q+K[4]*$+K[8]*Z,this.y=K[1]*Q+K[5]*$+K[9]*Z,this.z=K[2]*Q+K[6]*$+K[10]*Z,this.normalize()}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this}divideScalar(J){return this.multiplyScalar(1/J)}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this}clamp(J,Q){return this.x=WJ(this.x,J.x,Q.x),this.y=WJ(this.y,J.y,Q.y),this.z=WJ(this.z,J.z,Q.z),this}clampScalar(J,Q){return this.x=WJ(this.x,J,Q),this.y=WJ(this.y,J,Q),this.z=WJ(this.z,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(WJ($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this}cross(J){return this.crossVectors(this,J)}crossVectors(J,Q){let{x:$,y:Z,z:K}=J,W=Q.x,Y=Q.y,X=Q.z;return this.x=Z*X-K*Y,this.y=K*W-$*X,this.z=$*Y-Z*W,this}projectOnVector(J){let Q=J.lengthSq();if(Q===0)return this.set(0,0,0);let $=J.dot(this)/Q;return this.copy(J).multiplyScalar($)}projectOnPlane(J){return wQ.copy(this).projectOnVector(J),this.sub(wQ)}reflect(J){return this.sub(wQ.copy(J).multiplyScalar(2*this.dot(J)))}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(WJ($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y,Z=this.z-J.z;return Q*Q+$*$+Z*Z}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)+Math.abs(this.z-J.z)}setFromSpherical(J){return this.setFromSphericalCoords(J.radius,J.phi,J.theta)}setFromSphericalCoords(J,Q,$){let Z=Math.sin(Q)*J;return this.x=Z*Math.sin($),this.y=Math.cos(Q)*J,this.z=Z*Math.cos($),this}setFromCylindrical(J){return this.setFromCylindricalCoords(J.radius,J.theta,J.y)}setFromCylindricalCoords(J,Q,$){return this.x=J*Math.sin(Q),this.y=$,this.z=J*Math.cos(Q),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this}setFromMatrixScale(J){let Q=this.setFromMatrixColumn(J,0).length(),$=this.setFromMatrixColumn(J,1).length(),Z=this.setFromMatrixColumn(J,2).length();return this.x=Q,this.y=$,this.z=Z,this}setFromMatrixColumn(J,Q){return this.fromArray(J.elements,Q*4)}setFromMatrix3Column(J,Q){return this.fromArray(J.elements,Q*3)}setFromEuler(J){return this.x=J._x,this.y=J._y,this.z=J._z,this}setFromColor(J){return this.x=J.r,this.y=J.g,this.z=J.b,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let J=Math.random()*Math.PI*2,Q=Math.random()*2-1,$=Math.sqrt(1-Q*Q);return this.x=$*Math.cos(J),this.y=Q,this.z=$*Math.sin(J),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var wQ=new x,eZ=new I9;class JJ{static{this.prototype.isMatrix3=!0}constructor(J,Q,$,Z,K,W,Y,X,H){if(this.elements=[1,0,0,0,1,0,0,0,1],J!==void 0)this.set(J,Q,$,Z,K,W,Y,X,H)}set(J,Q,$,Z,K,W,Y,X,H){let U=this.elements;return U[0]=J,U[1]=Z,U[2]=Y,U[3]=Q,U[4]=K,U[5]=X,U[6]=$,U[7]=W,U[8]=H,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],this}extractBasis(J,Q,$){return J.setFromMatrix3Column(this,0),Q.setFromMatrix3Column(this,1),$.setFromMatrix3Column(this,2),this}setFromMatrix4(J){let Q=J.elements;return this.set(Q[0],Q[4],Q[8],Q[1],Q[5],Q[9],Q[2],Q[6],Q[10]),this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,Z=Q.elements,K=this.elements,W=$[0],Y=$[3],X=$[6],H=$[1],U=$[4],N=$[7],q=$[2],E=$[5],G=$[8],O=Z[0],_=Z[3],M=Z[6],F=Z[1],L=Z[4],I=Z[7],A=Z[2],C=Z[5],w=Z[8];return K[0]=W*O+Y*F+X*A,K[3]=W*_+Y*L+X*C,K[6]=W*M+Y*I+X*w,K[1]=H*O+U*F+N*A,K[4]=H*_+U*L+N*C,K[7]=H*M+U*I+N*w,K[2]=q*O+E*F+G*A,K[5]=q*_+E*L+G*C,K[8]=q*M+E*I+G*w,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[3]*=J,Q[6]*=J,Q[1]*=J,Q[4]*=J,Q[7]*=J,Q[2]*=J,Q[5]*=J,Q[8]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[1],Z=J[2],K=J[3],W=J[4],Y=J[5],X=J[6],H=J[7],U=J[8];return Q*W*U-Q*Y*H-$*K*U+$*Y*X+Z*K*H-Z*W*X}invert(){let J=this.elements,Q=J[0],$=J[1],Z=J[2],K=J[3],W=J[4],Y=J[5],X=J[6],H=J[7],U=J[8],N=U*W-Y*H,q=Y*X-U*K,E=H*K-W*X,G=Q*N+$*q+Z*E;if(G===0)return this.set(0,0,0,0,0,0,0,0,0);let O=1/G;return J[0]=N*O,J[1]=(Z*H-U*$)*O,J[2]=(Y*$-Z*W)*O,J[3]=q*O,J[4]=(U*Q-Z*X)*O,J[5]=(Z*K-Y*Q)*O,J[6]=E*O,J[7]=($*X-H*Q)*O,J[8]=(W*Q-$*K)*O,this}transpose(){let J,Q=this.elements;return J=Q[1],Q[1]=Q[3],Q[3]=J,J=Q[2],Q[2]=Q[6],Q[6]=J,J=Q[5],Q[5]=Q[7],Q[7]=J,this}getNormalMatrix(J){return this.setFromMatrix4(J).invert().transpose()}transposeIntoArray(J){let Q=this.elements;return J[0]=Q[0],J[1]=Q[3],J[2]=Q[6],J[3]=Q[1],J[4]=Q[4],J[5]=Q[7],J[6]=Q[2],J[7]=Q[5],J[8]=Q[8],this}setUvTransform(J,Q,$,Z,K,W,Y){let X=Math.cos(K),H=Math.sin(K);return this.set($*X,$*H,-$*(X*W+H*Y)+W+J,-Z*H,Z*X,-Z*(-H*W+X*Y)+Y+Q,0,0,1),this}scale(J,Q){return M8("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(SQ.makeScale(J,Q)),this}rotate(J){return M8("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(SQ.makeRotation(-J)),this}translate(J,Q){return M8("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(SQ.makeTranslation(J,Q)),this}makeTranslation(J,Q){if(J.isVector2)this.set(1,0,J.x,0,1,J.y,0,0,1);else this.set(1,0,J,0,1,Q,0,0,1);return this}makeRotation(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,$,Q,0,0,0,1),this}makeScale(J,Q){return this.set(J,0,0,0,Q,0,0,0,1),this}equals(J){let Q=this.elements,$=J.elements;for(let Z=0;Z<9;Z++)if(Q[Z]!==$[Z])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<9;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J}clone(){return new this.constructor().fromArray(this.elements)}}var SQ=new JJ,JK=new JJ().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),QK=new JJ().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function ZX(){let J={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(K,W,Y){if(this.enabled===!1||W===Y||!W||!Y)return K;if(this.spaces[W].transfer==="srgb")K.r=u9(K.r),K.g=u9(K.g),K.b=u9(K.b);if(this.spaces[W].primaries!==this.spaces[Y].primaries)K.applyMatrix3(this.spaces[W].toXYZ),K.applyMatrix3(this.spaces[Y].fromXYZ);if(this.spaces[Y].transfer==="srgb")K.r=a8(K.r),K.g=a8(K.g),K.b=a8(K.b);return K},workingToColorSpace:function(K,W){return this.convert(K,this.workingColorSpace,W)},colorSpaceToWorking:function(K,W){return this.convert(K,W,this.workingColorSpace)},getPrimaries:function(K){return this.spaces[K].primaries},getTransfer:function(K){if(K==="")return"linear";return this.spaces[K].transfer},getToneMappingMode:function(K){return this.spaces[K].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(K,W=this.workingColorSpace){return K.fromArray(this.spaces[W].luminanceCoefficients)},define:function(K){Object.assign(this.spaces,K)},_getMatrix:function(K,W,Y){return K.copy(this.spaces[Y].fromXYZ).multiply(this.spaces[W].toXYZ)},_getDrawingBufferColorSpace:function(K){return this.spaces[K].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(K=this.workingColorSpace){return this.spaces[K].workingColorSpaceConfig.unpackColorSpace}},Q=[0.64,0.33,0.3,0.6,0.15,0.06],$=[0.2126,0.7152,0.0722],Z=[0.3127,0.329];return J.define({["srgb-linear"]:{primaries:Q,whitePoint:Z,transfer:"linear",toXYZ:JK,fromXYZ:QK,luminanceCoefficients:$,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:Q,whitePoint:Z,transfer:"srgb",toXYZ:JK,fromXYZ:QK,luminanceCoefficients:$,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),J}var UJ=ZX();function u9(J){return J<0.04045?J*0.0773993808:Math.pow(J*0.9478672986+0.0521327014,2.4)}function a8(J){return J<0.0031308?J*12.92:1.055*Math.pow(J,0.41666)-0.055}var j8;class ZZ{static getDataURL(J,Q="image/png"){if(/^data:/i.test(J.src))return J.src;if(typeof HTMLCanvasElement==="undefined")return J.src;let $;if(J instanceof HTMLCanvasElement)$=J;else{if(j8===void 0)j8=A7("canvas");j8.width=J.width,j8.height=J.height;let Z=j8.getContext("2d");if(J instanceof ImageData)Z.putImageData(J,0,0);else Z.drawImage(J,0,0,J.width,J.height);$=j8}return $.toDataURL(Q)}static sRGBToLinear(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap){let Q=A7("canvas");Q.width=J.width,Q.height=J.height;let $=Q.getContext("2d");$.drawImage(J,0,0,J.width,J.height);let Z=$.getImageData(0,0,J.width,J.height),K=Z.data;for(let W=0;W<K.length;W++)K[W]=u9(K[W]/255)*255;return $.putImageData(Z,0,0),Q}else if(J.data){let Q=J.data.slice(0);for(let $=0;$<Q.length;$++)if(Q instanceof Uint8Array||Q instanceof Uint8ClampedArray)Q[$]=Math.floor(u9(Q[$]/255)*255);else Q[$]=u9(Q[$]);return{data:Q,width:J.width,height:J.height}}else return o0("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),J}}var KX=0;class h7{constructor(J=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:KX++}),this.uuid=X8(),this.data=J,this.dataReady=!0,this.version=0}getSize(J){let Q=this.data;if(typeof HTMLVideoElement!=="undefined"&&Q instanceof HTMLVideoElement)J.set(Q.videoWidth,Q.videoHeight,0);else if(typeof VideoFrame!=="undefined"&&Q instanceof VideoFrame)J.set(Q.displayWidth,Q.displayHeight,0);else if(Q!==null)J.set(Q.width||0,Q.height||0,Q.depth||0);else J.set(0,0,0);return J}set needsUpdate(J){if(J===!0)this.version++}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.images[this.uuid]!==void 0)return J.images[this.uuid];let $={uuid:this.uuid,url:""},Z=this.data;if(Z!==null){let K;if(Array.isArray(Z)){K=[];for(let W=0,Y=Z.length;W<Y;W++)if(Z[W].isDataTexture)K.push(jQ(Z[W].image));else K.push(jQ(Z[W]))}else K=jQ(Z);$.url=K}if(!Q)J.images[this.uuid]=$;return $}}function jQ(J){if(typeof HTMLImageElement!=="undefined"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&J instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&J instanceof ImageBitmap)return ZZ.getDataURL(J);else if(J.data)return{data:Array.from(J.data),width:J.width,height:J.height,type:J.data.constructor.name};else return o0("Texture: Unable to serialize Texture."),{}}var WX=0,vQ=new x;class dJ extends c9{constructor(J=dJ.DEFAULT_IMAGE,Q=dJ.DEFAULT_MAPPING,$=1001,Z=1001,K=1006,W=1008,Y=1023,X=1009,H=dJ.DEFAULT_ANISOTROPY,U=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:WX++}),this.uuid=X8(),this.name="",this.source=new h7(J),this.mipmaps=[],this.mapping=Q,this.channel=0,this.wrapS=$,this.wrapT=Z,this.magFilter=K,this.minFilter=W,this.anisotropy=H,this.format=Y,this.internalFormat=null,this.type=X,this.offset=new X0(0,0),this.repeat=new X0(1,1),this.center=new X0(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new JJ,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=U,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=J&&J.depth&&J.depth>1?!0:!1,this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(vQ).x}get height(){return this.source.getSize(vQ).y}get depth(){return this.source.getSize(vQ).z}get image(){return this.source.data}set image(J){this.source.data=J}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(J){return this.name=J.name,this.source=J.source,this.mipmaps=J.mipmaps.slice(0),this.mapping=J.mapping,this.channel=J.channel,this.wrapS=J.wrapS,this.wrapT=J.wrapT,this.magFilter=J.magFilter,this.minFilter=J.minFilter,this.anisotropy=J.anisotropy,this.format=J.format,this.internalFormat=J.internalFormat,this.type=J.type,this.normalized=J.normalized,this.offset.copy(J.offset),this.repeat.copy(J.repeat),this.center.copy(J.center),this.rotation=J.rotation,this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrix.copy(J.matrix),this.generateMipmaps=J.generateMipmaps,this.mipmapsAutoUpdate=J.mipmapsAutoUpdate,this.premultiplyAlpha=J.premultiplyAlpha,this.flipY=J.flipY,this.unpackAlignment=J.unpackAlignment,this.colorSpace=J.colorSpace,this.renderTarget=J.renderTarget,this.isRenderTargetTexture=J.isRenderTargetTexture,this.isPMREMTexture=J.isPMREMTexture,this.isArrayTexture=J.isArrayTexture,this.userData=JSON.parse(JSON.stringify(J.userData)),this.needsUpdate=!0,this}setValues(J){for(let Q in J){let $=J[Q];if($===void 0){o0(`Texture.setValues(): parameter '${Q}' has value of undefined.`);continue}let Z=this[Q];if(Z===void 0){o0(`Texture.setValues(): property '${Q}' does not exist.`);continue}if(Z&&$&&(Z.isVector2&&$.isVector2))Z.copy($);else if(Z&&$&&(Z.isVector3&&$.isVector3))Z.copy($);else if(Z&&$&&(Z.isMatrix3&&$.isMatrix3))Z.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.textures[this.uuid]!==void 0)return J.textures[this.uuid];let $={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(J).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)$.userData=this.userData;if(!Q)J.textures[this.uuid]=$;return $}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(J){if(this.mapping!==300)return J;if(J.applyMatrix3(this.matrix),J.x<0||J.x>1)switch(this.wrapS){case 1000:J.x=J.x-Math.floor(J.x);break;case 1001:J.x=J.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.x)%2)===1)J.x=Math.ceil(J.x)-J.x;else J.x=J.x-Math.floor(J.x);break}if(J.y<0||J.y>1)switch(this.wrapT){case 1000:J.y=J.y-Math.floor(J.y);break;case 1001:J.y=J.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.y)%2)===1)J.y=Math.ceil(J.y)-J.y;else J.y=J.y-Math.floor(J.y);break}if(this.flipY)J.y=1-J.y;return J}set needsUpdate(J){if(J===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(J){if(J===!0)this.pmremVersion++}}dJ.DEFAULT_IMAGE=null;dJ.DEFAULT_MAPPING=300;dJ.DEFAULT_ANISOTROPY=1;class CJ{static{this.prototype.isVector4=!0}constructor(J=0,Q=0,$=0,Z=1){this.x=J,this.y=Q,this.z=$,this.w=Z}get width(){return this.z}set width(J){this.z=J}get height(){return this.w}set height(J){this.w=J}set(J,Q,$,Z){return this.x=J,this.y=Q,this.z=$,this.w=Z,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this.w=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setW(J){return this.w=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;case 3:this.w=Q;break;default:throw new Error("THREE.Vector4: index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this.w=J.w!==void 0?J.w:1,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this.w+=J.w,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this.w+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this.w=J.w+Q.w,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this.w+=J.w*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this.w-=J.w,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this.w-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this.w=J.w-Q.w,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this.w*=J.w,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this.w*=J,this}applyMatrix4(J){let Q=this.x,$=this.y,Z=this.z,K=this.w,W=J.elements;return this.x=W[0]*Q+W[4]*$+W[8]*Z+W[12]*K,this.y=W[1]*Q+W[5]*$+W[9]*Z+W[13]*K,this.z=W[2]*Q+W[6]*$+W[10]*Z+W[14]*K,this.w=W[3]*Q+W[7]*$+W[11]*Z+W[15]*K,this}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this.w/=J.w,this}divideScalar(J){return this.multiplyScalar(1/J)}setAxisAngleFromQuaternion(J){this.w=2*Math.acos(J.w);let Q=Math.sqrt(1-J.w*J.w);if(Q<0.0001)this.x=1,this.y=0,this.z=0;else this.x=J.x/Q,this.y=J.y/Q,this.z=J.z/Q;return this}setAxisAngleFromRotationMatrix(J){let Q,$,Z,K,W=0.01,Y=0.1,X=J.elements,H=X[0],U=X[4],N=X[8],q=X[1],E=X[5],G=X[9],O=X[2],_=X[6],M=X[10];if(Math.abs(U-q)<0.01&&Math.abs(N-O)<0.01&&Math.abs(G-_)<0.01){if(Math.abs(U+q)<0.1&&Math.abs(N+O)<0.1&&Math.abs(G+_)<0.1&&Math.abs(H+E+M-3)<0.1)return this.set(1,0,0,0),this;Q=Math.PI;let L=(H+1)/2,I=(E+1)/2,A=(M+1)/2,C=(U+q)/4,w=(N+O)/4,D=(G+_)/4;if(L>I&&L>A)if(L<0.01)$=0,Z=0.707106781,K=0.707106781;else $=Math.sqrt(L),Z=C/$,K=w/$;else if(I>A)if(I<0.01)$=0.707106781,Z=0,K=0.707106781;else Z=Math.sqrt(I),$=C/Z,K=D/Z;else if(A<0.01)$=0.707106781,Z=0.707106781,K=0;else K=Math.sqrt(A),$=w/K,Z=D/K;return this.set($,Z,K,Q),this}let F=Math.sqrt((_-G)*(_-G)+(N-O)*(N-O)+(q-U)*(q-U));if(Math.abs(F)<0.001)F=1;return this.x=(_-G)/F,this.y=(N-O)/F,this.z=(q-U)/F,this.w=Math.acos((H+E+M-1)/2),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this.w=Q[15],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this.w=Math.min(this.w,J.w),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this.w=Math.max(this.w,J.w),this}clamp(J,Q){return this.x=WJ(this.x,J.x,Q.x),this.y=WJ(this.y,J.y,Q.y),this.z=WJ(this.z,J.z,Q.z),this.w=WJ(this.w,J.w,Q.w),this}clampScalar(J,Q){return this.x=WJ(this.x,J,Q),this.y=WJ(this.y,J,Q),this.z=WJ(this.z,J,Q),this.w=WJ(this.w,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(WJ($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z+this.w*J.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this.w+=(J.w-this.w)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this.w=J.w+(Q.w-J.w)*$,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z&&J.w===this.w}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this.w=J[Q+3],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J[Q+3]=this.w,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this.w=J.getW(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class KZ extends c9{constructor(J=1,Q=1,$={}){super();$=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},$),this.isRenderTarget=!0,this.width=J,this.height=Q,this.depth=$.depth,this.scissor=new CJ(0,0,J,Q),this.scissorTest=!1,this.viewport=new CJ(0,0,J,Q),this.textures=[];let Z=$.count;for(let K=0;K<Z;K++)this.textures[K]=new dJ({width:J,height:Q,depth:$.depth}),this.textures[K].isRenderTargetTexture=!0,this.textures[K].renderTarget=this;this._setTextureOptions($),this.depthBuffer=$.depthBuffer,this.stencilBuffer=$.stencilBuffer,this.resolveColorBuffer=$.resolveColorBuffer,this.resolveDepthBuffer=$.resolveDepthBuffer,this.resolveStencilBuffer=$.resolveStencilBuffer,this.storeMultisampledColorBuffer=$.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=$.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=$.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=$.depthTexture,this.samples=$.samples,this.multiview=$.multiview,this.useArrayDepthTexture=$.useArrayDepthTexture}_setTextureOptions(J={}){let Q={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(J.mapping!==void 0)Q.mapping=J.mapping;if(J.wrapS!==void 0)Q.wrapS=J.wrapS;if(J.wrapT!==void 0)Q.wrapT=J.wrapT;if(J.wrapR!==void 0)Q.wrapR=J.wrapR;if(J.magFilter!==void 0)Q.magFilter=J.magFilter;if(J.minFilter!==void 0)Q.minFilter=J.minFilter;if(J.format!==void 0)Q.format=J.format;if(J.type!==void 0)Q.type=J.type;if(J.anisotropy!==void 0)Q.anisotropy=J.anisotropy;if(J.colorSpace!==void 0)Q.colorSpace=J.colorSpace;if(J.flipY!==void 0)Q.flipY=J.flipY;if(J.generateMipmaps!==void 0)Q.generateMipmaps=J.generateMipmaps;if(J.mipmapsAutoUpdate!==void 0)Q.mipmapsAutoUpdate=J.mipmapsAutoUpdate;if(J.internalFormat!==void 0)Q.internalFormat=J.internalFormat;for(let $=0;$<this.textures.length;$++)this.textures[$].setValues(Q)}get texture(){return this.textures[0]}set texture(J){this.textures[0]=J}set depthTexture(J){if(this._depthTexture!==null&&this._depthTexture.renderTarget===this)this._depthTexture.renderTarget=null;if(J!==null&&J.renderTarget===null)J.renderTarget=this;this._depthTexture=J}get depthTexture(){return this._depthTexture}setSize(J,Q,$=1){if(this.width!==J||this.height!==Q||this.depth!==$){this.width=J,this.height=Q,this.depth=$;for(let Z=0,K=this.textures.length;Z<K;Z++)if(this.textures[Z].image.width=J,this.textures[Z].image.height=Q,this.textures[Z].image.depth=$,this.textures[Z].isData3DTexture!==!0)this.textures[Z].isArrayTexture=this.textures[Z].image.depth>1;this.dispose()}this.viewport.set(0,0,J,Q),this.scissor.set(0,0,J,Q)}clone(){return new this.constructor().copy(this)}copy(J){this.width=J.width,this.height=J.height,this.depth=J.depth,this.scissor.copy(J.scissor),this.scissorTest=J.scissorTest,this.viewport.copy(J.viewport),this.textures.length=0;for(let Q=0,$=J.textures.length;Q<$;Q++){this.textures[Q]=J.textures[Q].clone(),this.textures[Q].isRenderTargetTexture=!0,this.textures[Q].renderTarget=this;let Z=Object.assign({},J.textures[Q].image);this.textures[Q].source=new h7(Z)}if(this.depthBuffer=J.depthBuffer,this.stencilBuffer=J.stencilBuffer,this.resolveColorBuffer=J.resolveColorBuffer,this.resolveDepthBuffer=J.resolveDepthBuffer,this.resolveStencilBuffer=J.resolveStencilBuffer,this.storeMultisampledColorBuffer=J.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=J.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=J.storeMultisampledStencilBuffer,J.depthTexture!==null)if(J.depthTexture.renderTarget===J){let Q=J.depthTexture.clone();Q.renderTarget=null,this.depthTexture=Q}else this.depthTexture=J.depthTexture;else this.depthTexture=null;return this.samples=J.samples,this.multiview=J.multiview,this.useArrayDepthTexture=J.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class q9 extends KZ{constructor(J=1,Q=1,$={}){super(J,Q,$);this.isWebGLRenderTarget=!0}}class n6 extends dJ{constructor(J=null,Q=1,$=1,Z=1){super(null);this.isDataArrayTexture=!0,this.image={data:J,width:Q,height:$,depth:Z},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}addLayerUpdate(J){this.layerUpdates.add(J)}clearLayerUpdates(){this.layerUpdates.clear()}}class WZ extends dJ{constructor(J=null,Q=1,$=1,Z=1){super(null);this.isData3DTexture=!0,this.image={data:J,width:Q,height:$,depth:Z},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(J){return super.copy(J),this.wrapR=J.wrapR,this}}class GJ{static{this.prototype.isMatrix4=!0}constructor(J,Q,$,Z,K,W,Y,X,H,U,N,q,E,G,O,_){if(this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],J!==void 0)this.set(J,Q,$,Z,K,W,Y,X,H,U,N,q,E,G,O,_)}set(J,Q,$,Z,K,W,Y,X,H,U,N,q,E,G,O,_){let M=this.elements;return M[0]=J,M[4]=Q,M[8]=$,M[12]=Z,M[1]=K,M[5]=W,M[9]=Y,M[13]=X,M[2]=H,M[6]=U,M[10]=N,M[14]=q,M[3]=E,M[7]=G,M[11]=O,M[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new GJ().fromArray(this.elements)}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],Q[9]=$[9],Q[10]=$[10],Q[11]=$[11],Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],Q[15]=$[15],this}copyPosition(J){let Q=this.elements,$=J.elements;return Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],this}setFromMatrix3(J){let Q=J.elements;return this.set(Q[0],Q[3],Q[6],0,Q[1],Q[4],Q[7],0,Q[2],Q[5],Q[8],0,0,0,0,1),this}extractBasis(J,Q,$){if(this.determinantAffine()===0)return J.set(1,0,0),Q.set(0,1,0),$.set(0,0,1),this;return J.setFromMatrixColumn(this,0),Q.setFromMatrixColumn(this,1),$.setFromMatrixColumn(this,2),this}makeBasis(J,Q,$){return this.set(J.x,Q.x,$.x,0,J.y,Q.y,$.y,0,J.z,Q.z,$.z,0,0,0,0,1),this}extractRotation(J){if(J.determinantAffine()===0)return this.identity();let Q=this.elements,$=J.elements,Z=1/v8.setFromMatrixColumn(J,0).length(),K=1/v8.setFromMatrixColumn(J,1).length(),W=1/v8.setFromMatrixColumn(J,2).length();return Q[0]=$[0]*Z,Q[1]=$[1]*Z,Q[2]=$[2]*Z,Q[3]=0,Q[4]=$[4]*K,Q[5]=$[5]*K,Q[6]=$[6]*K,Q[7]=0,Q[8]=$[8]*W,Q[9]=$[9]*W,Q[10]=$[10]*W,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromEuler(J){let Q=this.elements,$=J.x,Z=J.y,K=J.z,W=Math.cos($),Y=Math.sin($),X=Math.cos(Z),H=Math.sin(Z),U=Math.cos(K),N=Math.sin(K);if(J.order==="XYZ"){let q=W*U,E=W*N,G=Y*U,O=Y*N;Q[0]=X*U,Q[4]=-X*N,Q[8]=H,Q[1]=E+G*H,Q[5]=q-O*H,Q[9]=-Y*X,Q[2]=O-q*H,Q[6]=G+E*H,Q[10]=W*X}else if(J.order==="YXZ"){let q=X*U,E=X*N,G=H*U,O=H*N;Q[0]=q+O*Y,Q[4]=G*Y-E,Q[8]=W*H,Q[1]=W*N,Q[5]=W*U,Q[9]=-Y,Q[2]=E*Y-G,Q[6]=O+q*Y,Q[10]=W*X}else if(J.order==="ZXY"){let q=X*U,E=X*N,G=H*U,O=H*N;Q[0]=q-O*Y,Q[4]=-W*N,Q[8]=G+E*Y,Q[1]=E+G*Y,Q[5]=W*U,Q[9]=O-q*Y,Q[2]=-W*H,Q[6]=Y,Q[10]=W*X}else if(J.order==="ZYX"){let q=W*U,E=W*N,G=Y*U,O=Y*N;Q[0]=X*U,Q[4]=G*H-E,Q[8]=q*H+O,Q[1]=X*N,Q[5]=O*H+q,Q[9]=E*H-G,Q[2]=-H,Q[6]=Y*X,Q[10]=W*X}else if(J.order==="YZX"){let q=W*X,E=W*H,G=Y*X,O=Y*H;Q[0]=X*U,Q[4]=O-q*N,Q[8]=G*N+E,Q[1]=N,Q[5]=W*U,Q[9]=-Y*U,Q[2]=-H*U,Q[6]=E*N+G,Q[10]=q-O*N}else if(J.order==="XZY"){let q=W*X,E=W*H,G=Y*X,O=Y*H;Q[0]=X*U,Q[4]=-N,Q[8]=H*U,Q[1]=q*N+O,Q[5]=W*U,Q[9]=E*N-G,Q[2]=G*N-E,Q[6]=Y*U,Q[10]=O*N+q}return Q[3]=0,Q[7]=0,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromQuaternion(J){return this.compose(YX,J,XX)}lookAt(J,Q,$){let Z=this.elements;if(X9.subVectors(J,Q),X9.lengthSq()===0)X9.z=1;if(X9.normalize(),t9.crossVectors($,X9),t9.lengthSq()===0){if(Math.abs($.z)===1)X9.x+=0.0001;else X9.z+=0.0001;X9.normalize(),t9.crossVectors($,X9)}return t9.normalize(),Z6.crossVectors(X9,t9),Z[0]=t9.x,Z[4]=Z6.x,Z[8]=X9.x,Z[1]=t9.y,Z[5]=Z6.y,Z[9]=X9.y,Z[2]=t9.z,Z[6]=Z6.z,Z[10]=X9.z,this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,Z=Q.elements,K=this.elements,W=$[0],Y=$[4],X=$[8],H=$[12],U=$[1],N=$[5],q=$[9],E=$[13],G=$[2],O=$[6],_=$[10],M=$[14],F=$[3],L=$[7],I=$[11],A=$[15],C=Z[0],w=Z[4],D=Z[8],R=Z[12],V=Z[1],S=Z[5],B=Z[9],k=Z[13],v=Z[2],z=Z[6],f=Z[10],h=Z[14],b=Z[3],Q0=Z[7],c=Z[11],e=Z[15];return K[0]=W*C+Y*V+X*v+H*b,K[4]=W*w+Y*S+X*z+H*Q0,K[8]=W*D+Y*B+X*f+H*c,K[12]=W*R+Y*k+X*h+H*e,K[1]=U*C+N*V+q*v+E*b,K[5]=U*w+N*S+q*z+E*Q0,K[9]=U*D+N*B+q*f+E*c,K[13]=U*R+N*k+q*h+E*e,K[2]=G*C+O*V+_*v+M*b,K[6]=G*w+O*S+_*z+M*Q0,K[10]=G*D+O*B+_*f+M*c,K[14]=G*R+O*k+_*h+M*e,K[3]=F*C+L*V+I*v+A*b,K[7]=F*w+L*S+I*z+A*Q0,K[11]=F*D+L*B+I*f+A*c,K[15]=F*R+L*k+I*h+A*e,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[4]*=J,Q[8]*=J,Q[12]*=J,Q[1]*=J,Q[5]*=J,Q[9]*=J,Q[13]*=J,Q[2]*=J,Q[6]*=J,Q[10]*=J,Q[14]*=J,Q[3]*=J,Q[7]*=J,Q[11]*=J,Q[15]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[4],Z=J[8],K=J[12],W=J[1],Y=J[5],X=J[9],H=J[13],U=J[2],N=J[6],q=J[10],E=J[14],G=J[3],O=J[7],_=J[11],M=J[15],F=X*E-H*q,L=Y*E-H*N,I=Y*q-X*N,A=W*E-H*U,C=W*q-X*U,w=W*N-Y*U;return Q*(O*F-_*L+M*I)-$*(G*F-_*A+M*C)+Z*(G*L-O*A+M*w)-K*(G*I-O*C+_*w)}determinantAffine(){let J=this.elements,Q=J[0],$=J[4],Z=J[8],K=J[1],W=J[5],Y=J[9],X=J[2],H=J[6],U=J[10];return Q*(W*U-Y*H)-$*(K*U-Y*X)+Z*(K*H-W*X)}transpose(){let J=this.elements,Q;return Q=J[1],J[1]=J[4],J[4]=Q,Q=J[2],J[2]=J[8],J[8]=Q,Q=J[6],J[6]=J[9],J[9]=Q,Q=J[3],J[3]=J[12],J[12]=Q,Q=J[7],J[7]=J[13],J[13]=Q,Q=J[11],J[11]=J[14],J[14]=Q,this}setPosition(J,Q,$){let Z=this.elements;if(J.isVector3)Z[12]=J.x,Z[13]=J.y,Z[14]=J.z;else Z[12]=J,Z[13]=Q,Z[14]=$;return this}invert(){let J=this.elements,Q=J[0],$=J[1],Z=J[2],K=J[3],W=J[4],Y=J[5],X=J[6],H=J[7],U=J[8],N=J[9],q=J[10],E=J[11],G=J[12],O=J[13],_=J[14],M=J[15],F=Q*Y-$*W,L=Q*X-Z*W,I=Q*H-K*W,A=$*X-Z*Y,C=$*H-K*Y,w=Z*H-K*X,D=U*O-N*G,R=U*_-q*G,V=U*M-E*G,S=N*_-q*O,B=N*M-E*O,k=q*M-E*_,v=F*k-L*B+I*S+A*V-C*R+w*D;if(v===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/v;return J[0]=(Y*k-X*B+H*S)*z,J[1]=(Z*B-$*k-K*S)*z,J[2]=(O*w-_*C+M*A)*z,J[3]=(q*C-N*w-E*A)*z,J[4]=(X*V-W*k-H*R)*z,J[5]=(Q*k-Z*V+K*R)*z,J[6]=(_*I-G*w-M*L)*z,J[7]=(U*w-q*I+E*L)*z,J[8]=(W*B-Y*V+H*D)*z,J[9]=($*V-Q*B-K*D)*z,J[10]=(G*C-O*I+M*F)*z,J[11]=(N*I-U*C-E*F)*z,J[12]=(Y*R-W*S-X*D)*z,J[13]=(Q*S-$*R+Z*D)*z,J[14]=(O*L-G*A-_*F)*z,J[15]=(U*A-N*L+q*F)*z,this}scale(J){let Q=this.elements,$=J.x,Z=J.y,K=J.z;return Q[0]*=$,Q[4]*=Z,Q[8]*=K,Q[1]*=$,Q[5]*=Z,Q[9]*=K,Q[2]*=$,Q[6]*=Z,Q[10]*=K,Q[3]*=$,Q[7]*=Z,Q[11]*=K,this}getMaxScaleOnAxis(){let J=this.elements,Q=J[0]*J[0]+J[1]*J[1]+J[2]*J[2],$=J[4]*J[4]+J[5]*J[5]+J[6]*J[6],Z=J[8]*J[8]+J[9]*J[9]+J[10]*J[10];return Math.sqrt(Math.max(Q,$,Z))}makeTranslation(J,Q,$){if(J.isVector3)this.set(1,0,0,J.x,0,1,0,J.y,0,0,1,J.z,0,0,0,1);else this.set(1,0,0,J,0,1,0,Q,0,0,1,$,0,0,0,1);return this}makeRotationX(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(1,0,0,0,0,Q,-$,0,0,$,Q,0,0,0,0,1),this}makeRotationY(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,0,$,0,0,1,0,0,-$,0,Q,0,0,0,0,1),this}makeRotationZ(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,0,$,Q,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(J,Q){let $=Math.cos(Q),Z=Math.sin(Q),K=1-$,W=J.x,Y=J.y,X=J.z,H=K*W,U=K*Y;return this.set(H*W+$,H*Y-Z*X,H*X+Z*Y,0,H*Y+Z*X,U*Y+$,U*X-Z*W,0,H*X-Z*Y,U*X+Z*W,K*X*X+$,0,0,0,0,1),this}makeScale(J,Q,$){return this.set(J,0,0,0,0,Q,0,0,0,0,$,0,0,0,0,1),this}makeShear(J,Q,$,Z,K,W){return this.set(1,$,K,0,J,1,W,0,Q,Z,1,0,0,0,0,1),this}compose(J,Q,$){let Z=this.elements,K=Q._x,W=Q._y,Y=Q._z,X=Q._w,H=K+K,U=W+W,N=Y+Y,q=K*H,E=K*U,G=K*N,O=W*U,_=W*N,M=Y*N,F=X*H,L=X*U,I=X*N,A=$.x,C=$.y,w=$.z;return Z[0]=(1-(O+M))*A,Z[1]=(E+I)*A,Z[2]=(G-L)*A,Z[3]=0,Z[4]=(E-I)*C,Z[5]=(1-(q+M))*C,Z[6]=(_+F)*C,Z[7]=0,Z[8]=(G+L)*w,Z[9]=(_-F)*w,Z[10]=(1-(q+O))*w,Z[11]=0,Z[12]=J.x,Z[13]=J.y,Z[14]=J.z,Z[15]=1,this}decompose(J,Q,$){let Z=this.elements;J.x=Z[12],J.y=Z[13],J.z=Z[14];let K=this.determinantAffine();if(K===0)return $.set(1,1,1),Q.identity(),this;let W=v8.set(Z[0],Z[1],Z[2]).length(),Y=v8.set(Z[4],Z[5],Z[6]).length(),X=v8.set(Z[8],Z[9],Z[10]).length();if(K<0)W=-W;G9.copy(this);let H=1/W,U=1/Y,N=1/X;return G9.elements[0]*=H,G9.elements[1]*=H,G9.elements[2]*=H,G9.elements[4]*=U,G9.elements[5]*=U,G9.elements[6]*=U,G9.elements[8]*=N,G9.elements[9]*=N,G9.elements[10]*=N,Q.setFromRotationMatrix(G9),$.x=W,$.y=Y,$.z=X,this}makePerspective(J,Q,$,Z,K,W,Y=2000,X=!1){let H=this.elements,U=2*K/(Q-J),N=2*K/($-Z),q=(Q+J)/(Q-J),E=($+Z)/($-Z),G,O;if(X)G=K/(W-K),O=W*K/(W-K);else if(Y===2000)G=-(W+K)/(W-K),O=-2*W*K/(W-K);else if(Y===2001)G=-W/(W-K),O=-W*K/(W-K);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+Y);return H[0]=U,H[4]=0,H[8]=q,H[12]=0,H[1]=0,H[5]=N,H[9]=E,H[13]=0,H[2]=0,H[6]=0,H[10]=G,H[14]=O,H[3]=0,H[7]=0,H[11]=-1,H[15]=0,this}makeOrthographic(J,Q,$,Z,K,W,Y=2000,X=!1){let H=this.elements,U=2/(Q-J),N=2/($-Z),q=-(Q+J)/(Q-J),E=-($+Z)/($-Z),G,O;if(X)G=1/(W-K),O=W/(W-K);else if(Y===2000)G=-2/(W-K),O=-(W+K)/(W-K);else if(Y===2001)G=-1/(W-K),O=-K/(W-K);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+Y);return H[0]=U,H[4]=0,H[8]=0,H[12]=q,H[1]=0,H[5]=N,H[9]=0,H[13]=E,H[2]=0,H[6]=0,H[10]=G,H[14]=O,H[3]=0,H[7]=0,H[11]=0,H[15]=1,this}equals(J){let Q=this.elements,$=J.elements;for(let Z=0;Z<16;Z++)if(Q[Z]!==$[Z])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<16;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J[Q+9]=$[9],J[Q+10]=$[10],J[Q+11]=$[11],J[Q+12]=$[12],J[Q+13]=$[13],J[Q+14]=$[14],J[Q+15]=$[15],J}}var v8=new x,G9=new GJ,YX=new x(0,0,0),XX=new x(1,1,1),t9=new x,Z6=new x,X9=new x,$K=new GJ,ZK=new I9;class $9{constructor(J=0,Q=0,$=0,Z=$9.DEFAULT_ORDER){this.isEuler=!0,this._x=J,this._y=Q,this._z=$,this._order=Z}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get order(){return this._order}set order(J){this._order=J,this._onChangeCallback()}set(J,Q,$,Z=this._order){return this._x=J,this._y=Q,this._z=$,this._order=Z,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(J){return this._x=J._x,this._y=J._y,this._z=J._z,this._order=J._order,this._onChangeCallback(),this}setFromRotationMatrix(J,Q=this._order,$=!0){let Z=J.elements,K=Z[0],W=Z[4],Y=Z[8],X=Z[1],H=Z[5],U=Z[9],N=Z[2],q=Z[6],E=Z[10];switch(Q){case"XYZ":if(this._y=Math.asin(WJ(Y,-1,1)),Math.abs(Y)<0.9999999)this._x=Math.atan2(-U,E),this._z=Math.atan2(-W,K);else this._x=Math.atan2(q,H),this._z=0;break;case"YXZ":if(this._x=Math.asin(-WJ(U,-1,1)),Math.abs(U)<0.9999999)this._y=Math.atan2(Y,E),this._z=Math.atan2(X,H);else this._y=Math.atan2(-N,K),this._z=0;break;case"ZXY":if(this._x=Math.asin(WJ(q,-1,1)),Math.abs(q)<0.9999999)this._y=Math.atan2(-N,E),this._z=Math.atan2(-W,H);else this._y=0,this._z=Math.atan2(X,K);break;case"ZYX":if(this._y=Math.asin(-WJ(N,-1,1)),Math.abs(N)<0.9999999)this._x=Math.atan2(q,E),this._z=Math.atan2(X,K);else this._x=0,this._z=Math.atan2(-W,H);break;case"YZX":if(this._z=Math.asin(WJ(X,-1,1)),Math.abs(X)<0.9999999)this._x=Math.atan2(-U,H),this._y=Math.atan2(-N,K);else this._x=0,this._y=Math.atan2(Y,E);break;case"XZY":if(this._z=Math.asin(-WJ(W,-1,1)),Math.abs(W)<0.9999999)this._x=Math.atan2(q,H),this._y=Math.atan2(Y,K);else this._x=Math.atan2(-U,E),this._y=0;break;default:o0("Euler: .setFromRotationMatrix() encountered an unknown order: "+Q)}if(this._order=Q,$===!0)this._onChangeCallback();return this}setFromQuaternion(J,Q,$){return $K.makeRotationFromQuaternion(J),this.setFromRotationMatrix($K,Q,$)}setFromVector3(J,Q=this._order){return this.set(J.x,J.y,J.z,Q)}reorder(J){return ZK.setFromEuler(this),this.setFromQuaternion(ZK,J)}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._order===this._order}fromArray(J){if(this._x=J[0],this._y=J[1],this._z=J[2],J[3]!==void 0)this._order=J[3];return this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._order,J}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}$9.DEFAULT_ORDER="XYZ";class s6{constructor(){this.mask=1}set(J){this.mask=(1<<J|0)>>>0}enable(J){this.mask|=1<<J|0}enableAll(){this.mask=-1}toggle(J){this.mask^=1<<J|0}disable(J){this.mask&=~(1<<J|0)}disableAll(){this.mask=0}test(J){return(this.mask&J.mask)!==0}isEnabled(J){return(this.mask&(1<<J|0))!==0}}var HX=0,KK=new x,f8=new I9,h9=new GJ,K6=new x,q7=new x,UX=new x,NX=new I9,WK=new x(1,0,0),YK=new x(0,1,0),XK=new x(0,0,1),HK={type:"added"},EX={type:"removed"},b8={type:"childadded",child:null},fQ={type:"childremoved",child:null};class jJ extends c9{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:HX++}),this.uuid=X8(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=jJ.DEFAULT_UP.clone();let J=new x,Q=new $9,$=new I9,Z=new x(1,1,1);function K(){$.setFromEuler(Q,!1)}function W(){Q.setFromQuaternion($,void 0,!1)}Q._onChange(K),$._onChange(W),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:J},rotation:{configurable:!0,enumerable:!0,value:Q},quaternion:{configurable:!0,enumerable:!0,value:$},scale:{configurable:!0,enumerable:!0,value:Z},modelViewMatrix:{value:new GJ},normalMatrix:{value:new JJ}}),this.matrix=new GJ,this.matrixWorld=new GJ,this.matrixAutoUpdate=jJ.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=jJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new s6,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrix.premultiply(J),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null)this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(J){return this.quaternion.premultiply(J),this}setRotationFromAxisAngle(J,Q){this.quaternion.setFromAxisAngle(J,Q)}setRotationFromEuler(J){this.quaternion.setFromEuler(J,!0)}setRotationFromMatrix(J){this.quaternion.setFromRotationMatrix(J)}setRotationFromQuaternion(J){this.quaternion.copy(J)}rotateOnAxis(J,Q){return f8.setFromAxisAngle(J,Q),this.quaternion.multiply(f8),this}rotateOnWorldAxis(J,Q){return f8.setFromAxisAngle(J,Q),this.quaternion.premultiply(f8),this}rotateX(J){return this.rotateOnAxis(WK,J)}rotateY(J){return this.rotateOnAxis(YK,J)}rotateZ(J){return this.rotateOnAxis(XK,J)}translateOnAxis(J,Q){return KK.copy(J).applyQuaternion(this.quaternion),this.position.add(KK.multiplyScalar(Q)),this}translateX(J){return this.translateOnAxis(WK,J)}translateY(J){return this.translateOnAxis(YK,J)}translateZ(J){return this.translateOnAxis(XK,J)}localToWorld(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(this.matrixWorld)}worldToLocal(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(h9.copy(this.matrixWorld).invert())}lookAt(J,Q,$){if(J.isVector3)K6.copy(J);else K6.set(J,Q,$);let Z=this.parent;if(this.updateWorldMatrix(!0,!1),q7.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)h9.lookAt(q7,K6,this.up);else h9.lookAt(K6,q7,this.up);if(this.quaternion.setFromRotationMatrix(h9),Z)h9.extractRotation(Z.matrixWorld),f8.setFromRotationMatrix(h9),this.quaternion.premultiply(f8.invert())}add(J){if(arguments.length>1){for(let Q=0;Q<arguments.length;Q++)this.add(arguments[Q]);return this}if(J===this)return a0("Object3D.add: object can't be added as a child of itself.",J),this;if(J&&J.isObject3D)J.removeFromParent(),J.parent=this,this.children.push(J),J.dispatchEvent(HK),b8.child=J,this.dispatchEvent(b8),b8.child=null;else a0("Object3D.add: object not an instance of THREE.Object3D.",J);return this}remove(J){if(arguments.length>1){for(let $=0;$<arguments.length;$++)this.remove(arguments[$]);return this}let Q=this.children.indexOf(J);if(Q!==-1)J.parent=null,this.children.splice(Q,1),J.dispatchEvent(EX),fQ.child=J,this.dispatchEvent(fQ),fQ.child=null;return this}removeFromParent(){let J=this.parent;if(J!==null)J.remove(this);return this}clear(){return this.remove(...this.children)}attach(J){if(this.updateWorldMatrix(!0,!1),h9.copy(this.matrixWorld).invert(),J.parent!==null)J.parent.updateWorldMatrix(!0,!1),h9.multiply(J.parent.matrixWorld);return J.applyMatrix4(h9),J.removeFromParent(),J.parent=this,this.children.push(J),J.updateWorldMatrix(!1,!0),J.dispatchEvent(HK),b8.child=J,this.dispatchEvent(b8),b8.child=null,this}getObjectById(J){return this.getObjectByProperty("id",J)}getObjectByName(J){return this.getObjectByProperty("name",J)}getObjectByProperty(J,Q){if(this[J]===Q)return this;for(let $=0,Z=this.children.length;$<Z;$++){let W=this.children[$].getObjectByProperty(J,Q);if(W!==void 0)return W}return}getObjectsByProperty(J,Q,$=[]){if(this[J]===Q)$.push(this);let Z=this.children;for(let K=0,W=Z.length;K<W;K++)Z[K].getObjectsByProperty(J,Q,$);return $}getWorldPosition(J){return this.updateWorldMatrix(!0,!1),J.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(q7,J,UX),J}getWorldScale(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(q7,NX,J),J}getWorldDirection(J){this.updateWorldMatrix(!0,!1);let Q=this.matrixWorld.elements;return J.set(Q[8],Q[9],Q[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(J){J(this);let Q=this.children;for(let $=0,Z=Q.length;$<Z;$++)Q[$].traverse(J)}traverseVisible(J){if(this.visible===!1)return;J(this);let Q=this.children;for(let $=0,Z=Q.length;$<Z;$++)Q[$].traverseVisible(J)}traverseAncestors(J){let Q=this.parent;if(Q!==null)J(Q),Q.traverseAncestors(J)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let J=this.pivot;if(J!==null){let{x:Q,y:$,z:Z}=J,K=this.matrix.elements;K[12]+=Q-K[0]*Q-K[4]*$-K[8]*Z,K[13]+=$-K[1]*Q-K[5]*$-K[9]*Z,K[14]+=Z-K[2]*Q-K[6]*$-K[10]*Z}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||J){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,J=!0}let Q=this.children;for(let $=0,Z=Q.length;$<Z;$++)Q[$].updateMatrixWorld(J)}updateWorldMatrix(J,Q,$=!1){let Z=this.parent;if(J===!0&&Z!==null)Z.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||$){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,$=!0}if(Q===!0){let K=this.children;for(let W=0,Y=K.length;W<Y;W++)K[W].updateWorldMatrix(!1,!0,$)}}toJSON(J){let Q=J===void 0||typeof J==="string",$={};if(Q)J={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},$.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let Z={};if(Z.uuid=this.uuid,Z.type=this.type,Z.name=this.name,Z.castShadow=this.castShadow,Z.receiveShadow=this.receiveShadow,Z.visible=this.visible,Z.frustumCulled=this.frustumCulled,Z.renderOrder=this.renderOrder,Z.static=this.static,Z.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0)Z.userData=this.userData;if(Z.layers=this.layers.mask,Z.matrix=this.matrix.toArray(),Z.up=this.up.toArray(),this.pivot!==null)Z.pivot=this.pivot.toArray();if(this.morphTargetDictionary!==void 0)Z.morphTargetDictionary=Object.assign({},this.morphTargetDictionary);if(this.morphTargetInfluences!==void 0)Z.morphTargetInfluences=this.morphTargetInfluences.slice();if(this.isInstancedMesh){if(Z.type="InstancedMesh",Z.count=this.count,Z.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)Z.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(Z.type="BatchedMesh",Z.perObjectFrustumCulled=this.perObjectFrustumCulled,Z.sortObjects=this.sortObjects,Z.drawRanges=this._drawRanges,Z.reservedRanges=this._reservedRanges,Z.geometryInfo=this._geometryInfo.map((Y)=>({...Y,boundingBox:Y.boundingBox?Y.boundingBox.toJSON():void 0,boundingSphere:Y.boundingSphere?Y.boundingSphere.toJSON():void 0})),Z.instanceInfo=this._instanceInfo.map((Y)=>({...Y})),Z.availableInstanceIds=this._availableInstanceIds.slice(),Z.availableGeometryIds=this._availableGeometryIds.slice(),Z.nextIndexStart=this._nextIndexStart,Z.nextVertexStart=this._nextVertexStart,Z.geometryCount=this._geometryCount,Z.maxInstanceCount=this._maxInstanceCount,Z.maxVertexCount=this._maxVertexCount,Z.maxIndexCount=this._maxIndexCount,Z.geometryInitialized=this._geometryInitialized,Z.matricesTexture=this._matricesTexture.toJSON(J),Z.indirectTexture=this._indirectTexture.toJSON(J),this._colorsTexture!==null)Z.colorsTexture=this._colorsTexture.toJSON(J);if(this.boundingSphere!==null)Z.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)Z.boundingBox=this.boundingBox.toJSON()}function K(Y,X){if(Y[X.uuid]===void 0)Y[X.uuid]=X.toJSON(J);return X.uuid}if(this.isScene){if(this.background){if(this.background.isColor)Z.background=this.background.toJSON();else if(this.background.isTexture)Z.background=this.background.toJSON(J).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)Z.environment=this.environment.toJSON(J).uuid}else if(this.isMesh||this.isLine||this.isPoints){Z.geometry=K(J.geometries,this.geometry);let Y=this.geometry.parameters;if(Y!==void 0&&Y.shapes!==void 0){let X=Y.shapes;if(Array.isArray(X))for(let H=0,U=X.length;H<U;H++){let N=X[H];K(J.shapes,N)}else K(J.shapes,X)}}if(this.isSkinnedMesh){if(Z.bindMode=this.bindMode,Z.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)K(J.skeletons,this.skeleton),Z.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let Y=[];for(let X=0,H=this.material.length;X<H;X++)Y.push(K(J.materials,this.material[X]));Z.material=Y}else Z.material=K(J.materials,this.material);if(this.children.length>0){Z.children=[];for(let Y=0;Y<this.children.length;Y++)Z.children.push(this.children[Y].toJSON(J).object)}if(this.animations.length>0){Z.animations=[];for(let Y=0;Y<this.animations.length;Y++){let X=this.animations[Y];Z.animations.push(K(J.animations,X))}}if(Q){let Y=W(J.geometries),X=W(J.materials),H=W(J.textures),U=W(J.images),N=W(J.shapes),q=W(J.skeletons),E=W(J.animations),G=W(J.nodes);if(Y.length>0)$.geometries=Y;if(X.length>0)$.materials=X;if(H.length>0)$.textures=H;if(U.length>0)$.images=U;if(N.length>0)$.shapes=N;if(q.length>0)$.skeletons=q;if(E.length>0)$.animations=E;if(G.length>0)$.nodes=G}return $.object=Z,$;function W(Y){let X=[];for(let H in Y){let U=Y[H];delete U.metadata,X.push(U)}return X}}clone(J){return new this.constructor().copy(this,J)}copy(J,Q=!0){if(this.name=J.name,this.up.copy(J.up),this.position.copy(J.position),this.rotation.order=J.rotation.order,this.quaternion.copy(J.quaternion),this.scale.copy(J.scale),this.pivot=J.pivot!==null?J.pivot.clone():null,this.matrix.copy(J.matrix),this.matrixWorld.copy(J.matrixWorld),this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrixWorldAutoUpdate=J.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=J.matrixWorldNeedsUpdate,this.layers.mask=J.layers.mask,this.visible=J.visible,this.castShadow=J.castShadow,this.receiveShadow=J.receiveShadow,this.frustumCulled=J.frustumCulled,this.renderOrder=J.renderOrder,this.static=J.static,this.animations=J.animations.slice(),this.userData=JSON.parse(JSON.stringify(J.userData)),Q===!0)for(let $=0;$<J.children.length;$++){let Z=J.children[$];this.add(Z.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}jJ.DEFAULT_UP=new x(0,1,0);jJ.DEFAULT_MATRIX_AUTO_UPDATE=!0;jJ.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class SJ extends jJ{constructor(){super();this.isGroup=!0,this.type="Group"}}var qX={type:"move"};class x7{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new SJ,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new SJ,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new x,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new x;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new SJ,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new x,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new x,this._grip.eventsEnabled=!1;return this._grip}dispatchEvent(J){if(this._targetRay!==null)this._targetRay.dispatchEvent(J);if(this._grip!==null)this._grip.dispatchEvent(J);if(this._hand!==null)this._hand.dispatchEvent(J);return this}connect(J){if(J&&J.hand){let Q=this._hand;if(Q)for(let $ of J.hand.values())this._getHandJoint(Q,$)}return this.dispatchEvent({type:"connected",data:J}),this}disconnect(J){if(this.dispatchEvent({type:"disconnected",data:J}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(J,Q,$){let Z=null,K=null,W=null,Y=this._targetRay,X=this._grip,H=this._hand;if(J&&Q.session.visibilityState!=="visible-blurred"){if(H&&J.hand){W=!0;for(let O of J.hand.values()){let _=Q.getJointPose(O,$),M=this._getHandJoint(H,O);if(_!==null)M.matrix.fromArray(_.transform.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale),M.matrixWorldNeedsUpdate=!0,M.jointRadius=_.radius;M.visible=_!==null}let U=H.joints["index-finger-tip"],N=H.joints["thumb-tip"],q=U.position.distanceTo(N.position),E=0.02,G=0.005;if(H.inputState.pinching&&q>E+G)H.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:J.handedness,target:this});else if(!H.inputState.pinching&&q<=E-G)H.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:J.handedness,target:this})}else if(X!==null&&J.gripSpace){if(K=Q.getPose(J.gripSpace,$),K!==null){if(X.matrix.fromArray(K.transform.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale),X.matrixWorldNeedsUpdate=!0,K.linearVelocity)X.hasLinearVelocity=!0,X.linearVelocity.copy(K.linearVelocity);else X.hasLinearVelocity=!1;if(K.angularVelocity)X.hasAngularVelocity=!0,X.angularVelocity.copy(K.angularVelocity);else X.hasAngularVelocity=!1;if(X.eventsEnabled)X.dispatchEvent({type:"gripUpdated",data:J,target:this})}}if(Y!==null){if(Z=Q.getPose(J.targetRaySpace,$),Z===null&&K!==null)Z=K;if(Z!==null){if(Y.matrix.fromArray(Z.transform.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldNeedsUpdate=!0,Z.linearVelocity)Y.hasLinearVelocity=!0,Y.linearVelocity.copy(Z.linearVelocity);else Y.hasLinearVelocity=!1;if(Z.angularVelocity)Y.hasAngularVelocity=!0,Y.angularVelocity.copy(Z.angularVelocity);else Y.hasAngularVelocity=!1;this.dispatchEvent(qX)}}}if(Y!==null)Y.visible=Z!==null;if(X!==null)X.visible=K!==null;if(H!==null)H.visible=W!==null;return this}_getHandJoint(J,Q){if(J.joints[Q.jointName]===void 0){let $=new SJ;$.matrixAutoUpdate=!1,$.visible=!1,J.joints[Q.jointName]=$,J.add($)}return J.joints[Q.jointName]}}var vW={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},e9={h:0,s:0,l:0},W6={h:0,s:0,l:0};function bQ(J,Q,$){if($<0)$+=1;if($>1)$-=1;if($<0.16666666666666666)return J+(Q-J)*6*$;if($<0.5)return Q;if($<0.6666666666666666)return J+(Q-J)*6*(0.6666666666666666-$);return J}class l0{constructor(J,Q,$){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(J,Q,$)}set(J,Q,$){if(Q===void 0&&$===void 0){let Z=J;if(Z&&Z.isColor)this.copy(Z);else if(typeof Z==="number")this.setHex(Z);else if(typeof Z==="string")this.setStyle(Z)}else this.setRGB(J,Q,$);return this}setScalar(J){return this.r=J,this.g=J,this.b=J,this}setHex(J,Q="srgb"){return J=Math.floor(J),this.r=(J>>16&255)/255,this.g=(J>>8&255)/255,this.b=(J&255)/255,UJ.colorSpaceToWorking(this,Q),this}setRGB(J,Q,$,Z=UJ.workingColorSpace){return this.r=J,this.g=Q,this.b=$,UJ.colorSpaceToWorking(this,Z),this}setHSL(J,Q,$,Z=UJ.workingColorSpace){if(J=$X(J,1),Q=WJ(Q,0,1),$=WJ($,0,1),Q===0)this.r=this.g=this.b=$;else{let K=$<=0.5?$*(1+Q):$+Q-$*Q,W=2*$-K;this.r=bQ(W,K,J+0.3333333333333333),this.g=bQ(W,K,J),this.b=bQ(W,K,J-0.3333333333333333)}return UJ.colorSpaceToWorking(this,Z),this}setStyle(J,Q="srgb"){function $(K){if(K===void 0)return;if(parseFloat(K)<1)o0("Color: Alpha component of "+J+" will be ignored.")}let Z;if(Z=/^(\w+)\(([^\)]*)\)/.exec(J)){let K,W=Z[1],Y=Z[2];switch(W){case"rgb":case"rgba":if(K=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(Y))return $(K[4]),this.setRGB(Math.min(255,parseInt(K[1],10))/255,Math.min(255,parseInt(K[2],10))/255,Math.min(255,parseInt(K[3],10))/255,Q);if(K=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(Y))return $(K[4]),this.setRGB(Math.min(100,parseFloat(K[1]))/100,Math.min(100,parseFloat(K[2]))/100,Math.min(100,parseFloat(K[3]))/100,Q);break;case"hsl":case"hsla":if(K=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(Y))return $(K[4]),this.setHSL(parseFloat(K[1])/360,parseFloat(K[2])/100,parseFloat(K[3])/100,Q);break;default:o0("Color: Unknown color model "+J)}}else if(Z=/^\#([A-Fa-f\d]+)$/.exec(J)){let K=Z[1],W=K.length;if(W===3)return this.setRGB(parseInt(K.charAt(0),16)/15,parseInt(K.charAt(1),16)/15,parseInt(K.charAt(2),16)/15,Q);else if(W===6)return this.setHex(parseInt(K,16),Q);else o0("Color: Invalid hex color "+J)}else if(J&&J.length>0)return this.setColorName(J,Q);return this}setColorName(J,Q="srgb"){let $=vW[J.toLowerCase()];if($!==void 0)this.setHex($,Q);else o0("Color: Unknown color "+J);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(J){return this.r=J.r,this.g=J.g,this.b=J.b,this}copySRGBToLinear(J){return this.r=u9(J.r),this.g=u9(J.g),this.b=u9(J.b),this}copyLinearToSRGB(J){return this.r=a8(J.r),this.g=a8(J.g),this.b=a8(J.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(J="srgb"){return UJ.workingToColorSpace(aJ.copy(this),J),Math.round(WJ(aJ.r*255,0,255))*65536+Math.round(WJ(aJ.g*255,0,255))*256+Math.round(WJ(aJ.b*255,0,255))}getHexString(J="srgb"){return("000000"+this.getHex(J).toString(16)).slice(-6)}getHSL(J,Q=UJ.workingColorSpace){UJ.workingToColorSpace(aJ.copy(this),Q);let{r:$,g:Z,b:K}=aJ,W=Math.max($,Z,K),Y=Math.min($,Z,K),X,H,U=(Y+W)/2;if(Y===W)X=0,H=0;else{let N=W-Y;switch(H=U<=0.5?N/(W+Y):N/(2-W-Y),W){case $:X=(Z-K)/N+(Z<K?6:0);break;case Z:X=(K-$)/N+2;break;case K:X=($-Z)/N+4;break}X/=6}return J.h=X,J.s=H,J.l=U,J}getRGB(J,Q=UJ.workingColorSpace){return UJ.workingToColorSpace(aJ.copy(this),Q),J.r=aJ.r,J.g=aJ.g,J.b=aJ.b,J}getStyle(J="srgb"){UJ.workingToColorSpace(aJ.copy(this),J);let{r:Q,g:$,b:Z}=aJ;if(J!=="srgb")return`color(${J} ${Q.toFixed(3)} ${$.toFixed(3)} ${Z.toFixed(3)})`;return`rgb(${Math.round(Q*255)},${Math.round($*255)},${Math.round(Z*255)})`}offsetHSL(J,Q,$){return this.getHSL(e9),this.setHSL(e9.h+J,e9.s+Q,e9.l+$)}add(J){return this.r+=J.r,this.g+=J.g,this.b+=J.b,this}addColors(J,Q){return this.r=J.r+Q.r,this.g=J.g+Q.g,this.b=J.b+Q.b,this}addScalar(J){return this.r+=J,this.g+=J,this.b+=J,this}sub(J){return this.r=Math.max(0,this.r-J.r),this.g=Math.max(0,this.g-J.g),this.b=Math.max(0,this.b-J.b),this}multiply(J){return this.r*=J.r,this.g*=J.g,this.b*=J.b,this}multiplyScalar(J){return this.r*=J,this.g*=J,this.b*=J,this}lerp(J,Q){return this.r+=(J.r-this.r)*Q,this.g+=(J.g-this.g)*Q,this.b+=(J.b-this.b)*Q,this}lerpColors(J,Q,$){return this.r=J.r+(Q.r-J.r)*$,this.g=J.g+(Q.g-J.g)*$,this.b=J.b+(Q.b-J.b)*$,this}lerpHSL(J,Q){this.getHSL(e9),J.getHSL(W6);let $=TQ(e9.h,W6.h,Q),Z=TQ(e9.s,W6.s,Q),K=TQ(e9.l,W6.l,Q);return this.setHSL($,Z,K),this}setFromVector3(J){return this.r=J.x,this.g=J.y,this.b=J.z,this}applyMatrix3(J){let Q=this.r,$=this.g,Z=this.b,K=J.elements;return this.r=K[0]*Q+K[3]*$+K[6]*Z,this.g=K[1]*Q+K[4]*$+K[7]*Z,this.b=K[2]*Q+K[5]*$+K[8]*Z,this}equals(J){return J.r===this.r&&J.g===this.g&&J.b===this.b}fromArray(J,Q=0){return this.r=J[Q],this.g=J[Q+1],this.b=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.r,J[Q+1]=this.g,J[Q+2]=this.b,J}fromBufferAttribute(J,Q){return this.r=J.getX(Q),this.g=J.getY(Q),this.b=J.getZ(Q),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var aJ=new l0;l0.NAMES=vW;class K7 extends jJ{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $9,this.environmentIntensity=1,this.environmentRotation=new $9,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(J,Q){return super.copy(J,Q),this.background=J.background!==null?J.background.clone():null,this.environment=J.environment!==null?J.environment.clone():null,this.fog=J.fog!==null?J.fog.clone():null,this.backgroundBlurriness=J.backgroundBlurriness,this.backgroundIntensity=J.backgroundIntensity,this.backgroundRotation.copy(J.backgroundRotation),this.environmentIntensity=J.environmentIntensity,this.environmentRotation.copy(J.environmentRotation),this.overrideMaterial=J.overrideMaterial!==null?J.overrideMaterial.clone():null,this.matrixAutoUpdate=J.matrixAutoUpdate,this}toJSON(J){let Q=super.toJSON(J);if(this.fog!==null)Q.object.fog=this.fog.toJSON();return Q.object.backgroundBlurriness=this.backgroundBlurriness,Q.object.backgroundIntensity=this.backgroundIntensity,Q.object.backgroundRotation=this.backgroundRotation.toArray(),Q.object.environmentIntensity=this.environmentIntensity,Q.object.environmentRotation=this.environmentRotation.toArray(),Q}}var M9=new x,x9=new x,yQ=new x,g9=new x,y8=new x,h8=new x,UK=new x,hQ=new x,xQ=new x,gQ=new x,pQ=new CJ,mQ=new CJ,uQ=new CJ;class U9{constructor(J=new x,Q=new x,$=new x){this.a=J,this.b=Q,this.c=$}static getNormal(J,Q,$,Z){Z.subVectors($,Q),M9.subVectors(J,Q),Z.cross(M9);let K=Z.lengthSq();if(K>0)return Z.multiplyScalar(1/Math.sqrt(K));return Z.set(0,0,0)}static getBarycoord(J,Q,$,Z,K){M9.subVectors(Z,Q),x9.subVectors($,Q),yQ.subVectors(J,Q);let W=M9.dot(M9),Y=M9.dot(x9),X=M9.dot(yQ),H=x9.dot(x9),U=x9.dot(yQ),N=W*H-Y*Y;if(N===0)return K.set(0,0,0),null;let q=1/N,E=(H*X-Y*U)*q,G=(W*U-Y*X)*q;return K.set(1-E-G,G,E)}static containsPoint(J,Q,$,Z){if(this.getBarycoord(J,Q,$,Z,g9)===null)return!1;return g9.x>=0&&g9.y>=0&&g9.x+g9.y<=1}static getInterpolation(J,Q,$,Z,K,W,Y,X){if(this.getBarycoord(J,Q,$,Z,g9)===null){if(X.x=0,X.y=0,"z"in X)X.z=0;if("w"in X)X.w=0;return null}return X.setScalar(0),X.addScaledVector(K,g9.x),X.addScaledVector(W,g9.y),X.addScaledVector(Y,g9.z),X}static getInterpolatedAttribute(J,Q,$,Z,K,W){return pQ.setScalar(0),mQ.setScalar(0),uQ.setScalar(0),pQ.fromBufferAttribute(J,Q),mQ.fromBufferAttribute(J,$),uQ.fromBufferAttribute(J,Z),W.setScalar(0),W.addScaledVector(pQ,K.x),W.addScaledVector(mQ,K.y),W.addScaledVector(uQ,K.z),W}static isFrontFacing(J,Q,$,Z){return M9.subVectors($,Q),x9.subVectors(J,Q),M9.cross(x9).dot(Z)<0}set(J,Q,$){return this.a.copy(J),this.b.copy(Q),this.c.copy($),this}setFromPointsAndIndices(J,Q,$,Z){return this.a.copy(J[Q]),this.b.copy(J[$]),this.c.copy(J[Z]),this}setFromAttributeAndIndices(J,Q,$,Z){return this.a.fromBufferAttribute(J,Q),this.b.fromBufferAttribute(J,$),this.c.fromBufferAttribute(J,Z),this}clone(){return new this.constructor().copy(this)}copy(J){return this.a.copy(J.a),this.b.copy(J.b),this.c.copy(J.c),this}getArea(){return M9.subVectors(this.c,this.b),x9.subVectors(this.a,this.b),M9.cross(x9).length()*0.5}getMidpoint(J){return J.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(J){return U9.getNormal(this.a,this.b,this.c,J)}getPlane(J){return J.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(J,Q){return U9.getBarycoord(J,this.a,this.b,this.c,Q)}getInterpolation(J,Q,$,Z,K){return U9.getInterpolation(J,this.a,this.b,this.c,Q,$,Z,K)}containsPoint(J){return U9.containsPoint(J,this.a,this.b,this.c)}isFrontFacing(J){return U9.isFrontFacing(this.a,this.b,this.c,J)}intersectsBox(J){return J.intersectsTriangle(this)}closestPointToPoint(J,Q){let $=this.a,Z=this.b,K=this.c,W,Y;y8.subVectors(Z,$),h8.subVectors(K,$),hQ.subVectors(J,$);let X=y8.dot(hQ),H=h8.dot(hQ);if(X<=0&&H<=0)return Q.copy($);xQ.subVectors(J,Z);let U=y8.dot(xQ),N=h8.dot(xQ);if(U>=0&&N<=U)return Q.copy(Z);let q=X*N-U*H;if(q<=0&&X>=0&&U<=0&&X-U>0)return W=X/(X-U),Q.copy($).addScaledVector(y8,W);gQ.subVectors(J,K);let E=y8.dot(gQ),G=h8.dot(gQ);if(G>=0&&E<=G)return Q.copy(K);let O=E*H-X*G;if(O<=0&&H>=0&&G<=0)return Y=H/(H-G),Q.copy($).addScaledVector(h8,Y);let _=U*G-E*N;if(_<=0&&N-U>=0&&E-G>=0)return UK.subVectors(K,Z),Y=(N-U)/(N-U+(E-G)),Q.copy(Z).addScaledVector(UK,Y);let M=1/(_+O+q);return W=O*M,Y=q*M,Q.copy($).addScaledVector(y8,W).addScaledVector(h8,Y)}equals(J){return J.a.equals(this.a)&&J.b.equals(this.b)&&J.c.equals(this.c)}}class n9{constructor(J=new x(1/0,1/0,1/0),Q=new x(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=J,this.max=Q}set(J,Q){return this.min.copy(J),this.max.copy(Q),this}setFromArray(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q+=3)this.expandByPoint(L9.fromArray(J,Q));return this}setFromBufferAttribute(J){this.makeEmpty();for(let Q=0,$=J.count;Q<$;Q++)this.expandByPoint(L9.fromBufferAttribute(J,Q));return this}setFromPoints(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q++)this.expandByPoint(J[Q]);return this}setFromCenterAndSize(J,Q){let $=L9.copy(Q).multiplyScalar(0.5);return this.min.copy(J).sub($),this.max.copy(J).add($),this}setFromObject(J,Q=!1){return this.makeEmpty(),this.expandByObject(J,Q)}clone(){return new this.constructor().copy(this)}copy(J){return this.min.copy(J.min),this.max.copy(J.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(J){return this.isEmpty()?J.set(0,0,0):J.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(J){return this.isEmpty()?J.set(0,0,0):J.subVectors(this.max,this.min)}expandByPoint(J){return this.min.min(J),this.max.max(J),this}expandByVector(J){return this.min.sub(J),this.max.add(J),this}expandByScalar(J){return this.min.addScalar(-J),this.max.addScalar(J),this}expandByObject(J,Q=!1){J.updateWorldMatrix(!1,!1);let $=J.geometry;if($!==void 0){let K=$.getAttribute("position");if(Q===!0&&K!==void 0&&J.isInstancedMesh!==!0&&J.isBatchedMesh!==!0)for(let W=0,Y=K.count;W<Y;W++){if(J.isMesh===!0)J.getVertexPosition(W,L9);else L9.fromBufferAttribute(K,W);L9.applyMatrix4(J.matrixWorld),this.expandByPoint(L9)}else{if(J.boundingBox!==void 0){if(J.boundingBox===null)J.computeBoundingBox();Y6.copy(J.boundingBox)}else{if($.boundingBox===null)$.computeBoundingBox();Y6.copy($.boundingBox)}Y6.applyMatrix4(J.matrixWorld),this.union(Y6)}}let Z=J.children;for(let K=0,W=Z.length;K<W;K++)this.expandByObject(Z[K],Q);return this}containsPoint(J){return J.x>=this.min.x&&J.x<=this.max.x&&J.y>=this.min.y&&J.y<=this.max.y&&J.z>=this.min.z&&J.z<=this.max.z}containsBox(J){return this.min.x<=J.min.x&&J.max.x<=this.max.x&&this.min.y<=J.min.y&&J.max.y<=this.max.y&&this.min.z<=J.min.z&&J.max.z<=this.max.z}getParameter(J,Q){return Q.set((J.x-this.min.x)/(this.max.x-this.min.x),(J.y-this.min.y)/(this.max.y-this.min.y),(J.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(J){return J.max.x>=this.min.x&&J.min.x<=this.max.x&&J.max.y>=this.min.y&&J.min.y<=this.max.y&&J.max.z>=this.min.z&&J.min.z<=this.max.z}intersectsSphere(J){return this.clampPoint(J.center,L9),L9.distanceToSquared(J.center)<=J.radius*J.radius}intersectsPlane(J){let Q,$;if(J.normal.x>0)Q=J.normal.x*this.min.x,$=J.normal.x*this.max.x;else Q=J.normal.x*this.max.x,$=J.normal.x*this.min.x;if(J.normal.y>0)Q+=J.normal.y*this.min.y,$+=J.normal.y*this.max.y;else Q+=J.normal.y*this.max.y,$+=J.normal.y*this.min.y;if(J.normal.z>0)Q+=J.normal.z*this.min.z,$+=J.normal.z*this.max.z;else Q+=J.normal.z*this.max.z,$+=J.normal.z*this.min.z;return Q<=-J.constant&&$>=-J.constant}intersectsTriangle(J){if(this.isEmpty())return!1;this.getCenter(F7),X6.subVectors(this.max,F7),x8.subVectors(J.a,F7),g8.subVectors(J.b,F7),p8.subVectors(J.c,F7),J8.subVectors(g8,x8),Q8.subVectors(p8,g8),D8.subVectors(x8,p8);let Q=[0,-J8.z,J8.y,0,-Q8.z,Q8.y,0,-D8.z,D8.y,J8.z,0,-J8.x,Q8.z,0,-Q8.x,D8.z,0,-D8.x,-J8.y,J8.x,0,-Q8.y,Q8.x,0,-D8.y,D8.x,0];if(!lQ(Q,x8,g8,p8,X6))return!1;if(Q=[1,0,0,0,1,0,0,0,1],!lQ(Q,x8,g8,p8,X6))return!1;return H6.crossVectors(J8,Q8),Q=[H6.x,H6.y,H6.z],lQ(Q,x8,g8,p8,X6)}clampPoint(J,Q){return Q.copy(J).clamp(this.min,this.max)}distanceToPoint(J){return this.clampPoint(J,L9).distanceTo(J)}getBoundingSphere(J){if(this.isEmpty())J.makeEmpty();else this.getCenter(J.center),J.radius=this.getSize(L9).length()*0.5;return J}intersect(J){if(this.min.max(J.min),this.max.min(J.max),this.isEmpty())this.makeEmpty();return this}union(J){return this.min.min(J.min),this.max.max(J.max),this}applyMatrix4(J){if(this.isEmpty())return this;return p9[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(J),p9[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(J),p9[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(J),p9[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(J),p9[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(J),p9[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(J),p9[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(J),p9[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(J),this.setFromPoints(p9),this}translate(J){return this.min.add(J),this.max.add(J),this}equals(J){return J.min.equals(this.min)&&J.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(J){return this.min.fromArray(J.min),this.max.fromArray(J.max),this}}var p9=[new x,new x,new x,new x,new x,new x,new x,new x],L9=new x,Y6=new n9,x8=new x,g8=new x,p8=new x,J8=new x,Q8=new x,D8=new x,F7=new x,X6=new x,H6=new x,O8=new x;function lQ(J,Q,$,Z,K){for(let W=0,Y=J.length-3;W<=Y;W+=3){O8.fromArray(J,W);let X=K.x*Math.abs(O8.x)+K.y*Math.abs(O8.y)+K.z*Math.abs(O8.z),H=Q.dot(O8),U=$.dot(O8),N=Z.dot(O8);if(Math.max(-Math.max(H,U,N),Math.min(H,U,N))>X)return!1}return!0}var bJ=new x,U6=new X0,FX=0;class V9 extends c9{constructor(J,Q,$=!1){super();if(Array.isArray(J))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:FX++}),this.name="",this.array=J,this.itemSize=Q,this.count=J!==void 0?J.length/Q:0,this.normalized=$,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=J!==void 0?c6(J):void 0}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.name=J.name,this.array=new J.array.constructor(J.array),this.itemSize=J.itemSize,this.count=J.count,this.normalized=J.normalized,this.usage=J.usage,this.gpuType=J.gpuType,this._normalizationScale=J._normalizationScale,this}copyAt(J,Q,$){J*=this.itemSize,$*=Q.itemSize;for(let Z=0,K=this.itemSize;Z<K;Z++)this.array[J+Z]=Q.array[$+Z];return this}copyArray(J){return this.array.set(J),this}applyMatrix3(J){if(this.itemSize===2)for(let Q=0,$=this.count;Q<$;Q++)U6.fromBufferAttribute(this,Q),U6.applyMatrix3(J),this.setXY(Q,U6.x,U6.y);else if(this.itemSize===3)for(let Q=0,$=this.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.applyMatrix3(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}applyMatrix4(J){for(let Q=0,$=this.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.applyMatrix4(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.applyNormalMatrix(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)bJ.fromBufferAttribute(this,Q),bJ.transformDirection(J),this.setXYZ(Q,bJ.x,bJ.y,bJ.z);return this}set(J,Q=0){return this.array.set(J,Q),this}getComponent(J,Q){let $=this.array[J*this.itemSize+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.array[J*this.itemSize+Q]=$,this}getX(J){let Q=this.array[J*this.itemSize];if(this.normalized)Q=this._denormalize(Q);return Q}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize]=Q,this}getY(J){let Q=this.array[J*this.itemSize+1];if(this.normalized)Q=this._denormalize(Q);return Q}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+1]=Q,this}getZ(J){let Q=this.array[J*this.itemSize+2];if(this.normalized)Q=this._denormalize(Q);return Q}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+2]=Q,this}getW(J){let Q=this.array[J*this.itemSize+3];if(this.normalized)Q=this._denormalize(Q);return Q}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.array[J*this.itemSize+3]=Q,this}setXY(J,Q,$){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.array[J+0]=Q,this.array[J+1]=$,this}setXYZ(J,Q,$,Z){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),Z=this._normalize(Z);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=Z,this}setXYZW(J,Q,$,Z,K){if(J*=this.itemSize,this.normalized)Q=this._normalize(Q),$=this._normalize($),Z=this._normalize(Z),K=this._normalize(K);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=Z,this.array[J+3]=K,this}onUpload(J){return this.onUploadCallback=J,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let J={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return J.name=this.name,J.usage=this.usage,J.gpuType=this.gpuType,J}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):SW(J,this.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):jW(J,this.array)}}class i6 extends V9{constructor(J,Q,$){super(new Uint16Array(J),Q,$)}}class o6 extends V9{constructor(J,Q,$){super(new Uint32Array(J),Q,$)}}class e0 extends V9{constructor(J,Q,$){super(new Float32Array(J),Q,$)}}var DX=new n9,D7=new x,dQ=new x;class P8{constructor(J=new x,Q=-1){this.isSphere=!0,this.center=J,this.radius=Q}set(J,Q){return this.center.copy(J),this.radius=Q,this}setFromPoints(J,Q){let $=this.center;if(Q!==void 0)$.copy(Q);else DX.setFromPoints(J).getCenter($);let Z=0;for(let K=0,W=J.length;K<W;K++)Z=Math.max(Z,$.distanceToSquared(J[K]));return this.radius=Math.sqrt(Z),this}copy(J){return this.center.copy(J.center),this.radius=J.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(J){return J.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(J){return J.distanceTo(this.center)-this.radius}intersectsSphere(J){let Q=this.radius+J.radius;return J.center.distanceToSquared(this.center)<=Q*Q}intersectsBox(J){return J.intersectsSphere(this)}intersectsPlane(J){return Math.abs(J.distanceToPoint(this.center))<=this.radius}clampPoint(J,Q){let $=this.center.distanceToSquared(J);if(Q.copy(J),$>this.radius*this.radius)Q.sub(this.center).normalize(),Q.multiplyScalar(this.radius).add(this.center);return Q}getBoundingBox(J){if(this.isEmpty())return J.makeEmpty(),J;return J.set(this.center,this.center),J.expandByScalar(this.radius),J}applyMatrix4(J){return this.center.applyMatrix4(J),this.radius=this.radius*J.getMaxScaleOnAxis(),this}translate(J){return this.center.add(J),this}expandByPoint(J){if(this.isEmpty())return this.center.copy(J),this.radius=0,this;D7.subVectors(J,this.center);let Q=D7.lengthSq();if(Q>this.radius*this.radius){let $=Math.sqrt(Q),Z=($-this.radius)*0.5;this.center.addScaledVector(D7,Z/$),this.radius+=Z}return this}union(J){if(J.isEmpty())return this;if(this.isEmpty())return this.copy(J),this;if(this.center.equals(J.center)===!0)this.radius=Math.max(this.radius,J.radius);else dQ.subVectors(J.center,this.center).setLength(J.radius),this.expandByPoint(D7.copy(J.center).add(dQ)),this.expandByPoint(D7.copy(J.center).sub(dQ));return this}equals(J){return J.center.equals(this.center)&&J.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(J){return this.radius=J.radius,this.center.fromArray(J.center),this}}var OX=0,N9=new GJ,cQ=new jJ,m8=new x,H9=new n9,O7=new n9,uJ=new x;class kJ extends c9{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:OX++}),this.uuid=X8(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(J){if(Array.isArray(J))this.index=new((JX(J))?o6:i6)(J,1);else this.index=J;return this}setIndirect(J,Q=0){return this.indirect=J,this.indirectOffset=Q,this}getIndirect(){return this.indirect}getAttribute(J){return this.attributes[J]}setAttribute(J,Q){return this.attributes[J]=Q,this}deleteAttribute(J){return delete this.attributes[J],this}hasAttribute(J){return this.attributes[J]!==void 0}addGroup(J,Q,$=0){this.groups.push({start:J,count:Q,materialIndex:$})}clearGroups(){this.groups=[]}setDrawRange(J,Q){this.drawRange.start=J,this.drawRange.count=Q}applyMatrix4(J){let Q=this.attributes.position;if(Q!==void 0)Q.applyMatrix4(J),Q.needsUpdate=!0;let $=this.attributes.normal;if($!==void 0){let K=new JJ().getNormalMatrix(J);$.applyNormalMatrix(K),$.needsUpdate=!0}let Z=this.attributes.tangent;if(Z!==void 0)Z.transformDirection(J),Z.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this._transformed=!0,this}applyQuaternion(J){return N9.makeRotationFromQuaternion(J),this.applyMatrix4(N9),this}rotateX(J){return N9.makeRotationX(J),this.applyMatrix4(N9),this}rotateY(J){return N9.makeRotationY(J),this.applyMatrix4(N9),this}rotateZ(J){return N9.makeRotationZ(J),this.applyMatrix4(N9),this}translate(J,Q,$){return N9.makeTranslation(J,Q,$),this.applyMatrix4(N9),this}scale(J,Q,$){return N9.makeScale(J,Q,$),this.applyMatrix4(N9),this}lookAt(J){return cQ.lookAt(J),cQ.updateMatrix(),this.applyMatrix4(cQ.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(m8).negate(),this.translate(m8.x,m8.y,m8.z),this}setFromPoints(J){let Q=this.getAttribute("position");if(Q===void 0){let $=[];for(let Z=0,K=J.length;Z<K;Z++){let W=J[Z];$.push(W.x,W.y,W.z||0)}this.setAttribute("position",new e0($,3))}else{let $=Math.min(J.length,Q.count);for(let Z=0;Z<$;Z++){let K=J[Z];Q.setXYZ(Z,K.x,K.y,K.z||0)}if(J.length>Q.count)o0("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");Q.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new n9;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){a0("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new x(-1/0,-1/0,-1/0),new x(1/0,1/0,1/0));return}if(J!==void 0){if(this.boundingBox.setFromBufferAttribute(J),Q)for(let $=0,Z=Q.length;$<Z;$++){let K=Q[$];if(H9.setFromBufferAttribute(K),this.morphTargetsRelative)uJ.addVectors(this.boundingBox.min,H9.min),this.boundingBox.expandByPoint(uJ),uJ.addVectors(this.boundingBox.max,H9.max),this.boundingBox.expandByPoint(uJ);else this.boundingBox.expandByPoint(H9.min),this.boundingBox.expandByPoint(H9.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))a0('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new P8;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){a0("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new x,1/0);return}if(J){let $=this.boundingSphere.center;if(H9.setFromBufferAttribute(J),Q)for(let K=0,W=Q.length;K<W;K++){let Y=Q[K];if(O7.setFromBufferAttribute(Y),this.morphTargetsRelative)uJ.addVectors(H9.min,O7.min),H9.expandByPoint(uJ),uJ.addVectors(H9.max,O7.max),H9.expandByPoint(uJ);else H9.expandByPoint(O7.min),H9.expandByPoint(O7.max)}H9.getCenter($);let Z=0;for(let K=0,W=J.count;K<W;K++)uJ.fromBufferAttribute(J,K),Z=Math.max(Z,$.distanceToSquared(uJ));if(Q)for(let K=0,W=Q.length;K<W;K++){let Y=Q[K],X=this.morphTargetsRelative;for(let H=0,U=Y.count;H<U;H++){if(uJ.fromBufferAttribute(Y,H),X)m8.fromBufferAttribute(J,H),uJ.add(m8);Z=Math.max(Z,$.distanceToSquared(uJ))}}if(this.boundingSphere.radius=Math.sqrt(Z),isNaN(this.boundingSphere.radius))a0('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let J=this.index,Q=this.attributes;if(J===null||Q.position===void 0||Q.normal===void 0||Q.uv===void 0){a0("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:$,normal:Z,uv:K}=Q,W=this.getAttribute("tangent");if(W===void 0||W.count!==$.count)W=new V9(new Float32Array(4*$.count),4),this.setAttribute("tangent",W);let Y=[],X=[],H=new Uint8Array($.count);for(let R=0;R<$.count;R++)Y[R]=new x,X[R]=new x;let U=new x,N=new x,q=new x,E=new X0,G=new X0,O=new X0,_=new x,M=new x;function F(R,V,S){H[R]=H[V]=H[S]=1,U.fromBufferAttribute($,R),N.fromBufferAttribute($,V),q.fromBufferAttribute($,S),E.fromBufferAttribute(K,R),G.fromBufferAttribute(K,V),O.fromBufferAttribute(K,S),N.sub(U),q.sub(U),G.sub(E),O.sub(E);let B=1/(G.x*O.y-O.x*G.y);if(!isFinite(B))return;_.copy(N).multiplyScalar(O.y).addScaledVector(q,-G.y).multiplyScalar(B),M.copy(q).multiplyScalar(G.x).addScaledVector(N,-O.x).multiplyScalar(B),Y[R].add(_),Y[V].add(_),Y[S].add(_),X[R].add(M),X[V].add(M),X[S].add(M)}let L=this.groups;if(L.length===0)L=[{start:0,count:J.count}];for(let R=0,V=L.length;R<V;++R){let S=L[R],B=S.start,k=S.count;for(let v=B,z=B+k;v<z;v+=3)F(J.getX(v+0),J.getX(v+1),J.getX(v+2))}let I=new x,A=new x,C=new x,w=new x;function D(R){C.fromBufferAttribute(Z,R),w.copy(C);let V=Y[R];I.copy(V),I.sub(C.multiplyScalar(C.dot(V))).normalize(),A.crossVectors(w,V);let B=A.dot(X[R])<0?-1:1;W.setXYZW(R,I.x,I.y,I.z,B)}for(let R=0,V=$.count;R<V;++R)if(H[R])D(R);this._transformed=!0}computeVertexNormals(){let J=this.index,Q=this.getAttribute("position");if(Q!==void 0){let $=this.getAttribute("normal");if($===void 0||$.count!==Q.count)$=new V9(new Float32Array(Q.count*3),3),this.setAttribute("normal",$);else for(let q=0,E=$.count;q<E;q++)$.setXYZ(q,0,0,0);let Z=new x,K=new x,W=new x,Y=new x,X=new x,H=new x,U=new x,N=new x;if(J)for(let q=0,E=J.count;q<E;q+=3){let G=J.getX(q+0),O=J.getX(q+1),_=J.getX(q+2);Z.fromBufferAttribute(Q,G),K.fromBufferAttribute(Q,O),W.fromBufferAttribute(Q,_),U.subVectors(W,K),N.subVectors(Z,K),U.cross(N),Y.fromBufferAttribute($,G),X.fromBufferAttribute($,O),H.fromBufferAttribute($,_),Y.add(U),X.add(U),H.add(U),$.setXYZ(G,Y.x,Y.y,Y.z),$.setXYZ(O,X.x,X.y,X.z),$.setXYZ(_,H.x,H.y,H.z)}else for(let q=0,E=Q.count;q<E;q+=3)Z.fromBufferAttribute(Q,q+0),K.fromBufferAttribute(Q,q+1),W.fromBufferAttribute(Q,q+2),U.subVectors(W,K),N.subVectors(Z,K),U.cross(N),$.setXYZ(q+0,U.x,U.y,U.z),$.setXYZ(q+1,U.x,U.y,U.z),$.setXYZ(q+2,U.x,U.y,U.z);this.normalizeNormals(),$.needsUpdate=!0}}normalizeNormals(){let J=this.attributes.normal;for(let Q=0,$=J.count;Q<$;Q++)uJ.fromBufferAttribute(J,Q),uJ.normalize(),J.setXYZ(Q,uJ.x,uJ.y,uJ.z)}toNonIndexed(){function J(Y,X){let{array:H,itemSize:U,normalized:N}=Y,q=new H.constructor(X.length*U),E=0,G=0;for(let O=0,_=X.length;O<_;O++){if(Y.isInterleavedBufferAttribute)E=X[O]*Y.data.stride+Y.offset;else E=X[O]*U;for(let M=0;M<U;M++)q[G++]=H[E++]}return new V9(q,U,N)}if(this.index===null)return o0("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let Q=new kJ,$=this.index.array,Z=this.attributes;for(let Y in Z){let X=Z[Y],H=J(X,$);Q.setAttribute(Y,H)}let K=this.morphAttributes;for(let Y in K){let X=[],H=K[Y];for(let U=0,N=H.length;U<N;U++){let q=H[U],E=J(q,$);X.push(E)}Q.morphAttributes[Y]=X}Q.morphTargetsRelative=this.morphTargetsRelative;let W=this.groups;for(let Y=0,X=W.length;Y<X;Y++){let H=W[Y];Q.addGroup(H.start,H.count,H.materialIndex)}return Q}toJSON(){let J={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(J.uuid=this.uuid,J.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,J.name=this.name,Object.keys(this.userData).length>0)J.userData=this.userData;if(this.parameters!==void 0&&this._transformed!==!0){let X=this.parameters;for(let H in X)if(X[H]!==void 0)J[H]=X[H];return J}J.data={attributes:{}};let Q=this.index;if(Q!==null)J.data.index={type:Q.array.constructor.name,array:Array.prototype.slice.call(Q.array)};let $=this.attributes;for(let X in $){let H=$[X];J.data.attributes[X]=H.toJSON(J.data)}let Z={},K=!1;for(let X in this.morphAttributes){let H=this.morphAttributes[X],U=[];for(let N=0,q=H.length;N<q;N++){let E=H[N];U.push(E.toJSON(J.data))}if(U.length>0)Z[X]=U,K=!0}if(K)J.data.morphAttributes=Z,J.data.morphTargetsRelative=this.morphTargetsRelative;let W=this.groups;if(W.length>0)J.data.groups=JSON.parse(JSON.stringify(W));let Y=this.boundingSphere;if(Y!==null)J.data.boundingSphere=Y.toJSON();return J}clone(){return new this.constructor().copy(this)}copy(J){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let Q={};this.name=J.name;let $=J.index;if($!==null)this.setIndex($.clone());let Z=J.attributes;for(let H in Z){let U=Z[H];this.setAttribute(H,U.clone(Q))}let K=J.morphAttributes;for(let H in K){let U=[],N=K[H];for(let q=0,E=N.length;q<E;q++)U.push(N[q].clone(Q));this.morphAttributes[H]=U}this.morphTargetsRelative=J.morphTargetsRelative;let W=J.groups;for(let H=0,U=W.length;H<U;H++){let N=W[H];this.addGroup(N.start,N.count,N.materialIndex)}let Y=J.boundingBox;if(Y!==null)this.boundingBox=Y.clone();let X=J.boundingSphere;if(X!==null)this.boundingSphere=X.clone();return this.drawRange.start=J.drawRange.start,this.drawRange.count=J.drawRange.count,this.userData=J.userData,this._transformed=J._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class YZ{constructor(J,Q){this.isInterleavedBuffer=!0,this.array=J,this.stride=Q,this.count=J!==void 0?J.length/Q:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=X8()}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.array=new J.array.constructor(J.array),this.count=J.count,this.stride=J.stride,this.usage=J.usage,this}copyAt(J,Q,$){J*=this.stride,$*=Q.stride;for(let Z=0,K=this.stride;Z<K;Z++)this.array[J+Z]=Q.array[$+Z];return this}set(J,Q=0){return this.array.set(J,Q),this}clone(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=NK(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=this.array.slice(0).buffer;let $=new this.array.constructor(J.arrayBuffers[Q]),Z=new this.constructor($,this.stride);return Z.setUsage(this.usage),Z}onUpload(J){return this.onUploadCallback=J,this}toJSON(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};let Q=NK(this.array);if(J.arrayBuffers[Q]===void 0)J.arrayBuffers[Q]=Array.from(new Uint32Array(this.array.slice(0).buffer));let $={uuid:this.uuid,buffer:Q,type:this.array.constructor.name,stride:this.stride};return $.usage=this.usage,$}}function NK(J){if(J.buffer._uuid===void 0)J.buffer._uuid=X8();if(J.byteOffset===0&&J.byteLength===J.buffer.byteLength)return J.buffer._uuid;return J.buffer._uuid+":"+J.byteOffset+":"+J.byteLength}var J9=new x;class z7{constructor(J,Q,$,Z=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=J,this.itemSize=Q,this.offset=$,this.normalized=Z,this._normalizationScale=J!==void 0?c6(J.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(J){this.data.needsUpdate=J}applyMatrix4(J){for(let Q=0,$=this.data.count;Q<$;Q++)J9.fromBufferAttribute(this,Q),J9.applyMatrix4(J),this.setXYZ(Q,J9.x,J9.y,J9.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)J9.fromBufferAttribute(this,Q),J9.applyNormalMatrix(J),this.setXYZ(Q,J9.x,J9.y,J9.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)J9.fromBufferAttribute(this,Q),J9.transformDirection(J),this.setXYZ(Q,J9.x,J9.y,J9.z);return this}getComponent(J,Q){let $=this.array[J*this.data.stride+this.offset+Q];if(this.normalized)$=this._denormalize($);return $}setComponent(J,Q,$){if(this.normalized)$=this._normalize($);return this.data.array[J*this.data.stride+this.offset+Q]=$,this}setX(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset]=Q,this}setY(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+1]=Q,this}setZ(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+2]=Q,this}setW(J,Q){if(this.normalized)Q=this._normalize(Q);return this.data.array[J*this.data.stride+this.offset+3]=Q,this}getX(J){let Q=this.data.array[J*this.data.stride+this.offset];if(this.normalized)Q=this._denormalize(Q);return Q}getY(J){let Q=this.data.array[J*this.data.stride+this.offset+1];if(this.normalized)Q=this._denormalize(Q);return Q}getZ(J){let Q=this.data.array[J*this.data.stride+this.offset+2];if(this.normalized)Q=this._denormalize(Q);return Q}getW(J){let Q=this.data.array[J*this.data.stride+this.offset+3];if(this.normalized)Q=this._denormalize(Q);return Q}setXY(J,Q,$){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this}setXYZ(J,Q,$,Z){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),Z=this._normalize(Z);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=Z,this}setXYZW(J,Q,$,Z,K){if(J=J*this.data.stride+this.offset,this.normalized)Q=this._normalize(Q),$=this._normalize($),Z=this._normalize(Z),K=this._normalize(K);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=Z,this.data.array[J+3]=K,this}clone(J){if(J===void 0){P7("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let Z=$*this.data.stride+this.offset;for(let K=0;K<this.itemSize;K++)Q.push(this.data.array[Z+K])}return new V9(new this.array.constructor(Q),this.itemSize,this.normalized)}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.clone(J);return new z7(J.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(J){if(J===void 0){P7("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let Z=$*this.data.stride+this.offset;for(let K=0;K<this.itemSize;K++)Q.push(this.data.array[Z+K])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:Q,normalized:this.normalized}}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.toJSON(J);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}_denormalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.max(J/Q,-1):SW(J,this.data.array)}_normalize(J){let Q=this._normalizationScale;return Q!==void 0?Math.round(J*Q):jW(J,this.data.array)}}var nQ=new x,RX=new x,GX=new JJ;class C9{constructor(J=new x(1,0,0),Q=0){this.isPlane=!0,this.normal=J,this.constant=Q}set(J,Q){return this.normal.copy(J),this.constant=Q,this}setComponents(J,Q,$,Z){return this.normal.set(J,Q,$),this.constant=Z,this}setFromNormalAndCoplanarPoint(J,Q){return this.normal.copy(J),this.constant=-Q.dot(this.normal),this}setFromCoplanarPoints(J,Q,$){let Z=nQ.subVectors($,Q).cross(RX.subVectors(J,Q)).normalize();return this.setFromNormalAndCoplanarPoint(Z,J),this}copy(J){return this.normal.copy(J.normal),this.constant=J.constant,this}normalize(){let J=1/this.normal.length();return this.normal.multiplyScalar(J),this.constant*=J,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(J){return this.normal.dot(J)+this.constant}distanceToSphere(J){return this.distanceToPoint(J.center)-J.radius}projectPoint(J,Q){return Q.copy(J).addScaledVector(this.normal,-this.distanceToPoint(J))}intersectLine(J,Q,$=!0){let Z=J.delta(nQ),K=this.normal.dot(Z);if(K===0){if(this.distanceToPoint(J.start)===0)return Q.copy(J.start);return null}let W=-(J.start.dot(this.normal)+this.constant)/K;if($===!0&&(W<0||W>1))return null;return Q.copy(J.start).addScaledVector(Z,W)}intersectsLine(J){let Q=this.distanceToPoint(J.start),$=this.distanceToPoint(J.end);return Q<0&&$>0||$<0&&Q>0}intersectsBox(J){return J.intersectsPlane(this)}intersectsSphere(J){return J.intersectsPlane(this)}coplanarPoint(J){return J.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(J,Q){let $=Q||GX.getNormalMatrix(J),Z=this.coplanarPoint(nQ).applyMatrix4(J),K=this.normal.applyMatrix3($).normalize();return this.constant=-Z.dot(K),this}translate(J){return this.constant-=J.dot(this.normal),this}equals(J){return J.normal.equals(this.normal)&&J.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(J){return this.normal.fromArray(J.normal),this.constant=J.constant,this}}var MX=0;class s9 extends c9{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:MX++}),this.uuid=X8(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new l0(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(J){if(this._alphaTest>0!==J>0)this.version++;this._alphaTest=J}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(J){if(J===void 0)return;for(let Q in J){let $=J[Q];if($===void 0){o0(`Material: parameter '${Q}' has value of undefined.`);continue}let Z=this[Q];if(Z===void 0){o0(`Material: '${Q}' is not a property of THREE.${this.type}.`);continue}if(Z&&Z.isColor)Z.set($);else if(Z&&Z.isVector2&&($&&$.isVector2)||Z&&Z.isEuler&&($&&$.isEuler)||Z&&Z.isVector3&&($&&$.isVector3))Z.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(Q)J={textures:{},images:{}};let $={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if($.uuid=this.uuid,$.type=this.type,$.blending=this.blending,$.side=this.side,$.shadowSide=this.shadowSide,$.vertexColors=this.vertexColors,$.opacity=this.opacity,$.transparent=this.transparent,$.blendSrc=this.blendSrc,$.blendDst=this.blendDst,$.blendEquation=this.blendEquation,$.blendSrcAlpha=this.blendSrcAlpha,$.blendDstAlpha=this.blendDstAlpha,$.blendEquationAlpha=this.blendEquationAlpha,$.blendColor=this.blendColor.getHex(),$.blendAlpha=this.blendAlpha,$.depthFunc=this.depthFunc,$.depthTest=this.depthTest,$.depthWrite=this.depthWrite,$.colorWrite=this.colorWrite,$.clipIntersection=this.clipIntersection,$.clipShadows=this.clipShadows,$.stencilWriteMask=this.stencilWriteMask,$.stencilFunc=this.stencilFunc,$.stencilRef=this.stencilRef,$.stencilFuncMask=this.stencilFuncMask,$.stencilFail=this.stencilFail,$.stencilZFail=this.stencilZFail,$.stencilZPass=this.stencilZPass,$.stencilWrite=this.stencilWrite,$.polygonOffset=this.polygonOffset,$.polygonOffsetFactor=this.polygonOffsetFactor,$.polygonOffsetUnits=this.polygonOffsetUnits,$.dithering=this.dithering,$.alphaTest=this.alphaTest,$.alphaHash=this.alphaHash,$.alphaToCoverage=this.alphaToCoverage,$.premultipliedAlpha=this.premultipliedAlpha,$.forceSinglePass=this.forceSinglePass,$.allowOverride=this.allowOverride,$.visible=this.visible,$.toneMapped=this.toneMapped,$.name=this.name,this.color&&this.color.isColor)$.color=this.color.getHex();if(this.roughness!==void 0)$.roughness=this.roughness;if(this.metalness!==void 0)$.metalness=this.metalness;if(this.sheen!==void 0)$.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)$.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)$.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)$.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0)$.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)$.specular=this.specular.getHex();if(this.specularIntensity!==void 0)$.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)$.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)$.shininess=this.shininess;if(this.clearcoat!==void 0)$.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)$.clearcoatRoughness=this.clearcoatRoughness;if(this.diffuseRoughness!==void 0)$.diffuseRoughness=this.diffuseRoughness;if(this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture)$.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(J).uuid;if(this.clearcoatMap&&this.clearcoatMap.isTexture)$.clearcoatMap=this.clearcoatMap.toJSON(J).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)$.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(J).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)$.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(J).uuid,$.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)$.sheenColorMap=this.sheenColorMap.toJSON(J).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)$.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(J).uuid;if(this.dispersion!==void 0)$.dispersion=this.dispersion;if(this.retroreflectivity!==void 0)$.retroreflectivity=this.retroreflectivity;if(this.iridescence!==void 0)$.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)$.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessMinimum!==void 0)$.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum;if(this.iridescenceThicknessMaximum!==void 0)$.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum;if(this.iridescenceMap&&this.iridescenceMap.isTexture)$.iridescenceMap=this.iridescenceMap.toJSON(J).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)$.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(J).uuid;if(this.anisotropy!==void 0)$.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)$.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)$.anisotropyMap=this.anisotropyMap.toJSON(J).uuid;if(this.map&&this.map.isTexture)$.map=this.map.toJSON(J).uuid;if(this.matcap&&this.matcap.isTexture)$.matcap=this.matcap.toJSON(J).uuid;if(this.alphaMap&&this.alphaMap.isTexture)$.alphaMap=this.alphaMap.toJSON(J).uuid;if(this.lightMap&&this.lightMap.isTexture)$.lightMap=this.lightMap.toJSON(J).uuid,$.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)$.aoMap=this.aoMap.toJSON(J).uuid,$.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)$.bumpMap=this.bumpMap.toJSON(J).uuid,$.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)$.normalMap=this.normalMap.toJSON(J).uuid,$.normalMapType=this.normalMapType,$.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)$.displacementMap=this.displacementMap.toJSON(J).uuid,$.displacementScale=this.displacementScale,$.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)$.roughnessMap=this.roughnessMap.toJSON(J).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)$.metalnessMap=this.metalnessMap.toJSON(J).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)$.emissiveMap=this.emissiveMap.toJSON(J).uuid;if(this.specularMap&&this.specularMap.isTexture)$.specularMap=this.specularMap.toJSON(J).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)$.specularIntensityMap=this.specularIntensityMap.toJSON(J).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)$.specularColorMap=this.specularColorMap.toJSON(J).uuid;if(this.envMap&&this.envMap.isTexture){if($.envMap=this.envMap.toJSON(J).uuid,this.combine!==void 0)$.combine=this.combine}if(this.envMapRotation!==void 0)$.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)$.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)$.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)$.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)$.gradientMap=this.gradientMap.toJSON(J).uuid;if(this.transmission!==void 0)$.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)$.transmissionMap=this.transmissionMap.toJSON(J).uuid;if(this.thickness!==void 0)$.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)$.thicknessMap=this.thicknessMap.toJSON(J).uuid;if(this.attenuationDistance!==void 0)$.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)$.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)$.size=this.size;if(this.sizeAttenuation!==void 0)$.sizeAttenuation=this.sizeAttenuation;if(Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0)$.clippingPlanes=this.clippingPlanes.map((K)=>K.toJSON());if(this.rotation!==void 0)$.rotation=this.rotation;if(this.depthPacking!==void 0)$.depthPacking=this.depthPacking;if(this.linewidth!==void 0)$.linewidth=this.linewidth;if(this.linecap!==void 0)$.linecap=this.linecap;if(this.linejoin!==void 0)$.linejoin=this.linejoin;if(this.dashSize!==void 0)$.dashSize=this.dashSize;if(this.gapSize!==void 0)$.gapSize=this.gapSize;if(this.scale!==void 0)$.scale=this.scale;if(this.wireframe!==void 0)$.wireframe=this.wireframe;if(this.wireframeLinewidth!==void 0)$.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!==void 0)$.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!==void 0)$.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading!==void 0)$.flatShading=this.flatShading;if(this.fog!==void 0)$.fog=this.fog;if(Object.keys(this.userData).length>0)$.userData=this.userData;function Z(K){let W=[];for(let Y in K){let X=K[Y];delete X.metadata,W.push(X)}return W}if(Q){let K=Z(J.textures),W=Z(J.images);if(K.length>0)$.textures=K;if(W.length>0)$.images=W}return $}fromJSON(J,Q){if(J.uuid!==void 0)this.uuid=J.uuid;if(J.name!==void 0)this.name=J.name;if(J.color!==void 0&&this.color!==void 0)this.color.setHex(J.color);if(J.roughness!==void 0)this.roughness=J.roughness;if(J.metalness!==void 0)this.metalness=J.metalness;if(J.sheen!==void 0)this.sheen=J.sheen;if(J.sheenColor!==void 0)this.sheenColor=new l0().setHex(J.sheenColor);if(J.sheenRoughness!==void 0)this.sheenRoughness=J.sheenRoughness;if(J.emissive!==void 0&&this.emissive!==void 0)this.emissive.setHex(J.emissive);if(J.specular!==void 0&&this.specular!==void 0)this.specular.setHex(J.specular);if(J.specularIntensity!==void 0)this.specularIntensity=J.specularIntensity;if(J.specularColor!==void 0&&this.specularColor!==void 0)this.specularColor.setHex(J.specularColor);if(J.shininess!==void 0)this.shininess=J.shininess;if(J.clearcoat!==void 0)this.clearcoat=J.clearcoat;if(J.clearcoatRoughness!==void 0)this.clearcoatRoughness=J.clearcoatRoughness;if(J.diffuseRoughness!==void 0)this.diffuseRoughness=J.diffuseRoughness;if(J.dispersion!==void 0)this.dispersion=J.dispersion;if(J.retroreflectivity!==void 0)this.retroreflectivity=J.retroreflectivity;if(J.iridescence!==void 0)this.iridescence=J.iridescence;if(J.iridescenceIOR!==void 0)this.iridescenceIOR=J.iridescenceIOR;if(J.iridescenceThicknessMinimum!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum;if(J.iridescenceThicknessMaximum!==void 0)this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum;if(J.iridescenceThicknessRange!==void 0)this.iridescenceThicknessMinimum=J.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=J.iridescenceThicknessRange[1];if(J.transmission!==void 0)this.transmission=J.transmission;if(J.thickness!==void 0)this.thickness=J.thickness;if(J.attenuationDistance!==void 0)this.attenuationDistance=J.attenuationDistance;if(J.attenuationColor!==void 0&&this.attenuationColor!==void 0)this.attenuationColor.setHex(J.attenuationColor);if(J.anisotropy!==void 0)this.anisotropy=J.anisotropy;if(J.anisotropyRotation!==void 0)this.anisotropyRotation=J.anisotropyRotation;if(J.fog!==void 0)this.fog=J.fog;if(J.flatShading!==void 0)this.flatShading=J.flatShading;if(J.blending!==void 0)this.blending=J.blending;if(J.combine!==void 0)this.combine=J.combine;if(J.side!==void 0)this.side=J.side;if(J.shadowSide!==void 0)this.shadowSide=J.shadowSide;if(J.opacity!==void 0)this.opacity=J.opacity;if(J.transparent!==void 0)this.transparent=J.transparent;if(J.alphaTest!==void 0)this.alphaTest=J.alphaTest;if(J.alphaHash!==void 0)this.alphaHash=J.alphaHash;if(J.depthFunc!==void 0)this.depthFunc=J.depthFunc;if(J.depthTest!==void 0)this.depthTest=J.depthTest;if(J.depthWrite!==void 0)this.depthWrite=J.depthWrite;if(J.colorWrite!==void 0)this.colorWrite=J.colorWrite;if(J.clippingPlanes!==void 0)this.clippingPlanes=J.clippingPlanes.map(($)=>new C9().fromJSON($));if(J.clipIntersection!==void 0)this.clipIntersection=J.clipIntersection;if(J.clipShadows!==void 0)this.clipShadows=J.clipShadows;if(J.depthPacking!==void 0)this.depthPacking=J.depthPacking;if(J.blendSrc!==void 0)this.blendSrc=J.blendSrc;if(J.blendDst!==void 0)this.blendDst=J.blendDst;if(J.blendEquation!==void 0)this.blendEquation=J.blendEquation;if(J.blendSrcAlpha!==void 0)this.blendSrcAlpha=J.blendSrcAlpha;if(J.blendDstAlpha!==void 0)this.blendDstAlpha=J.blendDstAlpha;if(J.blendEquationAlpha!==void 0)this.blendEquationAlpha=J.blendEquationAlpha;if(J.blendColor!==void 0&&this.blendColor!==void 0)this.blendColor.setHex(J.blendColor);if(J.blendAlpha!==void 0)this.blendAlpha=J.blendAlpha;if(J.stencilWriteMask!==void 0)this.stencilWriteMask=J.stencilWriteMask;if(J.stencilFunc!==void 0)this.stencilFunc=J.stencilFunc;if(J.stencilRef!==void 0)this.stencilRef=J.stencilRef;if(J.stencilFuncMask!==void 0)this.stencilFuncMask=J.stencilFuncMask;if(J.stencilFail!==void 0)this.stencilFail=J.stencilFail;if(J.stencilZFail!==void 0)this.stencilZFail=J.stencilZFail;if(J.stencilZPass!==void 0)this.stencilZPass=J.stencilZPass;if(J.stencilWrite!==void 0)this.stencilWrite=J.stencilWrite;if(J.wireframe!==void 0)this.wireframe=J.wireframe;if(J.wireframeLinewidth!==void 0)this.wireframeLinewidth=J.wireframeLinewidth;if(J.wireframeLinecap!==void 0)this.wireframeLinecap=J.wireframeLinecap;if(J.wireframeLinejoin!==void 0)this.wireframeLinejoin=J.wireframeLinejoin;if(J.rotation!==void 0)this.rotation=J.rotation;if(J.linewidth!==void 0)this.linewidth=J.linewidth;if(J.linecap!==void 0)this.linecap=J.linecap;if(J.linejoin!==void 0)this.linejoin=J.linejoin;if(J.dashSize!==void 0)this.dashSize=J.dashSize;if(J.gapSize!==void 0)this.gapSize=J.gapSize;if(J.scale!==void 0)this.scale=J.scale;if(J.polygonOffset!==void 0)this.polygonOffset=J.polygonOffset;if(J.polygonOffsetFactor!==void 0)this.polygonOffsetFactor=J.polygonOffsetFactor;if(J.polygonOffsetUnits!==void 0)this.polygonOffsetUnits=J.polygonOffsetUnits;if(J.dithering!==void 0)this.dithering=J.dithering;if(J.alphaToCoverage!==void 0)this.alphaToCoverage=J.alphaToCoverage;if(J.premultipliedAlpha!==void 0)this.premultipliedAlpha=J.premultipliedAlpha;if(J.forceSinglePass!==void 0)this.forceSinglePass=J.forceSinglePass;if(J.allowOverride!==void 0)this.allowOverride=J.allowOverride;if(J.visible!==void 0)this.visible=J.visible;if(J.toneMapped!==void 0)this.toneMapped=J.toneMapped;if(J.userData!==void 0)this.userData=J.userData;if(J.vertexColors!==void 0)if(typeof J.vertexColors==="number")this.vertexColors=J.vertexColors>0;else this.vertexColors=J.vertexColors;if(J.size!==void 0)this.size=J.size;if(J.sizeAttenuation!==void 0)this.sizeAttenuation=J.sizeAttenuation;if(J.map!==void 0)this.map=Q[J.map]||null;if(J.matcap!==void 0)this.matcap=Q[J.matcap]||null;if(J.alphaMap!==void 0)this.alphaMap=Q[J.alphaMap]||null;if(J.bumpMap!==void 0)this.bumpMap=Q[J.bumpMap]||null;if(J.bumpScale!==void 0)this.bumpScale=J.bumpScale;if(J.normalMap!==void 0)this.normalMap=Q[J.normalMap]||null;if(J.normalMapType!==void 0)this.normalMapType=J.normalMapType;if(J.normalScale!==void 0){let $=J.normalScale;if(Array.isArray($)===!1)$=[$,$];this.normalScale=new X0().fromArray($)}if(J.displacementMap!==void 0)this.displacementMap=Q[J.displacementMap]||null;if(J.displacementScale!==void 0)this.displacementScale=J.displacementScale;if(J.displacementBias!==void 0)this.displacementBias=J.displacementBias;if(J.roughnessMap!==void 0)this.roughnessMap=Q[J.roughnessMap]||null;if(J.metalnessMap!==void 0)this.metalnessMap=Q[J.metalnessMap]||null;if(J.emissiveMap!==void 0)this.emissiveMap=Q[J.emissiveMap]||null;if(J.emissiveIntensity!==void 0)this.emissiveIntensity=J.emissiveIntensity;if(J.specularMap!==void 0)this.specularMap=Q[J.specularMap]||null;if(J.specularIntensityMap!==void 0)this.specularIntensityMap=Q[J.specularIntensityMap]||null;if(J.specularColorMap!==void 0)this.specularColorMap=Q[J.specularColorMap]||null;if(J.envMap!==void 0)this.envMap=Q[J.envMap]||null;if(J.envMapRotation!==void 0)this.envMapRotation.fromArray(J.envMapRotation);if(J.envMapIntensity!==void 0)this.envMapIntensity=J.envMapIntensity;if(J.reflectivity!==void 0)this.reflectivity=J.reflectivity;if(J.refractionRatio!==void 0)this.refractionRatio=J.refractionRatio;if(J.lightMap!==void 0)this.lightMap=Q[J.lightMap]||null;if(J.lightMapIntensity!==void 0)this.lightMapIntensity=J.lightMapIntensity;if(J.aoMap!==void 0)this.aoMap=Q[J.aoMap]||null;if(J.aoMapIntensity!==void 0)this.aoMapIntensity=J.aoMapIntensity;if(J.gradientMap!==void 0)this.gradientMap=Q[J.gradientMap]||null;if(J.clearcoatMap!==void 0)this.clearcoatMap=Q[J.clearcoatMap]||null;if(J.clearcoatRoughnessMap!==void 0)this.clearcoatRoughnessMap=Q[J.clearcoatRoughnessMap]||null;if(J.clearcoatNormalMap!==void 0)this.clearcoatNormalMap=Q[J.clearcoatNormalMap]||null;if(J.clearcoatNormalScale!==void 0)this.clearcoatNormalScale=new X0().fromArray(J.clearcoatNormalScale);if(J.diffuseRoughnessMap!==void 0)this.diffuseRoughnessMap=Q[J.diffuseRoughnessMap]||null;if(J.iridescenceMap!==void 0)this.iridescenceMap=Q[J.iridescenceMap]||null;if(J.iridescenceThicknessMap!==void 0)this.iridescenceThicknessMap=Q[J.iridescenceThicknessMap]||null;if(J.transmissionMap!==void 0)this.transmissionMap=Q[J.transmissionMap]||null;if(J.thicknessMap!==void 0)this.thicknessMap=Q[J.thicknessMap]||null;if(J.anisotropyMap!==void 0)this.anisotropyMap=Q[J.anisotropyMap]||null;if(J.sheenColorMap!==void 0)this.sheenColorMap=Q[J.sheenColorMap]||null;if(J.sheenRoughnessMap!==void 0)this.sheenRoughnessMap=Q[J.sheenRoughnessMap]||null;return this}clone(){return new this.constructor().copy(this)}copy(J){this.name=J.name,this.blending=J.blending,this.side=J.side,this.vertexColors=J.vertexColors,this.opacity=J.opacity,this.transparent=J.transparent,this.blendSrc=J.blendSrc,this.blendDst=J.blendDst,this.blendEquation=J.blendEquation,this.blendSrcAlpha=J.blendSrcAlpha,this.blendDstAlpha=J.blendDstAlpha,this.blendEquationAlpha=J.blendEquationAlpha,this.blendColor.copy(J.blendColor),this.blendAlpha=J.blendAlpha,this.depthFunc=J.depthFunc,this.depthTest=J.depthTest,this.depthWrite=J.depthWrite,this.stencilWriteMask=J.stencilWriteMask,this.stencilFunc=J.stencilFunc,this.stencilRef=J.stencilRef,this.stencilFuncMask=J.stencilFuncMask,this.stencilFail=J.stencilFail,this.stencilZFail=J.stencilZFail,this.stencilZPass=J.stencilZPass,this.stencilWrite=J.stencilWrite;let Q=J.clippingPlanes,$=null;if(Q!==null){let Z=Q.length;$=new Array(Z);for(let K=0;K!==Z;++K)$[K]=Q[K].clone()}return this.clippingPlanes=$,this.clipIntersection=J.clipIntersection,this.clipShadows=J.clipShadows,this.shadowSide=J.shadowSide,this.colorWrite=J.colorWrite,this.precision=J.precision,this.polygonOffset=J.polygonOffset,this.polygonOffsetFactor=J.polygonOffsetFactor,this.polygonOffsetUnits=J.polygonOffsetUnits,this.dithering=J.dithering,this.alphaTest=J.alphaTest,this.alphaHash=J.alphaHash,this.alphaToCoverage=J.alphaToCoverage,this.premultipliedAlpha=J.premultipliedAlpha,this.forceSinglePass=J.forceSinglePass,this.allowOverride=J.allowOverride,this.visible=J.visible,this.toneMapped=J.toneMapped,this.userData=JSON.parse(JSON.stringify(J.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(J){if(J===!0)this.version++}}class g7 extends s9{constructor(J){super();this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new l0(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.alphaMap=J.alphaMap,this.rotation=J.rotation,this.sizeAttenuation=J.sizeAttenuation,this.fog=J.fog,this}}var u8,R7=new x,l8=new x,d8=new x,c8=new X0,G7=new X0,fW=new GJ,N6=new x,M7=new x,E6=new x,EK=new X0,sQ=new X0,qK=new X0;class a6 extends jJ{constructor(J=new g7){super();if(this.isSprite=!0,this.type="Sprite",u8===void 0){u8=new kJ;let Q=new Float32Array([-0.5,-0.5,0,0,0,0.5,-0.5,0,1,0,0.5,0.5,0,1,1,-0.5,0.5,0,0,1]),$=new YZ(Q,5);u8.setIndex([0,1,2,0,2,3]),u8.setAttribute("position",new z7($,3,0,!1)),u8.setAttribute("uv",new z7($,2,3,!1))}this.geometry=u8,this.material=J,this.center=new X0(0.5,0.5),this.count=1}intersectsFrustum(J){return J.intersectsSprite(this)}raycast(J,Q){if(J.camera===null)a0('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.');if(l8.setFromMatrixScale(this.matrixWorld),fW.copy(J.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(J.camera.matrixWorldInverse,this.matrixWorld),d8.setFromMatrixPosition(this.modelViewMatrix),J.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1)l8.multiplyScalar(-d8.z);let $=this.material.rotation,Z,K;if($!==0)K=Math.cos($),Z=Math.sin($);let W=this.center;q6(N6.set(-0.5,-0.5,0),d8,W,l8,Z,K),q6(M7.set(0.5,-0.5,0),d8,W,l8,Z,K),q6(E6.set(0.5,0.5,0),d8,W,l8,Z,K),EK.set(0,0),sQ.set(1,0),qK.set(1,1);let Y=J.ray.intersectTriangle(N6,M7,E6,!1,R7);if(Y===null){if(q6(M7.set(-0.5,0.5,0),d8,W,l8,Z,K),sQ.set(0,1),Y=J.ray.intersectTriangle(N6,E6,M7,!1,R7),Y===null)return}let X=J.ray.origin.distanceTo(R7);if(X<J.near||X>J.far)return;Q.push({distance:X,point:R7.clone(),uv:U9.getInterpolation(R7,N6,M7,E6,EK,sQ,qK,new X0),face:null,object:this})}copy(J,Q){if(super.copy(J,Q),J.center!==void 0)this.center.copy(J.center);return this.material=J.material,this}toJSON(J){let Q=super.toJSON(J);return Q.object.center=this.center.toArray(),Q}}function q6(J,Q,$,Z,K,W){if(c8.subVectors(J,$).addScalar(0.5).multiply(Z),K!==void 0)G7.x=W*c8.x-K*c8.y,G7.y=K*c8.x+W*c8.y;else G7.copy(c8);J.copy(Q),J.x+=G7.x,J.y+=G7.y,J.applyMatrix4(fW)}var m9=new x,iQ=new x,F6=new x,D6=new x;class XZ{constructor(J=new x,Q=new x(0,0,-1)){this.origin=J,this.direction=Q}set(J,Q){return this.origin.copy(J),this.direction.copy(Q),this}copy(J){return this.origin.copy(J.origin),this.direction.copy(J.direction),this}at(J,Q){return Q.copy(this.origin).addScaledVector(this.direction,J)}lookAt(J){return this.direction.copy(J).sub(this.origin).normalize(),this}recast(J){return this.origin.copy(this.at(J,m9)),this}closestPointToPoint(J,Q){Q.subVectors(J,this.origin);let $=Q.dot(this.direction);if($<0)return Q.copy(this.origin);return Q.copy(this.origin).addScaledVector(this.direction,$)}distanceToPoint(J){return Math.sqrt(this.distanceSqToPoint(J))}distanceSqToPoint(J){let Q=m9.subVectors(J,this.origin).dot(this.direction);if(Q<0)return this.origin.distanceToSquared(J);return m9.copy(this.origin).addScaledVector(this.direction,Q),m9.distanceToSquared(J)}distanceSqToSegment(J,Q,$,Z){iQ.copy(J).add(Q).multiplyScalar(0.5),F6.copy(Q).sub(J).normalize(),D6.copy(this.origin).sub(iQ);let K=J.distanceTo(Q)*0.5,W=-this.direction.dot(F6),Y=D6.dot(this.direction),X=-D6.dot(F6),H=D6.lengthSq(),U=Math.abs(1-W*W),N,q,E,G;if(U>0)if(N=W*X-Y,q=W*Y-X,G=K*U,N>=0)if(q>=-G)if(q<=G){let O=1/U;N*=O,q*=O,E=N*(N+W*q+2*Y)+q*(W*N+q+2*X)+H}else q=K,N=Math.max(0,-(W*q+Y)),E=-N*N+q*(q+2*X)+H;else q=-K,N=Math.max(0,-(W*q+Y)),E=-N*N+q*(q+2*X)+H;else if(q<=-G)N=Math.max(0,-(-W*K+Y)),q=N>0?-K:Math.min(Math.max(-K,-X),K),E=-N*N+q*(q+2*X)+H;else if(q<=G)N=0,q=Math.min(Math.max(-K,-X),K),E=q*(q+2*X)+H;else N=Math.max(0,-(W*K+Y)),q=N>0?K:Math.min(Math.max(-K,-X),K),E=-N*N+q*(q+2*X)+H;else q=W>0?-K:K,N=Math.max(0,-(W*q+Y)),E=-N*N+q*(q+2*X)+H;if($)$.copy(this.origin).addScaledVector(this.direction,N);if(Z)Z.copy(iQ).addScaledVector(F6,q);return E}intersectSphere(J,Q){if(J.radius<0)return null;m9.subVectors(J.center,this.origin);let $=m9.dot(this.direction),Z=m9.dot(m9)-$*$,K=J.radius*J.radius;if(Z>K)return null;let W=Math.sqrt(K-Z),Y=$-W,X=$+W;if(X<0)return null;if(Y<0)return this.at(X,Q);return this.at(Y,Q)}intersectsSphere(J){if(J.radius<0)return!1;return this.distanceSqToPoint(J.center)<=J.radius*J.radius}distanceToPlane(J){let Q=J.normal.dot(this.direction);if(Q===0){if(J.distanceToPoint(this.origin)===0)return 0;return null}let $=-(this.origin.dot(J.normal)+J.constant)/Q;return $>=0?$:null}intersectPlane(J,Q){let $=this.distanceToPlane(J);if($===null)return null;return this.at($,Q)}intersectsPlane(J){let Q=J.distanceToPoint(this.origin);if(Q===0)return!0;if(J.normal.dot(this.direction)*Q<0)return!0;return!1}intersectBox(J,Q){let $,Z,K,W,Y,X,H=1/this.direction.x,U=1/this.direction.y,N=1/this.direction.z,q=this.origin;if(H>=0)$=(J.min.x-q.x)*H,Z=(J.max.x-q.x)*H;else $=(J.max.x-q.x)*H,Z=(J.min.x-q.x)*H;if(U>=0)K=(J.min.y-q.y)*U,W=(J.max.y-q.y)*U;else K=(J.max.y-q.y)*U,W=(J.min.y-q.y)*U;if($>W||K>Z)return null;if(K>$||isNaN($))$=K;if(W<Z||isNaN(Z))Z=W;if(N>=0)Y=(J.min.z-q.z)*N,X=(J.max.z-q.z)*N;else Y=(J.max.z-q.z)*N,X=(J.min.z-q.z)*N;if($>X||Y>Z)return null;if(Y>$||$!==$)$=Y;if(X<Z||Z!==Z)Z=X;if(Z<0)return null;return this.at($>=0?$:Z,Q)}intersectsBox(J){return this.intersectBox(J,m9)!==null}intersectTriangle(J,Q,$,Z,K){let W=this.origin,Y=this.direction,X=Y.x,H=Y.y,U=Y.z,N=J.x-W.x,q=J.y-W.y,E=J.z-W.z,G=Q.x-W.x,O=Q.y-W.y,_=Q.z-W.z,M=$.x-W.x,F=$.y-W.y,L=$.z-W.z,I=Math.abs(X),A=Math.abs(H),C=Math.abs(U),w,D,R,V,S,B,k,v,z,f,h,b;if(I>=A&&I>=C)if(R=X,B=N,z=G,b=M,X>=0)w=H,D=U,V=q,S=E,k=O,v=_,f=F,h=L;else w=U,D=H,V=E,S=q,k=_,v=O,f=L,h=F;else if(A>=C)if(R=H,B=q,z=O,b=F,H>=0)w=U,D=X,V=E,S=N,k=_,v=G,f=L,h=M;else w=X,D=U,V=N,S=E,k=G,v=_,f=M,h=L;else if(R=U,B=E,z=_,b=L,U>=0)w=X,D=H,V=N,S=q,k=G,v=O,f=M,h=F;else w=H,D=X,V=q,S=N,k=O,v=G,f=F,h=M;if(R===0)return null;let Q0=w/R,c=D/R,e=1/R,N0=V-Q0*B,I0=S-c*B,s=k-Q0*z,l=v-c*z,W0=f-Q0*b,F0=h-c*b,D0=W0*l-F0*s,U0=N0*F0-I0*W0,i=s*I0-l*N0;if(Z){if(D0<0||U0<0||i<0)return null}else if((D0<0||U0<0||i<0)&&(D0>0||U0>0||i>0))return null;let H0=D0+U0+i;if(H0===0)return null;let a=e*(D0*B+U0*z+i*b);if(H0>0?a<0:a>0)return null;return this.at(a/H0,K)}applyMatrix4(J){return this.origin.applyMatrix4(J),this.direction.transformDirection(J),this}equals(J){return J.origin.equals(this.origin)&&J.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class H8 extends s9{constructor(J){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new l0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $9,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.fog=J.fog,this}}var FK=new GJ,R8=new XZ,O6=new P8,DK=new x,R6=new x,G6=new x,M6=new x,oQ=new x,L6=new x,OK=new x,V6=new x;class AJ extends jJ{constructor(J=new kJ,Q=new H8){super();this.isMesh=!0,this.type="Mesh",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(J,Q){if(super.copy(J,Q),J.morphTargetInfluences!==void 0)this.morphTargetInfluences=J.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(J.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},J.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let Z=Q[$[0]];if(Z!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let K=0,W=Z.length;K<W;K++){let Y=Z[K].name||String(K);this.morphTargetInfluences.push(0),this.morphTargetDictionary[Y]=K}}}}getVertexPosition(J,Q){let $=this.geometry,Z=$.attributes.position,K=$.morphAttributes.position,W=$.morphTargetsRelative;Q.fromBufferAttribute(Z,J);let Y=this.morphTargetInfluences;if(K&&Y){L6.set(0,0,0);for(let X=0,H=K.length;X<H;X++){let U=Y[X],N=K[X];if(U===0)continue;if(oQ.fromBufferAttribute(N,J),W)L6.addScaledVector(oQ,U);else L6.addScaledVector(oQ.sub(Q),U)}Q.add(L6)}return Q}intersectsFrustum(J){return J.intersectsObject(this)}raycast(J,Q){let $=this.geometry,Z=this.material,K=this.matrixWorld;if(Z===void 0)return;if($.boundingSphere===null)$.computeBoundingSphere();if(O6.copy($.boundingSphere),O6.applyMatrix4(K),R8.copy(J.ray).recast(J.near),O6.containsPoint(R8.origin)===!1){if(R8.intersectSphere(O6,DK)===null)return;if(R8.origin.distanceToSquared(DK)>(J.far-J.near)**2)return}if(FK.copy(K).invert(),R8.copy(J.ray).applyMatrix4(FK),$.boundingBox!==null){if(R8.intersectsBox($.boundingBox)===!1)return}this._computeIntersections(J,Q,R8)}_computeIntersections(J,Q,$){let Z,K=this.geometry,W=this.material,Y=K.index,X=K.attributes.position,H=K.attributes.uv,U=K.attributes.uv1,N=K.attributes.normal,q=K.groups,E=K.drawRange;if(Y!==null)if(Array.isArray(W))for(let G=0,O=q.length;G<O;G++){let _=q[G],M=W[_.materialIndex],F=Math.max(_.start,E.start),L=Math.min(Y.count,Math.min(_.start+_.count,E.start+E.count));for(let I=F,A=L;I<A;I+=3){let C=Y.getX(I),w=Y.getX(I+1),D=Y.getX(I+2);if(Z=B6(this,M,J,$,H,U,N,C,w,D),Z)Z.faceIndex=Math.floor(I/3),Z.face.materialIndex=_.materialIndex,Q.push(Z)}}else{let G=Math.max(0,E.start),O=Math.min(Y.count,E.start+E.count);for(let _=G,M=O;_<M;_+=3){let F=Y.getX(_),L=Y.getX(_+1),I=Y.getX(_+2);if(Z=B6(this,W,J,$,H,U,N,F,L,I),Z)Z.faceIndex=Math.floor(_/3),Q.push(Z)}}else if(X!==void 0)if(Array.isArray(W))for(let G=0,O=q.length;G<O;G++){let _=q[G],M=W[_.materialIndex],F=Math.max(_.start,E.start),L=Math.min(X.count,Math.min(_.start+_.count,E.start+E.count));for(let I=F,A=L;I<A;I+=3){let C=I,w=I+1,D=I+2;if(Z=B6(this,M,J,$,H,U,N,C,w,D),Z)Z.faceIndex=Math.floor(I/3),Z.face.materialIndex=_.materialIndex,Q.push(Z)}}else{let G=Math.max(0,E.start),O=Math.min(X.count,E.start+E.count);for(let _=G,M=O;_<M;_+=3){let F=_,L=_+1,I=_+2;if(Z=B6(this,W,J,$,H,U,N,F,L,I),Z)Z.faceIndex=Math.floor(_/3),Q.push(Z)}}}}function LX(J,Q,$,Z,K,W,Y,X){let H;if(Q.side===1)H=Z.intersectTriangle(Y,W,K,!0,X);else H=Z.intersectTriangle(K,W,Y,Q.side===0,X);if(H===null)return null;V6.copy(X),V6.applyMatrix4(J.matrixWorld);let U=$.ray.origin.distanceTo(V6);if(U<$.near||U>$.far)return null;return{distance:U,point:V6.clone(),object:J}}function B6(J,Q,$,Z,K,W,Y,X,H,U){J.getVertexPosition(X,R6),J.getVertexPosition(H,G6),J.getVertexPosition(U,M6);let N=LX(J,Q,$,Z,R6,G6,M6,OK);if(N){let q=new x;if(U9.getBarycoord(OK,R6,G6,M6,q),K)N.uv=U9.getInterpolatedAttribute(K,X,H,U,q,new X0);if(W)N.uv1=U9.getInterpolatedAttribute(W,X,H,U,q,new X0);if(Y){if(N.normal=U9.getInterpolatedAttribute(Y,X,H,U,q,new x),N.normal.dot(Z.direction)>0)N.normal.multiplyScalar(-1)}let E={a:X,b:H,c:U,normal:new x,materialIndex:0};U9.getNormal(R6,G6,M6,E.normal),N.face=E,N.barycoord=q}return N}class r6 extends dJ{constructor(J=null,Q=1,$=1,Z,K,W,Y,X,H=1003,U=1003,N,q){super(null,W,Y,X,H,U,Z,K,N,q);this.isDataTexture=!0,this.image={data:J,width:Q,height:$},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class w6 extends V9{constructor(J,Q,$,Z=1){super(J,Q,$);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=Z}copy(J){return super.copy(J),this.meshPerAttribute=J.meshPerAttribute,this}toJSON(){let J=super.toJSON();return J.meshPerAttribute=this.meshPerAttribute,J.isInstancedBufferAttribute=!0,J}}var n8=new GJ,RK=new GJ,I6=[],GK=new n9,VX=new GJ,L7=new AJ,V7=new P8;class W7 extends AJ{constructor(J,Q,$){super(J,Q);this.isInstancedMesh=!0,this.instanceMatrix=new w6(new Float32Array($*16),16),this.instanceColor=null,this.morphTexture=null,this.count=$,this.boundingBox=null,this.boundingSphere=null;for(let Z=0;Z<$;Z++)this.setMatrixAt(Z,VX)}computeBoundingBox(){let J=this.geometry,Q=this.count;if(this.boundingBox===null)this.boundingBox=new n9;if(J.boundingBox===null)J.computeBoundingBox();this.boundingBox.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,n8),GK.copy(J.boundingBox).applyMatrix4(n8),this.boundingBox.union(GK)}computeBoundingSphere(){let J=this.geometry,Q=this.count;if(this.boundingSphere===null)this.boundingSphere=new P8;if(J.boundingSphere===null)J.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,n8),V7.copy(J.boundingSphere).applyMatrix4(n8),this.boundingSphere.union(V7)}copy(J,Q){return super.copy(J,Q),this.instanceMatrix.copy(J.instanceMatrix),this.morphTexture=J.morphTexture!==null?J.morphTexture.clone():null,this.instanceColor=J.instanceColor!==null?J.instanceColor.clone():null,this.count=J.count,this.boundingBox=J.boundingBox!==null?J.boundingBox.clone():null,this.boundingSphere=J.boundingSphere!==null?J.boundingSphere.clone():null,this}getColorAt(J,Q){if(this.instanceColor===null)return Q.setRGB(1,1,1);else return Q.fromArray(this.instanceColor.array,J*3)}getMatrixAt(J,Q){return Q.fromArray(this.instanceMatrix.array,J*16)}getMorphAt(J,Q){let $=Q.morphTargetInfluences,Z=this.morphTexture.source.data.data,K=$.length+1,W=J*K+1;for(let Y=0;Y<$.length;Y++)$[Y]=Z[W+Y]}raycast(J,Q){let $=this.matrixWorld,Z=this.count;if(L7.geometry=this.geometry,L7.material=this.material,L7.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(V7.copy(this.boundingSphere),V7.applyMatrix4($),J.ray.intersectsSphere(V7)===!1)return;for(let K=0;K<Z;K++){this.getMatrixAt(K,n8),RK.multiplyMatrices($,n8),L7.matrixWorld=RK,L7.raycast(J,I6);for(let W=0,Y=I6.length;W<Y;W++){let X=I6[W];X.instanceId=K,X.object=this,Q.push(X)}I6.length=0}}setColorAt(J,Q){if(this.instanceColor===null)this.instanceColor=new w6(new Float32Array(this.instanceMatrix.count*3).fill(1),3);return Q.toArray(this.instanceColor.array,J*3),this}setMatrixAt(J,Q){return Q.toArray(this.instanceMatrix.array,J*16),this}setMorphAt(J,Q){let $=Q.morphTargetInfluences,Z=$.length+1;if(this.morphTexture===null)this.morphTexture=new r6(new Float32Array(Z*this.count),Z,this.count,1028,1015);let K=this.morphTexture.source.data.data,W=0;for(let H=0;H<$.length;H++)W+=$[H];let Y=this.geometry.morphTargetsRelative?1:1-W,X=Z*J;return K[X]=Y,K.set($,X+1),this}updateMorphTargets(){}dispose(){if(super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null)this.instanceColor.dispose();if(this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null}}var G8=new P8,BX=new X0(0.5,0.5),_6=new x;class L8{constructor(J=new C9,Q=new C9,$=new C9,Z=new C9,K=new C9,W=new C9){this.planes=[J,Q,$,Z,K,W]}set(J,Q,$,Z,K,W){let Y=this.planes;return Y[0].copy(J),Y[1].copy(Q),Y[2].copy($),Y[3].copy(Z),Y[4].copy(K),Y[5].copy(W),this}copy(J){let Q=this.planes;for(let $=0;$<6;$++)Q[$].copy(J.planes[$]);return this}setFromProjectionMatrix(J,Q=2000,$=!1){let Z=this.planes,K=J.elements,W=K[0],Y=K[1],X=K[2],H=K[3],U=K[4],N=K[5],q=K[6],E=K[7],G=K[8],O=K[9],_=K[10],M=K[11],F=K[12],L=K[13],I=K[14],A=K[15];if(Z[0].setComponents(H-W,E-U,M-G,A-F).normalize(),Z[1].setComponents(H+W,E+U,M+G,A+F).normalize(),Z[2].setComponents(H+Y,E+N,M+O,A+L).normalize(),Z[3].setComponents(H-Y,E-N,M-O,A-L).normalize(),$)Z[4].setComponents(X,q,_,I).normalize(),Z[5].setComponents(H-X,E-q,M-_,A-I).normalize();else if(Z[4].setComponents(H-X,E-q,M-_,A-I).normalize(),Q===2000)Z[5].setComponents(H+X,E+q,M+_,A+I).normalize();else if(Q===2001)Z[5].setComponents(X,q,_,I).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+Q);return this}intersectsObject(J){if(J.boundingSphere!==void 0){if(J.boundingSphere===null)J.computeBoundingSphere();G8.copy(J.boundingSphere).applyMatrix4(J.matrixWorld)}else{let Q=J.geometry;if(Q.boundingSphere===null)Q.computeBoundingSphere();G8.copy(Q.boundingSphere).applyMatrix4(J.matrixWorld)}return this.intersectsSphere(G8)}intersectsSprite(J){G8.center.set(0,0,0);let Q=BX.distanceTo(J.center);return G8.radius=0.7071067811865476+Q,G8.applyMatrix4(J.matrixWorld),this.intersectsSphere(G8)}intersectsSphere(J){let Q=this.planes,$=J.center,Z=-J.radius;for(let K=0;K<6;K++)if(Q[K].distanceToPoint($)<Z)return!1;return!0}intersectsBox(J){let Q=this.planes;for(let $=0;$<6;$++){let Z=Q[$];if(_6.x=Z.normal.x>0?J.max.x:J.min.x,_6.y=Z.normal.y>0?J.max.y:J.min.y,_6.z=Z.normal.z>0?J.max.z:J.min.z,Z.distanceToPoint(_6)<0)return!1}return!0}containsPoint(J){let Q=this.planes;for(let $=0;$<6;$++)if(Q[$].distanceToPoint(J)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}var MK=new GJ;class t6{constructor(){this.coordinateSystem=2000,this._frustums=[],this._count=0}setFromArrayCamera(J){let Q=J.cameras,$=this._frustums;for(let Z=0;Z<Q.length;Z++){let K=Q[Z];if(MK.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),$[Z]===void 0)$[Z]=new L8;$[Z].setFromProjectionMatrix(MK,K.coordinateSystem,K.reversedDepth)}return this._count=Q.length,this}getFrustum(J){return this._frustums[J]}intersectsObject(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsObject(J))return!0;return!1}intersectsSprite(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSprite(J))return!0;return!1}intersectsSphere(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsSphere(J))return!0;return!1}intersectsBox(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].intersectsBox(J))return!0;return!1}containsPoint(J){let Q=this._frustums;for(let $=0;$<this._count;$++)if(Q[$].containsPoint(J))return!0;return!1}copy(J){this.coordinateSystem=J.coordinateSystem;let Q=this._frustums,$=J._frustums;for(let Z=0;Z<J._count;Z++){if(Q[Z]===void 0)Q[Z]=new L8;Q[Z].copy($[Z])}return this._count=J._count,this}clone(){return new t6().copy(this)}}class e6 extends dJ{constructor(J=[],Q=301,$,Z,K,W,Y,X,H,U){super(J,Q,$,Z,K,W,Y,X,H,U);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(J){this.image=J}}class JQ extends dJ{constructor(J,Q,$,Z,K,W,Y,X,H){super(J,Q,$,Z,K,W,Y,X,H);this.isCanvasTexture=!0,this.needsUpdate=!0}}class U8 extends dJ{constructor(J,Q,$=1014,Z,K,W,Y=1003,X=1003,H,U=1026,N=1){if(U!==1026&&U!==1027)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let q={width:J,height:Q,depth:N};super(q,Z,K,W,Y,X,U,$,H);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(J){return super.copy(J),this.source=new h7(Object.assign({},J.image)),this.compareFunction=J.compareFunction,this}toJSON(J){let Q=super.toJSON(J);return Q.compareFunction=this.compareFunction,Q}}class QQ extends U8{constructor(J,Q=1014,$=301,Z,K,W=1003,Y=1003,X,H=1026){let U={width:J,height:J,depth:1},N=[U,U,U,U,U,U];super(J,J,Q,$,Z,K,W,Y,X,H);this.image=N,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(J){this.image=J}}class $Q extends dJ{constructor(J=null){super();this.sourceTexture=J,this.isExternalTexture=!0}copy(J){return super.copy(J),this.sourceTexture=J.sourceTexture,this}}class r0 extends kJ{constructor(J=1,Q=1,$=1,Z=1,K=1,W=1){super();this.type="BoxGeometry",this.parameters={width:J,height:Q,depth:$,widthSegments:Z,heightSegments:K,depthSegments:W};let Y=this;Z=Math.floor(Z),K=Math.floor(K),W=Math.floor(W);let X=[],H=[],U=[],N=[],q=0,E=0;G("z","y","x",-1,-1,$,Q,J,W,K,0),G("z","y","x",1,-1,$,Q,-J,W,K,1),G("x","z","y",1,1,J,$,Q,Z,W,2),G("x","z","y",1,-1,J,$,-Q,Z,W,3),G("x","y","z",1,-1,J,Q,$,Z,K,4),G("x","y","z",-1,-1,J,Q,-$,Z,K,5),this.setIndex(X),this.setAttribute("position",new e0(H,3)),this.setAttribute("normal",new e0(U,3)),this.setAttribute("uv",new e0(N,2));function G(O,_,M,F,L,I,A,C,w,D,R){let V=I/w,S=A/D,B=I/2,k=A/2,v=C/2,z=w+1,f=D+1,h=0,b=0,Q0=new x;for(let c=0;c<f;c++){let e=c*S-k;for(let N0=0;N0<z;N0++){let I0=N0*V-B;Q0[O]=I0*F,Q0[_]=e*L,Q0[M]=v,H.push(Q0.x,Q0.y,Q0.z),Q0[O]=0,Q0[_]=0,Q0[M]=C>0?1:-1,U.push(Q0.x,Q0.y,Q0.z),N.push(N0/w),N.push(1-c/D),h+=1}}for(let c=0;c<D;c++)for(let e=0;e<w;e++){let N0=q+e+z*c,I0=q+e+z*(c+1),s=q+(e+1)+z*(c+1),l=q+(e+1)+z*c;X.push(N0,I0,l),X.push(I0,s,l),b+=6}Y.addGroup(E,b,R),E+=b,q+=h}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new r0(J.width,J.height,J.depth,J.widthSegments,J.heightSegments,J.depthSegments)}}class vJ extends kJ{constructor(J=1,Q=1,$=4,Z=8,K=1){super();this.type="CapsuleGeometry",this.parameters={radius:J,height:Q,capSegments:$,radialSegments:Z,heightSegments:K},Q=Math.max(0,Q),$=Math.max(1,Math.floor($)),Z=Math.max(3,Math.floor(Z)),K=Math.max(1,Math.floor(K));let W=[],Y=[],X=[],H=[],U=Q/2,N=Math.PI/2*J,q=Q,E=2*N+q,G=$*2+K,O=Z+1,_=new x,M=new x;for(let F=0;F<=G;F++){let L=0,I=0,A=0,C=0;if(F<=$){let R=F/$,V=R*Math.PI/2;I=-U-J*Math.cos(V),A=J*Math.sin(V),C=-J*Math.cos(V),L=R*N}else if(F<=$+K){let R=(F-$)/K;I=-U+R*Q,A=J,C=0,L=N+R*q}else{let R=(F-$-K)/$,V=R*Math.PI/2;I=U+J*Math.sin(V),A=J*Math.cos(V),C=J*Math.sin(V),L=N+q+R*N}let w=Math.max(0,Math.min(1,L/E)),D=0;if(F===0)D=0.5/Z;else if(F===G)D=-0.5/Z;for(let R=0;R<=Z;R++){let V=R/Z,S=V*Math.PI*2,B=Math.sin(S),k=Math.cos(S);M.x=-A*k,M.y=I,M.z=A*B,Y.push(M.x,M.y,M.z),_.set(-A*k,C,A*B),_.normalize(),X.push(_.x,_.y,_.z),H.push(V+D,w)}if(F>0){let R=(F-1)*O;for(let V=0;V<Z;V++){let S=R+V,B=R+V+1,k=F*O+V,v=F*O+V+1;W.push(S,B,k),W.push(B,v,k)}}}this.setIndex(W),this.setAttribute("position",new e0(Y,3)),this.setAttribute("normal",new e0(X,3)),this.setAttribute("uv",new e0(H,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new vJ(J.radius,J.height,J.capSegments,J.radialSegments,J.heightSegments)}}class Z9 extends kJ{constructor(J=1,Q=32,$=0,Z=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:J,segments:Q,thetaStart:$,thetaLength:Z},Q=Math.max(3,Q);let K=[],W=[],Y=[],X=[],H=new x,U=new X0;W.push(0,0,0),Y.push(0,0,1),X.push(0.5,0.5);for(let N=0,q=3;N<=Q;N++,q+=3){let E=$+N/Q*Z;H.x=J*Math.cos(E),H.y=J*Math.sin(E),W.push(H.x,H.y,H.z),Y.push(0,0,1),U.x=(W[q]/J+1)/2,U.y=(W[q+1]/J+1)/2,X.push(U.x,U.y)}for(let N=1;N<=Q;N++)K.push(N,N+1,0);this.setIndex(K),this.setAttribute("position",new e0(W,3)),this.setAttribute("normal",new e0(Y,3)),this.setAttribute("uv",new e0(X,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new Z9(J.radius,J.segments,J.thetaStart,J.thetaLength)}}class p0 extends kJ{constructor(J=1,Q=1,$=1,Z=32,K=1,W=!1,Y=0,X=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:J,radiusBottom:Q,height:$,radialSegments:Z,heightSegments:K,openEnded:W,thetaStart:Y,thetaLength:X};let H=this;Z=Math.floor(Z),K=Math.floor(K);let U=[],N=[],q=[],E=[],G=0,O=[],_=$/2,M=0;if(F(),W===!1){if(J>0)L(!0);if(Q>0)L(!1)}this.setIndex(U),this.setAttribute("position",new e0(N,3)),this.setAttribute("normal",new e0(q,3)),this.setAttribute("uv",new e0(E,2));function F(){let I=new x,A=new x,C=0,w=(Q-J)/$;for(let D=0;D<=K;D++){let R=[],V=D/K,S=V*(Q-J)+J;for(let B=0;B<=Z;B++){let k=B/Z,v=k*X+Y,z=Math.sin(v),f=Math.cos(v);A.x=S*z,A.y=-V*$+_,A.z=S*f,N.push(A.x,A.y,A.z),I.set(z,w,f).normalize(),q.push(I.x,I.y,I.z),E.push(k,1-V),R.push(G++)}O.push(R)}for(let D=0;D<Z;D++)for(let R=0;R<K;R++){let V=O[R][D],S=O[R+1][D],B=O[R+1][D+1],k=O[R][D+1];if(J>0||R!==0)U.push(V,S,k),C+=3;if(Q>0||R!==K-1)U.push(S,B,k),C+=3}H.addGroup(M,C,0),M+=C}function L(I){let A=G,C=new X0,w=new x,D=0,R=I===!0?J:Q,V=I===!0?1:-1;for(let B=1;B<=Z;B++)N.push(0,_*V,0),q.push(0,V,0),E.push(0.5,0.5),G++;let S=G;for(let B=0;B<=Z;B++){let v=B/Z*X+Y,z=Math.cos(v),f=Math.sin(v);w.x=R*f,w.y=_*V,w.z=R*z,N.push(w.x,w.y,w.z),q.push(0,V,0),C.x=z*0.5+0.5,C.y=f*0.5*V+0.5,E.push(C.x,C.y),G++}for(let B=0;B<Z;B++){let k=A+B,v=S+B;if(I===!0)U.push(v,v+1,k);else U.push(v+1,v,k);D+=3}H.addGroup(M,D,I===!0?1:2),M+=D}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new p0(J.radiusTop,J.radiusBottom,J.height,J.radialSegments,J.heightSegments,J.openEnded,J.thetaStart,J.thetaLength)}}class ZQ extends kJ{constructor(J=[],Q=[],$=1,Z=0){super();this.type="PolyhedronGeometry",this.parameters={vertices:J,indices:Q,radius:$,detail:Z};let K=[],W=[];if(Y(Z),H($),U(),this.setAttribute("position",new e0(K,3)),this.setAttribute("normal",new e0(K.slice(),3)),this.setAttribute("uv",new e0(W,2)),Z===0)this.computeVertexNormals();else this.normalizeNormals();function Y(F){let L=new x,I=new x,A=new x;for(let C=0;C<Q.length;C+=3)E(Q[C+0],L),E(Q[C+1],I),E(Q[C+2],A),X(L,I,A,F)}function X(F,L,I,A){let C=A+1,w=[];for(let D=0;D<=C;D++){w[D]=[];let R=F.clone().lerp(I,D/C),V=L.clone().lerp(I,D/C),S=C-D;for(let B=0;B<=S;B++)if(B===0&&D===C)w[D][B]=R;else w[D][B]=R.clone().lerp(V,B/S)}for(let D=0;D<C;D++)for(let R=0;R<2*(C-D)-1;R++){let V=Math.floor(R/2);if(R%2===0)q(w[D][V+1]),q(w[D+1][V]),q(w[D][V]);else q(w[D][V+1]),q(w[D+1][V+1]),q(w[D+1][V])}}function H(F){let L=new x;for(let I=0;I<K.length;I+=3)L.x=K[I+0],L.y=K[I+1],L.z=K[I+2],L.normalize().multiplyScalar(F),K[I+0]=L.x,K[I+1]=L.y,K[I+2]=L.z}function U(){let F=new x;for(let L=0;L<K.length;L+=3){F.x=K[L+0],F.y=K[L+1],F.z=K[L+2];let I=_(F)/2/Math.PI+0.5,A=M(F)/Math.PI+0.5;W.push(I,1-A)}G(),N()}function N(){for(let F=0;F<W.length;F+=6){let L=W[F+0],I=W[F+2],A=W[F+4],C=Math.max(L,I,A),w=Math.min(L,I,A);if(C>0.9&&w<0.1){if(L<0.2)W[F+0]+=1;if(I<0.2)W[F+2]+=1;if(A<0.2)W[F+4]+=1}}}function q(F){K.push(F.x,F.y,F.z)}function E(F,L){let I=F*3;L.x=J[I+0],L.y=J[I+1],L.z=J[I+2]}function G(){let F=new x,L=new x,I=new x,A=new x,C=new X0,w=new X0,D=new X0;for(let R=0,V=0;R<K.length;R+=9,V+=6){F.set(K[R+0],K[R+1],K[R+2]),L.set(K[R+3],K[R+4],K[R+5]),I.set(K[R+6],K[R+7],K[R+8]),C.set(W[V+0],W[V+1]),w.set(W[V+2],W[V+3]),D.set(W[V+4],W[V+5]),A.copy(F).add(L).add(I).divideScalar(3);let S=_(A);O(C,V+0,F,S),O(w,V+2,L,S),O(D,V+4,I,S)}}function O(F,L,I,A){if(A<0&&F.x===1)W[L]=F.x-1;if(I.x===0&&I.z===0)W[L]=A/2/Math.PI+0.5}function _(F){return Math.atan2(F.z,-F.x)}function M(F){return Math.atan2(-F.y,Math.sqrt(F.x*F.x+F.z*F.z))}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new ZQ(J.vertices,J.indices,J.radius,J.detail)}}class z8 extends ZQ{constructor(J=1,Q=0){let $=(1+Math.sqrt(5))/2,Z=1/$,K=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-Z,-$,0,-Z,$,0,Z,-$,0,Z,$,-Z,-$,0,-Z,$,0,Z,-$,0,Z,$,0,-$,0,-Z,$,0,-Z,-$,0,Z,$,0,Z],W=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(K,W,J,Q);this.type="DodecahedronGeometry",this.parameters={radius:J,detail:Q}}static fromJSON(J){return new z8(J.radius,J.detail)}}class F9{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){o0("Curve: .getPoint() not implemented.")}getPointAt(J,Q){let $=this.getUtoTmapping(J);return this.getPoint($,Q)}getPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));return Q}getSpacedPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPointAt($/J));return Q}getLength(){let J=this.getLengths();return J[J.length-1]}getLengths(J=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===J+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let Q=[],$,Z=this.getPoint(0),K=0;Q.push(0);for(let W=1;W<=J;W++)$=this.getPoint(W/J),K+=$.distanceTo(Z),Q.push(K),Z=$;return this.cacheArcLengths=Q,Q}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(J,Q=null){let $=this.getLengths(),Z=0,K=$.length,W;if(Q)W=Q;else W=J*$[K-1];let Y=0,X=K-1,H;while(Y<=X)if(Z=Math.floor(Y+(X-Y)/2),H=$[Z]-W,H<0)Y=Z+1;else if(H>0)X=Z-1;else{X=Z;break}if(Z=X,$[Z]===W)return Z/(K-1);let U=$[Z],q=$[Z+1]-U,E=(W-U)/q;return(Z+E)/(K-1)}getTangent(J,Q){let Z=J-0.0001,K=J+0.0001;if(Z<0)Z=0;if(K>1)K=1;let W=this.getPoint(Z),Y=this.getPoint(K),X=Q||(W.isVector2?new X0:new x);return X.copy(Y).sub(W).normalize(),X}getTangentAt(J,Q){let $=this.getUtoTmapping(J);return this.getTangent($,Q)}computeFrenetFrames(J,Q=!1){let $=new x,Z=[],K=[],W=[],Y=new x,X=new GJ;for(let E=0;E<=J;E++){let G=E/J;Z[E]=this.getTangentAt(G,new x)}K[0]=new x,W[0]=new x;let H=Number.MAX_VALUE,U=Math.abs(Z[0].x),N=Math.abs(Z[0].y),q=Math.abs(Z[0].z);if(U<=H)H=U,$.set(1,0,0);if(N<=H)H=N,$.set(0,1,0);if(q<=H)$.set(0,0,1);Y.crossVectors(Z[0],$).normalize(),K[0].crossVectors(Z[0],Y),W[0].crossVectors(Z[0],K[0]);for(let E=1;E<=J;E++){if(K[E]=K[E-1].clone(),W[E]=W[E-1].clone(),Y.crossVectors(Z[E-1],Z[E]),Y.length()>Number.EPSILON){Y.normalize();let G=Math.acos(WJ(Z[E-1].dot(Z[E]),-1,1));K[E].applyMatrix4(X.makeRotationAxis(Y,G))}W[E].crossVectors(Z[E],K[E])}if(Q===!0){let E=Math.acos(WJ(K[0].dot(K[J]),-1,1));if(E/=J,Z[0].dot(Y.crossVectors(K[0],K[J]))>0)E=-E;for(let G=1;G<=J;G++)K[G].applyMatrix4(X.makeRotationAxis(Z[G],E*G)),W[G].crossVectors(Z[G],K[G])}return{tangents:Z,normals:K,binormals:W}}clone(){return new this.constructor().copy(this)}copy(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let J={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return J.arcLengthDivisions=this.arcLengthDivisions,J.type=this.type,J}fromJSON(J){return this.arcLengthDivisions=J.arcLengthDivisions,this.cacheArcLengths=null,this}}class p7 extends F9{constructor(J=0,Q=0,$=1,Z=1,K=0,W=Math.PI*2,Y=!1,X=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=J,this.aY=Q,this.xRadius=$,this.yRadius=Z,this.aStartAngle=K,this.aEndAngle=W,this.aClockwise=Y,this.aRotation=X}getPoint(J,Q=new X0){let $=Q,Z=Math.PI*2,K=this.aEndAngle-this.aStartAngle,W=Math.abs(K)<Number.EPSILON;while(K<0)K+=Z;while(K>Z)K-=Z;if(K<Number.EPSILON)if(W)K=0;else K=Z;if(this.aClockwise===!0&&!W)if(K===Z)K=-Z;else K=K-Z;let Y=this.aStartAngle+J*K,X=this.aX+this.xRadius*Math.cos(Y),H=this.aY+this.yRadius*Math.sin(Y);if(this.aRotation!==0){let U=Math.cos(this.aRotation),N=Math.sin(this.aRotation),q=X-this.aX,E=H-this.aY;X=q*U-E*N+this.aX,H=q*N+E*U+this.aY}return $.set(X,H)}copy(J){return super.copy(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}toJSON(){let J=super.toJSON();return J.aX=this.aX,J.aY=this.aY,J.xRadius=this.xRadius,J.yRadius=this.yRadius,J.aStartAngle=this.aStartAngle,J.aEndAngle=this.aEndAngle,J.aClockwise=this.aClockwise,J.aRotation=this.aRotation,J}fromJSON(J){return super.fromJSON(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}}class HZ extends p7{constructor(J,Q,$,Z,K,W){super(J,Q,$,$,Z,K,W);this.isArcCurve=!0,this.type="ArcCurve"}}function UZ(){let J=0,Q=0,$=0,Z=0;function K(W,Y,X,H){J=W,Q=X,$=-3*W+3*Y-2*X-H,Z=2*W-2*Y+X+H}return{initCatmullRom:function(W,Y,X,H,U){K(Y,X,U*(X-W),U*(H-Y))},initNonuniformCatmullRom:function(W,Y,X,H,U,N,q){let E=(Y-W)/U-(X-W)/(U+N)+(X-Y)/N,G=(X-Y)/N-(H-Y)/(N+q)+(H-X)/q;E*=N,G*=N,K(Y,X,E,G)},calc:function(W){let Y=W*W,X=Y*W;return J+Q*W+$*Y+Z*X}}}var LK=new x,VK=new x,aQ=new UZ,rQ=new UZ,tQ=new UZ;class m7 extends F9{constructor(J=[],Q=!1,$="centripetal",Z=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=J,this.closed=Q,this.curveType=$,this.tension=Z}getPoint(J,Q=new x){let $=Q,Z=this.points,K=Z.length,W=(K-(this.closed?0:1))*J,Y=Math.floor(W),X=W-Y;if(this.closed)Y+=Y>0?0:(Math.floor(Math.abs(Y)/K)+1)*K;else if(X===0&&Y===K-1)Y=K-2,X=1;let H,U;if(this.closed||Y>0)H=Z[(Y-1)%K];else VK.subVectors(Z[0],Z[1]).add(Z[0]),H=VK;let N=Z[Y%K],q=Z[(Y+1)%K];if(this.closed||Y+2<K)U=Z[(Y+2)%K];else LK.subVectors(Z[K-1],Z[K-2]).add(Z[K-1]),U=LK;if(this.curveType==="centripetal"||this.curveType==="chordal"){let E=this.curveType==="chordal"?0.5:0.25,G=Math.pow(H.distanceToSquared(N),E),O=Math.pow(N.distanceToSquared(q),E),_=Math.pow(q.distanceToSquared(U),E);if(O<0.0001)O=1;if(G<0.0001)G=O;if(_<0.0001)_=O;aQ.initNonuniformCatmullRom(H.x,N.x,q.x,U.x,G,O,_),rQ.initNonuniformCatmullRom(H.y,N.y,q.y,U.y,G,O,_),tQ.initNonuniformCatmullRom(H.z,N.z,q.z,U.z,G,O,_)}else if(this.curveType==="catmullrom")aQ.initCatmullRom(H.x,N.x,q.x,U.x,this.tension),rQ.initCatmullRom(H.y,N.y,q.y,U.y,this.tension),tQ.initCatmullRom(H.z,N.z,q.z,U.z,this.tension);return $.set(aQ.calc(X),rQ.calc(X),tQ.calc(X)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(Z.clone())}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let Z=this.points[Q];J.points.push(Z.toArray())}return J.closed=this.closed,J.curveType=this.curveType,J.tension=this.tension,J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(new x().fromArray(Z))}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}}function BK(J,Q,$,Z,K){let W=(Z-Q)*0.5,Y=(K-$)*0.5,X=J*J,H=J*X;return(2*$-2*Z+W+Y)*H+(-3*$+3*Z-2*W-Y)*X+W*J+$}function IX(J,Q){let $=1-J;return $*$*Q}function _X(J,Q){return 2*(1-J)*J*Q}function AX(J,Q){return J*J*Q}function I7(J,Q,$,Z){return IX(J,Q)+_X(J,$)+AX(J,Z)}function PX(J,Q){let $=1-J;return $*$*$*Q}function zX(J,Q){let $=1-J;return 3*$*$*J*Q}function CX(J,Q){return 3*(1-J)*J*J*Q}function kX(J,Q){return J*J*J*Q}function _7(J,Q,$,Z,K){return PX(J,Q)+zX(J,$)+CX(J,Z)+kX(J,K)}class KQ extends F9{constructor(J=new X0,Q=new X0,$=new X0,Z=new X0){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=J,this.v1=Q,this.v2=$,this.v3=Z}getPoint(J,Q=new X0){let $=Q,Z=this.v0,K=this.v1,W=this.v2,Y=this.v3;return $.set(_7(J,Z.x,K.x,W.x,Y.x),_7(J,Z.y,K.y,W.y,Y.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class NZ extends F9{constructor(J=new x,Q=new x,$=new x,Z=new x){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=J,this.v1=Q,this.v2=$,this.v3=Z}getPoint(J,Q=new x){let $=Q,Z=this.v0,K=this.v1,W=this.v2,Y=this.v3;return $.set(_7(J,Z.x,K.x,W.x,Y.x),_7(J,Z.y,K.y,W.y,Y.y),_7(J,Z.z,K.z,W.z,Y.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class WQ extends F9{constructor(J=new X0,Q=new X0){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=J,this.v2=Q}getPoint(J,Q=new X0){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new X0){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class EZ extends F9{constructor(J=new x,Q=new x){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=J,this.v2=Q}getPoint(J,Q=new x){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new x){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class YQ extends F9{constructor(J=new X0,Q=new X0,$=new X0){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new X0){let $=Q,Z=this.v0,K=this.v1,W=this.v2;return $.set(I7(J,Z.x,K.x,W.x),I7(J,Z.y,K.y,W.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class XQ extends F9{constructor(J=new x,Q=new x,$=new x){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new x){let $=Q,Z=this.v0,K=this.v1,W=this.v2;return $.set(I7(J,Z.x,K.x,W.x),I7(J,Z.y,K.y,W.y),I7(J,Z.z,K.z,W.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class HQ extends F9{constructor(J=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=J}getPoint(J,Q=new X0){let $=Q,Z=this.points,K=(Z.length-1)*J,W=Math.floor(K),Y=K-W,X=Z[W===0?W:W-1],H=Z[W],U=Z[W>Z.length-2?Z.length-1:W+1],N=Z[W>Z.length-3?Z.length-1:W+2];return $.set(BK(Y,X.x,H.x,U.x,N.x),BK(Y,X.y,H.y,U.y,N.y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(Z.clone())}return this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let Z=this.points[Q];J.points.push(Z.toArray())}return J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(new X0().fromArray(Z))}return this}}var S6=Object.freeze({__proto__:null,ArcCurve:HZ,CatmullRomCurve3:m7,CubicBezierCurve:KQ,CubicBezierCurve3:NZ,EllipseCurve:p7,LineCurve:WQ,LineCurve3:EZ,QuadraticBezierCurve:YQ,QuadraticBezierCurve3:XQ,SplineCurve:HQ});class qZ extends F9{constructor(){super();this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(J){this.curves.push(J)}closePath(){let J=this.curves[0].getPoint(0),Q=this.curves[this.curves.length-1].getPoint(1);if(!J.equals(Q)){let $=J.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new S6[$](Q,J))}return this}getPoint(J,Q){let $=J*this.getLength(),Z=this.getCurveLengths(),K=0;while(K<Z.length){if(Z[K]>=$){let W=Z[K]-$,Y=this.curves[K],X=Y.getLength(),H=X===0?0:1-W/X;return Y.getPointAt(H,Q)}K++}return null}getLength(){let J=this.getCurveLengths();return J[J.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let J=[],Q=0;for(let $=0,Z=this.curves.length;$<Z;$++)Q+=this.curves[$].getLength(),J.push(Q);return this.cacheLengths=J,J}getSpacedPoints(J=40){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));if(this.autoClose)Q.push(Q[0]);return Q}getPoints(J=12){let Q=[],$;for(let Z=0,K=this.curves;Z<K.length;Z++){let W=K[Z],Y=W.isEllipseCurve?J*2:W.isLineCurve||W.isLineCurve3?1:W.isSplineCurve?J*W.points.length:J,X=W.getPoints(Y);for(let H=0;H<X.length;H++){let U=X[H];if($&&$.equals(U))continue;Q.push(U),$=U}}if(this.autoClose&&Q.length>1&&!Q[Q.length-1].equals(Q[0]))Q.push(Q[0]);return Q}copy(J){super.copy(J),this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let Z=J.curves[Q];this.curves.push(Z.clone())}return this.autoClose=J.autoClose,this.cacheLengths=null,this}toJSON(){let J=super.toJSON();J.autoClose=this.autoClose,J.curves=[];for(let Q=0,$=this.curves.length;Q<$;Q++){let Z=this.curves[Q];J.curves.push(Z.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.autoClose=J.autoClose,this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let Z=J.curves[Q];this.curves.push(new S6[Z.type]().fromJSON(Z))}return this.cacheLengths=null,this}}class j6 extends qZ{constructor(J){super();if(this.type="Path",this.currentPoint=new X0,J)this.setFromPoints(J)}setFromPoints(J){this.moveTo(J[0].x,J[0].y);for(let Q=1,$=J.length;Q<$;Q++)this.lineTo(J[Q].x,J[Q].y);return this}moveTo(J,Q){return this.currentPoint.set(J,Q),this}lineTo(J,Q){let $=new WQ(this.currentPoint.clone(),new X0(J,Q));return this.curves.push($),this.currentPoint.set(J,Q),this}quadraticCurveTo(J,Q,$,Z){let K=new YQ(this.currentPoint.clone(),new X0(J,Q),new X0($,Z));return this.curves.push(K),this.currentPoint.set($,Z),this}bezierCurveTo(J,Q,$,Z,K,W){let Y=new KQ(this.currentPoint.clone(),new X0(J,Q),new X0($,Z),new X0(K,W));return this.curves.push(Y),this.currentPoint.set(K,W),this}splineThru(J){let Q=[this.currentPoint.clone()].concat(J),$=new HQ(Q);return this.curves.push($),this.currentPoint.copy(J[J.length-1]),this}arc(J,Q,$,Z,K,W){let Y=this.currentPoint.x,X=this.currentPoint.y;return this.absarc(J+Y,Q+X,$,Z,K,W),this}absarc(J,Q,$,Z,K,W){return this.absellipse(J,Q,$,$,Z,K,W),this}ellipse(J,Q,$,Z,K,W,Y,X){let H=this.currentPoint.x,U=this.currentPoint.y;return this.absellipse(J+H,Q+U,$,Z,K,W,Y,X),this}absellipse(J,Q,$,Z,K,W,Y,X){let H=new p7(J,Q,$,Z,K,W,Y,X);if(this.curves.length>0){let N=H.getPoint(0);if(!N.equals(this.currentPoint))this.lineTo(N.x,N.y)}this.curves.push(H);let U=H.getPoint(1);return this.currentPoint.copy(U),this}copy(J){return super.copy(J),this.currentPoint.copy(J.currentPoint),this}toJSON(){let J=super.toJSON();return J.currentPoint=this.currentPoint.toArray(),J}fromJSON(J){return super.fromJSON(J),this.currentPoint.fromArray(J.currentPoint),this}}class S9 extends j6{constructor(J){super(J);this.uuid=X8(),this.type="Shape",this.holes=[]}getPointsHoles(J){let Q=[];for(let $=0,Z=this.holes.length;$<Z;$++)Q[$]=this.holes[$].getPoints(J);return Q}extractPoints(J){return{shape:this.getPoints(J),holes:this.getPointsHoles(J)}}copy(J){super.copy(J),this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let Z=J.holes[Q];this.holes.push(Z.clone())}return this}toJSON(){let J=super.toJSON();J.uuid=this.uuid,J.holes=[];for(let Q=0,$=this.holes.length;Q<$;Q++){let Z=this.holes[Q];J.holes.push(Z.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.uuid=J.uuid,this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let Z=J.holes[Q];this.holes.push(new j6().fromJSON(Z))}return this}}function TX(J,Q,$=2){let Z=Q&&Q.length,K=Z?Q[0]*$:J.length,W=bW(J,0,K,$,!0),Y=[];if(!W||W.next===W.prev)return Y;let X,H,U;if(Z)W=fX(J,Q,W,$);if(J.length>80*$){X=J[0],H=J[1];let N=X,q=H;for(let E=$;E<K;E+=$){let G=J[E],O=J[E+1];if(G<X)X=G;if(O<H)H=O;if(G>N)N=G;if(O>q)q=O}U=Math.max(N-X,q-H),U=U!==0?32767/U:0}return C7(W,Y,$,X,H,U,0),Y}function bW(J,Q,$,Z,K){let W;if(K===cX(J,Q,$,Z)>0)for(let Y=Q;Y<$;Y+=Z)W=IK(Y/Z|0,J[Y],J[Y+1],W);else for(let Y=$-Z;Y>=Q;Y-=Z)W=IK(Y/Z|0,J[Y],J[Y+1],W);if(W&&t8(W,W.next))T7(W),W=W.next;return W}function V8(J,Q){if(!J)return J;if(!Q)Q=J;let $=J,Z;do if(Z=!1,!$.steiner&&(t8($,$.next)||zJ($.prev,$,$.next)===0)){if(T7($),$=Q=$.prev,$===$.next)break;Z=!0}else $=$.next;while(Z||$!==Q);return Q}function C7(J,Q,$,Z,K,W,Y){if(!J)return;if(!Y&&W)gX(J,Z,K,W);let X=J;while(J.prev!==J.next){let{prev:H,next:U}=J;if(W?SX(J,Z,K,W):wX(J)){Q.push(H.i,J.i,U.i),T7(J),J=U.next,X=U.next;continue}if(J=U,J===X){if(!Y)C7(V8(J),Q,$,Z,K,W,1);else if(Y===1)J=jX(V8(J),Q),C7(J,Q,$,Z,K,W,2);else if(Y===2)vX(J,Q,$,Z,K,W);break}}}function wX(J){let Q=J.prev,$=J,Z=J.next;if(zJ(Q,$,Z)>=0)return!1;let K=Q.x,W=$.x,Y=Z.x,X=Q.y,H=$.y,U=Z.y,N=Math.min(K,W,Y),q=Math.min(X,H,U),E=Math.max(K,W,Y),G=Math.max(X,H,U),O=Z.next;while(O!==Q){if(O.x>=N&&O.x<=E&&O.y>=q&&O.y<=G&&B7(K,X,W,H,Y,U,O.x,O.y)&&zJ(O.prev,O,O.next)>=0)return!1;O=O.next}return!0}function SX(J,Q,$,Z){let K=J.prev,W=J,Y=J.next;if(zJ(K,W,Y)>=0)return!1;let X=K.x,H=W.x,U=Y.x,N=K.y,q=W.y,E=Y.y,G=Math.min(X,H,U),O=Math.min(N,q,E),_=Math.max(X,H,U),M=Math.max(N,q,E),F=J$(G,O,Q,$,Z),L=J$(_,M,Q,$,Z),I=J.prevZ,A=J.nextZ;while(I&&I.z>=F&&A&&A.z<=L){if(I.x>=G&&I.x<=_&&I.y>=O&&I.y<=M&&I!==K&&I!==Y&&B7(X,N,H,q,U,E,I.x,I.y)&&zJ(I.prev,I,I.next)>=0)return!1;if(I=I.prevZ,A.x>=G&&A.x<=_&&A.y>=O&&A.y<=M&&A!==K&&A!==Y&&B7(X,N,H,q,U,E,A.x,A.y)&&zJ(A.prev,A,A.next)>=0)return!1;A=A.nextZ}while(I&&I.z>=F){if(I.x>=G&&I.x<=_&&I.y>=O&&I.y<=M&&I!==K&&I!==Y&&B7(X,N,H,q,U,E,I.x,I.y)&&zJ(I.prev,I,I.next)>=0)return!1;I=I.prevZ}while(A&&A.z<=L){if(A.x>=G&&A.x<=_&&A.y>=O&&A.y<=M&&A!==K&&A!==Y&&B7(X,N,H,q,U,E,A.x,A.y)&&zJ(A.prev,A,A.next)>=0)return!1;A=A.nextZ}return!0}function jX(J,Q){let $=J;do{let Z=$.prev,K=$.next.next;if(!t8(Z,K)&&hW(Z,$,$.next,K)&&k7(Z,K)&&k7(K,Z))Q.push(Z.i,$.i,K.i),T7($),T7($.next),$=J=K;$=$.next}while($!==J);return V8($)}function vX(J,Q,$,Z,K,W){let Y=J;do{let X=Y.next.next;while(X!==Y.prev){if(Y.i!==X.i&&uX(Y,X)){let H=xW(Y,X);Y=V8(Y,Y.next),H=V8(H,H.next),C7(Y,Q,$,Z,K,W,0),C7(H,Q,$,Z,K,W,0);return}X=X.next}Y=Y.next}while(Y!==J)}function fX(J,Q,$,Z){let K=[];for(let W=0,Y=Q.length;W<Y;W++){let X=Q[W]*Z,H=W<Y-1?Q[W+1]*Z:J.length,U=bW(J,X,H,Z,!1);if(U===U.next)U.steiner=!0;K.push(mX(U))}K.sort(bX);for(let W=0;W<K.length;W++)$=yX(K[W],$);return $}function bX(J,Q){let $=J.x-Q.x;if($===0){if($=J.y-Q.y,$===0){let Z=(J.next.y-J.y)/(J.next.x-J.x),K=(Q.next.y-Q.y)/(Q.next.x-Q.x);$=Z-K}}return $}function yX(J,Q){let $=hX(J,Q);if(!$)return Q;let Z=xW($,J);return V8(Z,Z.next),V8($,$.next)}function hX(J,Q){let $=Q,Z=J.x,K=J.y,W=-1/0,Y;if(t8(J,$))return $;do{if(t8(J,$.next))return $.next;else if(K<=$.y&&K>=$.next.y&&$.next.y!==$.y){let q=$.x+(K-$.y)*($.next.x-$.x)/($.next.y-$.y);if(q<=Z&&q>W){if(W=q,Y=$.x<$.next.x?$:$.next,q===Z)return Y}}$=$.next}while($!==Q);if(!Y)return null;let X=Y,H=Y.x,U=Y.y,N=1/0;$=Y;do{if(Z>=$.x&&$.x>=H&&Z!==$.x&&yW(K<U?Z:W,K,H,U,K<U?W:Z,K,$.x,$.y)){let q=Math.abs(K-$.y)/(Z-$.x);if(k7($,J)&&(q<N||q===N&&($.x>Y.x||$.x===Y.x&&xX(Y,$))))Y=$,N=q}$=$.next}while($!==X);return Y}function xX(J,Q){return zJ(J.prev,J,Q.prev)<0&&zJ(Q.next,J,J.next)<0}function gX(J,Q,$,Z){let K=J;do{if(K.z===0)K.z=J$(K.x,K.y,Q,$,Z);K.prevZ=K.prev,K.nextZ=K.next,K=K.next}while(K!==J);K.prevZ.nextZ=null,K.prevZ=null,pX(K)}function pX(J){let Q,$=1;do{let Z=J,K;J=null;let W=null;Q=0;while(Z){Q++;let Y=Z,X=0;for(let U=0;U<$;U++)if(X++,Y=Y.nextZ,!Y)break;let H=$;while(X>0||H>0&&Y){if(X!==0&&(H===0||!Y||Z.z<=Y.z))K=Z,Z=Z.nextZ,X--;else K=Y,Y=Y.nextZ,H--;if(W)W.nextZ=K;else J=K;K.prevZ=W,W=K}Z=Y}W.nextZ=null,$*=2}while(Q>1);return J}function J$(J,Q,$,Z,K){return J=(J-$)*K|0,Q=(Q-Z)*K|0,J=(J|J<<8)&16711935,J=(J|J<<4)&252645135,J=(J|J<<2)&858993459,J=(J|J<<1)&1431655765,Q=(Q|Q<<8)&16711935,Q=(Q|Q<<4)&252645135,Q=(Q|Q<<2)&858993459,Q=(Q|Q<<1)&1431655765,J|Q<<1}function mX(J){let Q=J,$=J;do{if(Q.x<$.x||Q.x===$.x&&Q.y<$.y)$=Q;Q=Q.next}while(Q!==J);return $}function yW(J,Q,$,Z,K,W,Y,X){return(K-Y)*(Q-X)>=(J-Y)*(W-X)&&(J-Y)*(Z-X)>=($-Y)*(Q-X)&&($-Y)*(W-X)>=(K-Y)*(Z-X)}function B7(J,Q,$,Z,K,W,Y,X){return!(J===Y&&Q===X)&&yW(J,Q,$,Z,K,W,Y,X)}function uX(J,Q){return J.next.i!==Q.i&&J.prev.i!==Q.i&&!lX(J,Q)&&(k7(J,Q)&&k7(Q,J)&&dX(J,Q)&&(zJ(J.prev,J,Q.prev)||zJ(J,Q.prev,Q))||t8(J,Q)&&zJ(J.prev,J,J.next)>0&&zJ(Q.prev,Q,Q.next)>0)}function zJ(J,Q,$){return(Q.y-J.y)*($.x-Q.x)-(Q.x-J.x)*($.y-Q.y)}function t8(J,Q){return J.x===Q.x&&J.y===Q.y}function hW(J,Q,$,Z){let K=P6(zJ(J,Q,$)),W=P6(zJ(J,Q,Z)),Y=P6(zJ($,Z,J)),X=P6(zJ($,Z,Q));if(K!==W&&Y!==X)return!0;if(K===0&&A6(J,$,Q))return!0;if(W===0&&A6(J,Z,Q))return!0;if(Y===0&&A6($,J,Z))return!0;if(X===0&&A6($,Q,Z))return!0;return!1}function A6(J,Q,$){return Q.x<=Math.max(J.x,$.x)&&Q.x>=Math.min(J.x,$.x)&&Q.y<=Math.max(J.y,$.y)&&Q.y>=Math.min(J.y,$.y)}function P6(J){return J>0?1:J<0?-1:0}function lX(J,Q){let $=J;do{if($.i!==J.i&&$.next.i!==J.i&&$.i!==Q.i&&$.next.i!==Q.i&&hW($,$.next,J,Q))return!0;$=$.next}while($!==J);return!1}function k7(J,Q){return zJ(J.prev,J,J.next)<0?zJ(J,Q,J.next)>=0&&zJ(J,J.prev,Q)>=0:zJ(J,Q,J.prev)<0||zJ(J,J.next,Q)<0}function dX(J,Q){let $=J,Z=!1,K=(J.x+Q.x)/2,W=(J.y+Q.y)/2;do{if($.y>W!==$.next.y>W&&$.next.y!==$.y&&K<($.next.x-$.x)*(W-$.y)/($.next.y-$.y)+$.x)Z=!Z;$=$.next}while($!==J);return Z}function xW(J,Q){let $=Q$(J.i,J.x,J.y),Z=Q$(Q.i,Q.x,Q.y),K=J.next,W=Q.prev;return J.next=Q,Q.prev=J,$.next=K,K.prev=$,Z.next=$,$.prev=Z,W.next=Z,Z.prev=W,Z}function IK(J,Q,$,Z){let K=Q$(J,Q,$);if(!Z)K.prev=K,K.next=K;else K.next=Z.next,K.prev=Z,Z.next.prev=K,Z.next=K;return K}function T7(J){if(J.next.prev=J.prev,J.prev.next=J.next,J.prevZ)J.prevZ.nextZ=J.nextZ;if(J.nextZ)J.nextZ.prevZ=J.prevZ}function Q$(J,Q,$){return{i:J,x:Q,y:$,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function cX(J,Q,$,Z){let K=0;for(let W=Q,Y=$-Z;W<$;W+=Z)K+=(J[Y]-J[W])*(J[W+1]+J[Y+1]),Y=W;return K}class gW{static triangulate(J,Q,$=2){return TX(J,Q,$)}}class k9{static area(J){let Q=J.length,$=0;for(let Z=Q-1,K=0;K<Q;Z=K++)$+=J[Z].x*J[K].y-J[K].x*J[Z].y;return $*0.5}static isClockWise(J){return k9.area(J)<0}static triangulateShape(J,Q){let $=[],Z=[],K=[];_K(J),AK($,J);let W=J.length;Q.forEach(_K);for(let X=0;X<Q.length;X++)Z.push(W),W+=Q[X].length,AK($,Q[X]);let Y=gW.triangulate($,Z);for(let X=0;X<Y.length;X+=3)K.push(Y.slice(X,X+3));return K}}function _K(J){let Q=J.length;if(Q>2&&J[Q-1].equals(J[0]))J.pop()}function AK(J,Q){for(let $=0;$<Q.length;$++)J.push(Q[$].x),J.push(Q[$].y)}class C8 extends kJ{constructor(J=new S9([new X0(0.5,0.5),new X0(-0.5,0.5),new X0(-0.5,-0.5),new X0(0.5,-0.5)]),Q={}){super();this.type="ExtrudeGeometry",this.parameters={shapes:J,options:Q},J=Array.isArray(J)?J:[J];let $=this,Z=[],K=[];for(let Y=0,X=J.length;Y<X;Y++){let H=J[Y];W(H)}this.setAttribute("position",new e0(Z,3)),this.setAttribute("uv",new e0(K,2)),this.computeVertexNormals();function W(Y){let X=[],H=Q.curveSegments!==void 0?Q.curveSegments:12,U=Q.steps!==void 0?Q.steps:1,N=Q.depth!==void 0?Q.depth:1,q=Q.bevelEnabled!==void 0?Q.bevelEnabled:!0,E=Q.bevelThickness!==void 0?Q.bevelThickness:0.2,G=Q.bevelSize!==void 0?Q.bevelSize:E-0.1,O=Q.bevelOffset!==void 0?Q.bevelOffset:0,_=Q.bevelSegments!==void 0?Q.bevelSegments:3,M=Q.extrudePath,F=Q.UVGenerator!==void 0?Q.UVGenerator:nX,L,I=!1,A,C,w,D;if(M){L=M.getSpacedPoints(U),I=!0,q=!1;let m=M.isCatmullRomCurve3?M.closed:!1;A=M.computeFrenetFrames(U,m),C=new x,w=new x,D=new x}if(!q)_=0,E=0,G=0,O=0;let R=Y.extractPoints(H),V=R.shape,S=R.holes;if(!k9.isClockWise(V)){V=V.reverse();for(let m=0,t=S.length;m<t;m++){let $0=S[m];if(k9.isClockWise($0))S[m]=$0.reverse()}}function k(m){let E0=m[0];for(let R0=1;R0<=m.length;R0++){let _0=R0%m.length,T0=m[_0],A0=T0.x-E0.x,f0=T0.y-E0.y,i0=A0*A0+f0*f0,g=Math.max(Math.abs(T0.x),Math.abs(T0.y),Math.abs(E0.x),Math.abs(E0.y)),OJ=0.000000000000000000010000000000000001*g*g;if(i0<=OJ){m.splice(_0,1),R0--;continue}E0=T0}}k(V),S.forEach(k);let v=S.length,z=V;for(let m=0;m<v;m++){let t=S[m];V=V.concat(t)}function f(m,t,$0){if(!t)a0("ExtrudeGeometry: vec does not exist");return m.clone().addScaledVector(t,$0)}let h=V.length;function b(m,t,$0){let E0,R0,_0,T0=m.x-t.x,A0=m.y-t.y,f0=$0.x-m.x,i0=$0.y-m.y,g=T0*T0+A0*A0,OJ=T0*i0-A0*f0;if(Math.abs(OJ)>Number.EPSILON){let s0=Math.sqrt(g),EJ=Math.sqrt(f0*f0+i0*i0),G0=t.x-A0/s0,t0=t.y+T0/s0,y0=$0.x-i0/EJ,m0=$0.y+f0/EJ,DJ=((y0-G0)*i0-(m0-t0)*f0)/(T0*i0-A0*f0);E0=G0+T0*DJ-m.x,R0=t0+A0*DJ-m.y;let j=E0*E0+R0*R0;if(j<=2)return new X0(E0,R0);else _0=Math.sqrt(j/2)}else{let s0=!1;if(T0>Number.EPSILON){if(f0>Number.EPSILON)s0=!0}else if(T0<-Number.EPSILON){if(f0<-Number.EPSILON)s0=!0}else if(Math.sign(A0)===Math.sign(i0))s0=!0;if(s0)E0=-A0,R0=T0,_0=Math.sqrt(g);else E0=T0,R0=A0,_0=Math.sqrt(g/2)}return new X0(E0/_0,R0/_0)}let Q0=[];for(let m=0,t=z.length,$0=t-1,E0=m+1;m<t;m++,$0++,E0++){if($0===t)$0=0;if(E0===t)E0=0;Q0[m]=b(z[m],z[$0],z[E0])}let c=[],e,N0=Q0.concat();for(let m=0,t=v;m<t;m++){let $0=S[m];e=[];for(let E0=0,R0=$0.length,_0=R0-1,T0=E0+1;E0<R0;E0++,_0++,T0++){if(_0===R0)_0=0;if(T0===R0)T0=0;e[E0]=b($0[E0],$0[_0],$0[T0])}c.push(e),N0=N0.concat(e)}let I0;if(_===0)I0=k9.triangulateShape(z,S);else{let m=[],t=[];for(let $0=0;$0<_;$0++){let E0=$0/_,R0=E*Math.cos(E0*Math.PI/2),_0=G*Math.sin(E0*Math.PI/2)+O;for(let T0=0,A0=z.length;T0<A0;T0++){let f0=f(z[T0],Q0[T0],_0);if(U0(f0.x,f0.y,-R0),E0===0)m.push(f0)}for(let T0=0,A0=v;T0<A0;T0++){let f0=S[T0];e=c[T0];let i0=[];for(let g=0,OJ=f0.length;g<OJ;g++){let s0=f(f0[g],e[g],_0);if(U0(s0.x,s0.y,-R0),E0===0)i0.push(s0)}if(E0===0)t.push(i0)}}I0=k9.triangulateShape(m,t)}let s=I0.length,l=G+O;for(let m=0;m<h;m++){let t=q?f(V[m],N0[m],l):V[m];if(!I)U0(t.x,t.y,0);else w.copy(A.normals[0]).multiplyScalar(t.x),C.copy(A.binormals[0]).multiplyScalar(t.y),D.copy(L[0]).add(w).add(C),U0(D.x,D.y,D.z)}for(let m=1;m<=U;m++)for(let t=0;t<h;t++){let $0=q?f(V[t],N0[t],l):V[t];if(!I)U0($0.x,$0.y,N/U*m);else w.copy(A.normals[m]).multiplyScalar($0.x),C.copy(A.binormals[m]).multiplyScalar($0.y),D.copy(L[m]).add(w).add(C),U0(D.x,D.y,D.z)}for(let m=_-1;m>=0;m--){let t=m/_,$0=E*Math.cos(t*Math.PI/2),E0=G*Math.sin(t*Math.PI/2)+O;for(let R0=0,_0=z.length;R0<_0;R0++){let T0=f(z[R0],Q0[R0],E0);U0(T0.x,T0.y,N+$0)}for(let R0=0,_0=S.length;R0<_0;R0++){let T0=S[R0];e=c[R0];for(let A0=0,f0=T0.length;A0<f0;A0++){let i0=f(T0[A0],e[A0],E0);if(!I)U0(i0.x,i0.y,N+$0);else U0(i0.x,i0.y+L[U-1].y,L[U-1].x+$0)}}}W0(),F0();function W0(){let m=Z.length/3;if(q){let t=0,$0=h*t;for(let E0=0;E0<s;E0++){let R0=I0[E0];i(R0[2]+$0,R0[1]+$0,R0[0]+$0)}t=U+_*2,$0=h*t;for(let E0=0;E0<s;E0++){let R0=I0[E0];i(R0[0]+$0,R0[1]+$0,R0[2]+$0)}}else{for(let t=0;t<s;t++){let $0=I0[t];i($0[2],$0[1],$0[0])}for(let t=0;t<s;t++){let $0=I0[t];i($0[0]+h*U,$0[1]+h*U,$0[2]+h*U)}}$.addGroup(m,Z.length/3-m,0)}function F0(){let m=Z.length/3,t=0;D0(z,t),t+=z.length;for(let $0=0,E0=S.length;$0<E0;$0++){let R0=S[$0];D0(R0,t),t+=R0.length}$.addGroup(m,Z.length/3-m,1)}function D0(m,t){let $0=m.length;while(--$0>=0){let E0=$0,R0=$0-1;if(R0<0)R0=m.length-1;for(let _0=0,T0=U+_*2;_0<T0;_0++){let A0=h*_0,f0=h*(_0+1),i0=t+E0+A0,g=t+R0+A0,OJ=t+R0+f0,s0=t+E0+f0;H0(i0,g,OJ,s0)}}}function U0(m,t,$0){X.push(m),X.push(t),X.push($0)}function i(m,t,$0){a(m),a(t),a($0);let E0=Z.length/3,R0=F.generateTopUV($,Z,E0-3,E0-2,E0-1);O0(R0[0]),O0(R0[1]),O0(R0[2])}function H0(m,t,$0,E0){a(m),a(t),a(E0),a(t),a($0),a(E0);let R0=Z.length/3,_0=F.generateSideWallUV($,Z,R0-6,R0-3,R0-2,R0-1);O0(_0[0]),O0(_0[1]),O0(_0[3]),O0(_0[1]),O0(_0[2]),O0(_0[3])}function a(m){Z.push(X[m*3+0]),Z.push(X[m*3+1]),Z.push(X[m*3+2])}function O0(m){K.push(m.x),K.push(m.y)}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes,$=this.parameters.options;return sX(Q,$,J)}static fromJSON(J,Q){let $=[];for(let K=0,W=J.shapes.length;K<W;K++){let Y=Q[J.shapes[K]];$.push(Y)}let Z=J.options.extrudePath;if(Z!==void 0)J.options.extrudePath=new S6[Z.type]().fromJSON(Z);return new C8($,J.options)}}var nX={generateTopUV:function(J,Q,$,Z,K){let W=Q[$*3],Y=Q[$*3+1],X=Q[Z*3],H=Q[Z*3+1],U=Q[K*3],N=Q[K*3+1];return[new X0(W,Y),new X0(X,H),new X0(U,N)]},generateSideWallUV:function(J,Q,$,Z,K,W){let Y=Q[$*3],X=Q[$*3+1],H=Q[$*3+2],U=Q[Z*3],N=Q[Z*3+1],q=Q[Z*3+2],E=Q[K*3],G=Q[K*3+1],O=Q[K*3+2],_=Q[W*3],M=Q[W*3+1],F=Q[W*3+2];if(Math.abs(X-N)<Math.abs(Y-U))return[new X0(Y,1-H),new X0(U,1-q),new X0(E,1-O),new X0(_,1-F)];else return[new X0(X,1-H),new X0(N,1-q),new X0(G,1-O),new X0(M,1-F)]}};function sX(J,Q,$){if($.shapes=[],Array.isArray(J))for(let Z=0,K=J.length;Z<K;Z++){let W=J[Z];$.shapes.push(W.uuid)}else $.shapes.push(J.uuid);if($.options=Object.assign({},Q),Q.extrudePath!==void 0)$.options.extrudePath=Q.extrudePath.toJSON();return $}class TJ extends kJ{constructor(J=[new X0(0,-0.5),new X0(0.5,0),new X0(0,0.5)],Q=12,$=0,Z=Math.PI*2){super();this.type="LatheGeometry",this.parameters={points:J,segments:Q,phiStart:$,phiLength:Z},Q=Math.floor(Q),Z=WJ(Z,0,Math.PI*2);let K=[],W=[],Y=[],X=[],H=[],U=1/Q,N=new x,q=new X0,E=new x,G=new x,O=new x,_=0,M=0;for(let F=0;F<=J.length-1;F++)switch(F){case 0:_=J[F+1].x-J[F].x,M=J[F+1].y-J[F].y,E.x=M*1,E.y=-_,E.z=M*0,O.copy(E),E.normalize(),X.push(E.x,E.y,E.z);break;case J.length-1:O.normalize(),X.push(O.x,O.y,O.z);break;default:_=J[F+1].x-J[F].x,M=J[F+1].y-J[F].y,E.x=M*1,E.y=-_,E.z=M*0,G.copy(E),E.x+=O.x,E.y+=O.y,E.z+=O.z,E.normalize(),X.push(E.x,E.y,E.z),O.copy(G)}for(let F=0;F<=Q;F++){let L=$+F*U*Z,I=Math.sin(L),A=Math.cos(L);for(let C=0;C<=J.length-1;C++){N.x=J[C].x*I,N.y=J[C].y,N.z=J[C].x*A,W.push(N.x,N.y,N.z),q.x=F/Q,q.y=C/(J.length-1),Y.push(q.x,q.y);let w=X[3*C+0]*I,D=X[3*C+1],R=X[3*C+0]*A;H.push(w,D,R)}}for(let F=0;F<Q;F++)for(let L=0;L<J.length-1;L++){let I=L+F*J.length,A=I,C=I+J.length,w=I+J.length+1,D=I+1;K.push(A,C,D),K.push(w,D,C)}this.setIndex(K),this.setAttribute("position",new e0(W,3)),this.setAttribute("uv",new e0(Y,2)),this.setAttribute("normal",new e0(H,3))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new TJ(J.points,J.segments,J.phiStart,J.phiLength)}}class K9 extends kJ{constructor(J=1,Q=1,$=1,Z=1){super();this.type="PlaneGeometry",this.parameters={width:J,height:Q,widthSegments:$,heightSegments:Z};let K=J/2,W=Q/2,Y=Math.floor($),X=Math.floor(Z),H=Y+1,U=X+1,N=J/Y,q=Q/X,E=[],G=[],O=[],_=[];for(let M=0;M<U;M++){let F=M*q-W;for(let L=0;L<H;L++){let I=L*N-K;G.push(I,-F,0),O.push(0,0,1),_.push(L/Y),_.push(1-M/X)}}for(let M=0;M<X;M++)for(let F=0;F<Y;F++){let L=F+H*M,I=F+H*(M+1),A=F+1+H*(M+1),C=F+1+H*M;E.push(L,I,C),E.push(I,A,C)}this.setIndex(E),this.setAttribute("position",new e0(G,3)),this.setAttribute("normal",new e0(O,3)),this.setAttribute("uv",new e0(_,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new K9(J.width,J.height,J.widthSegments,J.heightSegments)}}class Y7 extends kJ{constructor(J=new S9([new X0(0,0.5),new X0(-0.5,-0.5),new X0(0.5,-0.5)]),Q=12){super();this.type="ShapeGeometry",this.parameters={shapes:J,curveSegments:Q};let $=[],Z=[],K=[],W=[],Y=0,X=0;if(Array.isArray(J)===!1)H(J);else for(let U=0;U<J.length;U++)H(J[U]),this.addGroup(Y,X,U),Y+=X,X=0;this.setIndex($),this.setAttribute("position",new e0(Z,3)),this.setAttribute("normal",new e0(K,3)),this.setAttribute("uv",new e0(W,2));function H(U){let N=Z.length/3,q=U.extractPoints(Q),E=q.shape,G=q.holes;if(k9.isClockWise(E)===!1)E=E.reverse();for(let _=0,M=G.length;_<M;_++){let F=G[_];if(k9.isClockWise(F)===!0)G[_]=F.reverse()}let O=k9.triangulateShape(E,G);for(let _=0,M=G.length;_<M;_++){let F=G[_];E=E.concat(F)}for(let _=0,M=E.length;_<M;_++){let F=E[_];Z.push(F.x,F.y,0),K.push(0,0,1),W.push(F.x,F.y)}for(let _=0,M=O.length;_<M;_++){let F=O[_],L=F[0]+N,I=F[1]+N,A=F[2]+N;$.push(L,I,A),X+=3}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes;return iX(Q,J)}static fromJSON(J,Q){let $=[];for(let Z=0,K=J.shapes.length;Z<K;Z++){let W=Q[J.shapes[Z]];$.push(W)}return new Y7($,J.curveSegments)}}function iX(J,Q){if(Q.shapes=[],Array.isArray(J))for(let $=0,Z=J.length;$<Z;$++){let K=J[$];Q.shapes.push(K.uuid)}else Q.shapes.push(J.uuid);return Q}class $J extends kJ{constructor(J=1,Q=32,$=16,Z=0,K=Math.PI*2,W=0,Y=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:J,widthSegments:Q,heightSegments:$,phiStart:Z,phiLength:K,thetaStart:W,thetaLength:Y},Q=Math.max(3,Math.floor(Q)),$=Math.max(2,Math.floor($));let X=Math.min(W+Y,Math.PI),H=0,U=[],N=new x,q=new x,E=[],G=[],O=[],_=[];for(let M=0;M<=$;M++){let F=[],L=M/$,I=W+L*Y,A=J*Math.cos(I),C=Math.sqrt(J*J-A*A),w=0;if(M===0&&W===0)w=0.5/Q;else if(M===$&&X===Math.PI)w=-0.5/Q;for(let D=0;D<=Q;D++){let R=D/Q,V=Z+R*K;N.x=-C*Math.cos(V),N.y=A,N.z=C*Math.sin(V),G.push(N.x,N.y,N.z),q.copy(N).normalize(),O.push(q.x,q.y,q.z),_.push(R+w,1-L),F.push(H++)}U.push(F)}for(let M=0;M<$;M++)for(let F=0;F<Q;F++){let L=U[M][F+1],I=U[M][F],A=U[M+1][F],C=U[M+1][F+1];if(M!==0||W>0)E.push(L,I,C);if(M!==$-1||X<Math.PI)E.push(I,A,C)}this.setIndex(E),this.setAttribute("position",new e0(G,3)),this.setAttribute("normal",new e0(O,3)),this.setAttribute("uv",new e0(_,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new $J(J.radius,J.widthSegments,J.heightSegments,J.phiStart,J.phiLength,J.thetaStart,J.thetaLength)}}class FJ extends kJ{constructor(J=1,Q=0.4,$=12,Z=48,K=Math.PI*2,W=0,Y=Math.PI*2){super();this.type="TorusGeometry",this.parameters={radius:J,tube:Q,radialSegments:$,tubularSegments:Z,arc:K,thetaStart:W,thetaLength:Y},$=Math.floor($),Z=Math.floor(Z);let X=[],H=[],U=[],N=[],q=new x,E=new x,G=new x;for(let O=0;O<=$;O++){let _=W+O/$*Y;for(let M=0;M<=Z;M++){let F=M/Z*K;E.x=(J+Q*Math.cos(_))*Math.cos(F),E.y=(J+Q*Math.cos(_))*Math.sin(F),E.z=Q*Math.sin(_),H.push(E.x,E.y,E.z),q.x=J*Math.cos(F),q.y=J*Math.sin(F),G.subVectors(E,q).normalize(),U.push(G.x,G.y,G.z),N.push(M/Z),N.push(O/$)}}for(let O=1;O<=$;O++)for(let _=1;_<=Z;_++){let M=(Z+1)*O+_-1,F=(Z+1)*(O-1)+_-1,L=(Z+1)*(O-1)+_,I=(Z+1)*O+_;X.push(M,F,I),X.push(F,L,I)}this.setIndex(X),this.setAttribute("position",new e0(H,3)),this.setAttribute("normal",new e0(U,3)),this.setAttribute("uv",new e0(N,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new FJ(J.radius,J.tube,J.radialSegments,J.tubularSegments,J.arc,J.thetaStart,J.thetaLength)}}class u7 extends kJ{constructor(J=new XQ(new x(-1,-1,0),new x(-1,1,0),new x(1,1,0)),Q=64,$=1,Z=8,K=!1){super();this.type="TubeGeometry",this.parameters={path:J,tubularSegments:Q,radius:$,radialSegments:Z,closed:K};let W=J.computeFrenetFrames(Q,K);this.tangents=W.tangents,this.normals=W.normals,this.binormals=W.binormals;let Y=new x,X=new x,H=new X0,U=new x,N=[],q=[],E=[],G=[];O(),this.setIndex(G),this.setAttribute("position",new e0(N,3)),this.setAttribute("normal",new e0(q,3)),this.setAttribute("uv",new e0(E,2));function O(){for(let L=0;L<Q;L++)_(L);_(K===!1?Q:0),F(),M()}function _(L){U=J.getPointAt(L/Q,U);let I=W.normals[L],A=W.binormals[L];for(let C=0;C<=Z;C++){let w=C/Z*Math.PI*2,D=Math.sin(w),R=-Math.cos(w);X.x=R*I.x+D*A.x,X.y=R*I.y+D*A.y,X.z=R*I.z+D*A.z,X.normalize(),q.push(X.x,X.y,X.z),Y.x=U.x+$*X.x,Y.y=U.y+$*X.y,Y.z=U.z+$*X.z,N.push(Y.x,Y.y,Y.z)}}function M(){for(let L=1;L<=Q;L++)for(let I=1;I<=Z;I++){let A=(Z+1)*(L-1)+(I-1),C=(Z+1)*L+(I-1),w=(Z+1)*L+I,D=(Z+1)*(L-1)+I;G.push(A,C,D),G.push(C,w,D)}}function F(){for(let L=0;L<=Q;L++)for(let I=0;I<=Z;I++)H.x=L/Q,H.y=I/Z,E.push(H.x,H.y)}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON();return J.path=this.parameters.path.toJSON(),J}static fromJSON(J){return new u7(new S6[J.path.type]().fromJSON(J.path),J.tubularSegments,J.radius,J.radialSegments,J.closed)}}function k8(J){let Q={};for(let $ in J){Q[$]={};for(let Z in J[$]){let K=J[$][Z];if(PK(K))if(K.isRenderTargetTexture)o0("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),Q[$][Z]=null;else Q[$][Z]=K.clone();else if(Array.isArray(K))if(PK(K[0])){let W=[];for(let Y=0,X=K.length;Y<X;Y++)W[Y]=K[Y].clone();Q[$][Z]=W}else Q[$][Z]=K.slice();else Q[$][Z]=K}}return Q}function tJ(J){let Q={};for(let $=0;$<J.length;$++){let Z=k8(J[$]);for(let K in Z)Q[K]=Z[K]}return Q}function PK(J){return J&&(J.isColor||J.isMatrix3||J.isMatrix4||J.isVector2||J.isVector3||J.isVector4||J.isTexture||J.isQuaternion)}function oX(J){let Q=[];for(let $=0;$<J.length;$++)Q.push(J[$].clone());return Q}function FZ(J){let Q=J.getRenderTarget();if(Q===null)return J.outputColorSpace;if(Q.isXRRenderTarget===!0)return Q.texture.colorSpace;return UJ.workingColorSpace}var pW={clone:k8,merge:tJ},aX=`void main() {
\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,rX=`void main() {
\tgl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class i9 extends s9{constructor(J){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=aX,this.fragmentShader=rX,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,J!==void 0)this.setValues(J)}copy(J){return super.copy(J),this.fragmentShader=J.fragmentShader,this.vertexShader=J.vertexShader,this.uniforms=k8(J.uniforms),this.uniformsGroups=oX(J.uniformsGroups),this.defines=Object.assign({},J.defines),this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.fog=J.fog,this.lights=J.lights,this.clipping=J.clipping,this.extensions=Object.assign({},J.extensions),this.glslVersion=J.glslVersion,this.defaultAttributeValues=Object.assign({},J.defaultAttributeValues),this.index0AttributeName=J.index0AttributeName,this.uniformsNeedUpdate=J.uniformsNeedUpdate,this}toJSON(J){let Q=super.toJSON(J);Q.glslVersion=this.glslVersion,Q.uniforms={};for(let Z in this.uniforms){let W=this.uniforms[Z].value;if(W&&W.isTexture)Q.uniforms[Z]={type:"t",value:W.toJSON(J).uuid};else if(W&&W.isColor)Q.uniforms[Z]={type:"c",value:W.getHex()};else if(W&&W.isVector2)Q.uniforms[Z]={type:"v2",value:W.toArray()};else if(W&&W.isVector3)Q.uniforms[Z]={type:"v3",value:W.toArray()};else if(W&&W.isVector4)Q.uniforms[Z]={type:"v4",value:W.toArray()};else if(W&&W.isMatrix3)Q.uniforms[Z]={type:"m3",value:W.toArray()};else if(W&&W.isMatrix4)Q.uniforms[Z]={type:"m4",value:W.toArray()};else Q.uniforms[Z]={value:W}}if(Object.keys(this.defines).length>0)Q.defines=this.defines;Q.vertexShader=this.vertexShader,Q.fragmentShader=this.fragmentShader,Q.lights=this.lights,Q.clipping=this.clipping;let $={};for(let Z in this.extensions)if(this.extensions[Z]===!0)$[Z]=!0;if(Object.keys($).length>0)Q.extensions=$;return Q}fromJSON(J,Q){if(super.fromJSON(J,Q),J.uniforms!==void 0)for(let $ in J.uniforms){let Z=J.uniforms[$];switch(this.uniforms[$]={},Z.type){case"t":this.uniforms[$].value=Q[Z.value]||null;break;case"c":this.uniforms[$].value=new l0().setHex(Z.value);break;case"v2":this.uniforms[$].value=new X0().fromArray(Z.value);break;case"v3":this.uniforms[$].value=new x().fromArray(Z.value);break;case"v4":this.uniforms[$].value=new CJ().fromArray(Z.value);break;case"m3":this.uniforms[$].value=new JJ().fromArray(Z.value);break;case"m4":this.uniforms[$].value=new GJ().fromArray(Z.value);break;default:this.uniforms[$].value=Z.value}}if(J.defines!==void 0)this.defines=J.defines;if(J.vertexShader!==void 0)this.vertexShader=J.vertexShader;if(J.fragmentShader!==void 0)this.fragmentShader=J.fragmentShader;if(J.glslVersion!==void 0)this.glslVersion=J.glslVersion;if(J.extensions!==void 0)for(let $ in J.extensions)this.extensions[$]=J.extensions[$];if(J.lights!==void 0)this.lights=J.lights;if(J.clipping!==void 0)this.clipping=J.clipping;return this}}class DZ extends i9{constructor(J){super(J);this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class D9 extends s9{constructor(J){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new l0(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new l0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new X0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $9,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.defines={STANDARD:""},this.color.copy(J.color),this.roughness=J.roughness,this.metalness=J.metalness,this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.roughnessMap=J.roughnessMap,this.metalnessMap=J.metalnessMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.envMapIntensity=J.envMapIntensity,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class _9 extends D9{constructor(J){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new X0(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return WJ(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(Q){this.ior=(1+0.4*Q)/(1-0.4*Q)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new l0(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new l0(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new l0(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(J)}get anisotropy(){return this._anisotropy}set anisotropy(J){if(this._anisotropy>0!==J>0)this.version++;this._anisotropy=J}get clearcoat(){return this._clearcoat}set clearcoat(J){if(this._clearcoat>0!==J>0)this.version++;this._clearcoat=J}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(J){if(this._diffuseRoughness>0!==J>0)this.version++;this._diffuseRoughness=J}get iridescence(){return this._iridescence}set iridescence(J){if(this._iridescence>0!==J>0)this.version++;this._iridescence=J}get dispersion(){return this._dispersion}set dispersion(J){if(this._dispersion>0!==J>0)this.version++;this._dispersion=J}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(J){if(this._retroreflectivity>0!==J>0)this.version++;this._retroreflectivity=J}get sheen(){return this._sheen}set sheen(J){if(this._sheen>0!==J>0)this.version++;this._sheen=J}get transmission(){return this._transmission}set transmission(J){if(this._transmission>0!==J>0)this.version++;this._transmission=J}get iridescenceThicknessRange(){return M8('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(J){M8('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=J[0],this.iridescenceThicknessMaximum=J[1]}copy(J){return super.copy(J),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=J.anisotropy,this.anisotropyRotation=J.anisotropyRotation,this.anisotropyMap=J.anisotropyMap,this.clearcoat=J.clearcoat,this.clearcoatMap=J.clearcoatMap,this.clearcoatRoughness=J.clearcoatRoughness,this.clearcoatRoughnessMap=J.clearcoatRoughnessMap,this.clearcoatNormalMap=J.clearcoatNormalMap,this.clearcoatNormalScale.copy(J.clearcoatNormalScale),this.diffuseRoughness=J.diffuseRoughness,this.diffuseRoughnessMap=J.diffuseRoughnessMap,this.dispersion=J.dispersion,this.ior=J.ior,this.iridescence=J.iridescence,this.iridescenceMap=J.iridescenceMap,this.iridescenceIOR=J.iridescenceIOR,this.iridescenceThicknessMinimum=J.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=J.iridescenceThicknessMaximum,this.iridescenceThicknessMap=J.iridescenceThicknessMap,this.retroreflectivity=J.retroreflectivity,this.sheen=J.sheen,this.sheenColor.copy(J.sheenColor),this.sheenColorMap=J.sheenColorMap,this.sheenRoughness=J.sheenRoughness,this.sheenRoughnessMap=J.sheenRoughnessMap,this.transmission=J.transmission,this.transmissionMap=J.transmissionMap,this.thickness=J.thickness,this.thicknessMap=J.thicknessMap,this.attenuationDistance=J.attenuationDistance,this.attenuationColor.copy(J.attenuationColor),this.specularIntensity=J.specularIntensity,this.specularIntensityMap=J.specularIntensityMap,this.specularColor.copy(J.specularColor),this.specularColorMap=J.specularColorMap,this}}class UQ extends s9{constructor(J){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new l0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new l0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new X0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $9,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.envMapIntensity=J.envMapIntensity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class OZ extends s9{constructor(J){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(J)}copy(J){return super.copy(J),this.depthPacking=J.depthPacking,this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this}}class RZ extends s9{constructor(J){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(J)}copy(J){return super.copy(J),this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this}}function s8(J,Q){if(!J||J.constructor===Q)return J;if(typeof Q.BYTES_PER_ELEMENT==="number")return new Q(J);return Array.prototype.slice.call(J)}function z6(J){return J!==void 0&&J.inTangents!==void 0&&J.outTangents!==void 0}class T8{constructor(J,Q,$,Z){this.parameterPositions=J,this._cachedIndex=0,this.resultBuffer=Z!==void 0?Z:new Q.constructor($),this.sampleValues=Q,this.valueSize=$,this.settings=null,this.DefaultSettings_={}}evaluate(J){let Q=this.parameterPositions,$=this._cachedIndex,Z=Q[$],K=Q[$-1];$:{J:{let W;Q:{Z:if(!(J<Z)){for(let Y=$+2;;){if(Z===void 0){if(J<K)break Z;return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}if($===Y)break;if(K=Z,Z=Q[++$],J<Z)break J}W=Q.length;break Q}if(!(J>=K)){let Y=Q[1];if(J<Y)$=2,K=Y;for(let X=$-2;;){if(K===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if($===X)break;if(Z=K,K=Q[--$-1],J>=K)break J}W=$,$=0;break Q}break $}while($<W){let Y=$+W>>>1;if(J<Q[Y])W=Y;else $=Y+1}if(Z=Q[$],K=Q[$-1],K===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(Z===void 0)return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}this._cachedIndex=$,this.intervalChanged_($,K,Z)}return this.interpolate_($,K,J,Z)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(J){let Q=this.resultBuffer,$=this.sampleValues,Z=this.valueSize,K=J*Z;for(let W=0;W!==Z;++W)Q[W]=$[K+W];return Q}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}}class GZ extends T8{constructor(J,Q,$,Z){super(J,Q,$,Z);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(J,Q,$){let Z=this.parameterPositions,K=J-2,W=J+1,Y=Z[K],X=Z[W];if(Y===void 0)switch(this.getSettings_().endingStart){case 2401:K=J,Y=2*Q-$;break;case 2402:K=Z.length-2,Y=Q+Z[K]-Z[K+1];break;default:K=J,Y=$}if(X===void 0)switch(this.getSettings_().endingEnd){case 2401:W=J,X=2*$-Q;break;case 2402:W=1,X=$+Z[1]-Z[0];break;default:W=J-1,X=Q}let H=($-Q)*0.5,U=this.valueSize;this._weightPrev=H/(Q-Y),this._weightNext=H/(X-$),this._offsetPrev=K*U,this._offsetNext=W*U}interpolate_(J,Q,$,Z){let K=this.resultBuffer,W=this.sampleValues,Y=this.valueSize,X=J*Y,H=X-Y,U=this._offsetPrev,N=this._offsetNext,q=this._weightPrev,E=this._weightNext,G=($-Q)/(Z-Q),O=G*G,_=O*G,M=-q*_+2*q*O-q*G,F=(1+q)*_+(-1.5-2*q)*O+(-0.5+q)*G+1,L=(-1-E)*_+(1.5+E)*O+0.5*G,I=E*_-E*O;for(let A=0;A!==Y;++A)K[A]=M*W[U+A]+F*W[H+A]+L*W[X+A]+I*W[N+A];return K}}class MZ extends T8{constructor(J,Q,$,Z){super(J,Q,$,Z)}interpolate_(J,Q,$,Z){let K=this.resultBuffer,W=this.sampleValues,Y=this.valueSize,X=J*Y,H=X-Y,U=($-Q)/(Z-Q),N=1-U;for(let q=0;q!==Y;++q)K[q]=W[H+q]*N+W[X+q]*U;return K}}class LZ extends T8{constructor(J,Q,$,Z){super(J,Q,$,Z)}interpolate_(J){return this.copySampleValue_(J-1)}}class VZ extends T8{interpolate_(J,Q,$,Z){let K=this.resultBuffer,W=this.sampleValues,Y=this.valueSize,X=J*Y,H=X-Y,U=this.inTangents,N=this.outTangents;if(!U||!N){let G=($-Q)/(Z-Q),O=1-G;for(let _=0;_!==Y;++_)K[_]=W[H+_]*O+W[X+_]*G;return K}let q=Y*2,E=J-1;for(let G=0;G!==Y;++G){let O=W[H+G],_=W[X+G],M=E*q+G*2,F=N[M],L=N[M+1],I=J*q+G*2,A=U[I],C=U[I+1],w=eX($,Q,F,A,Z);K[G]=mW(w,O,L,C,_)}return K}}function mW(J,Q,$,Z,K){let W=1-J;return W*W*W*Q+3*W*W*J*$+3*W*J*J*Z+J*J*J*K}function tX(J,Q,$,Z,K){let W=1-J;return 3*W*W*($-Q)+6*W*J*(Z-$)+3*J*J*(K-Z)}function eX(J,Q,$,Z,K){let W=(J-Q)/(K-Q);for(let Y=0;Y<8;Y++){let X=mW(W,Q,$,Z,K)-J;if(Math.abs(X)<0.0000000001)break;let H=tX(W,Q,$,Z,K);if(Math.abs(H)<0.0000000001)break;W=Math.max(0,Math.min(1,W-X/H))}return W}class O9{constructor(J,Q,$,Z){if(J===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(Q===void 0||Q.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+J);this.name=J,this.times=s8(Q,this.TimeBufferType),this.values=s8($,this.ValueBufferType),this.setInterpolation(Z||this.DefaultInterpolation)}static toJSON(J){let Q=J.constructor,$;if(Q.toJSON!==this.toJSON)$=Q.toJSON(J);else{$={name:J.name,times:s8(J.times,Array),values:s8(J.values,Array)};let Z=J.getInterpolation();if(Z!==J.DefaultInterpolation)$.interpolation=Z;if(z6(J.settings))$.settings={inTangents:s8(J.settings.inTangents,Array),outTangents:s8(J.settings.outTangents,Array)}}return $.type=J.ValueTypeName,$}InterpolantFactoryMethodDiscrete(J){return new LZ(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodLinear(J){return new MZ(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodSmooth(J){return new GZ(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodBezier(J){let Q=new VZ(this.times,this.values,this.getValueSize(),J);if(this.settings)Q.inTangents=this.settings.inTangents,Q.outTangents=this.settings.outTangents;return Q}setInterpolation(J){let Q;switch(J){case 2300:Q=this.InterpolantFactoryMethodDiscrete;break;case 2301:Q=this.InterpolantFactoryMethodLinear;break;case 2302:Q=this.InterpolantFactoryMethodSmooth;break;case 2303:Q=this.InterpolantFactoryMethodBezier;break}if(Q===void 0){let $="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(J!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error($);return o0("KeyframeTrack:",$),this}return this.createInterpolant=Q,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302;case this.InterpolantFactoryMethodBezier:return 2303}}getValueSize(){return this.values.length/this.times.length}shift(J){if(J!==0){let Q=this.times;for(let $=0,Z=Q.length;$!==Z;++$)Q[$]+=J;if(z6(this.settings))zK(this.settings.inTangents,J),zK(this.settings.outTangents,J)}return this}scale(J){if(J!==1){let Q=this.times;for(let $=0,Z=Q.length;$!==Z;++$)Q[$]*=J;if(z6(this.settings))CK(this.settings.inTangents,J),CK(this.settings.outTangents,J)}return this}trim(J,Q){let $=this.times,Z=$.length,K=0,W=Z-1;while(K!==Z&&$[K]<J)++K;while(W!==-1&&$[W]>Q)--W;if(++W,K!==0||W!==Z){if(K>=W)W=Math.max(W,1),K=W-1;let Y=this.getValueSize();this.times=$.slice(K,W),this.values=this.values.slice(K*Y,W*Y)}return this}validate(){let J=!0,Q=this.getValueSize();if(Q-Math.floor(Q)!==0)a0("KeyframeTrack: Invalid value size in track.",this),J=!1;let $=this.times,Z=this.values,K=$.length;if(K===0)a0("KeyframeTrack: Track is empty.",this),J=!1;let W=null;for(let Y=0;Y!==K;Y++){let X=$[Y];if(typeof X==="number"&&isNaN(X)){a0("KeyframeTrack: Time is not a valid number.",this,Y,X),J=!1;break}if(W!==null&&W>X){a0("KeyframeTrack: Out of order keys.",this,Y,X,W),J=!1;break}W=X}if(Z!==void 0){if(QX(Z))for(let Y=0,X=Z.length;Y!==X;++Y){let H=Z[Y];if(isNaN(H)){a0("KeyframeTrack: Value is not a valid number.",this,Y,H),J=!1;break}}}return J}optimize(){let J=this.times.slice(),Q=this.values.slice(),$=this.getValueSize(),Z=this.getInterpolation()===2302,K=J.length-1,W=1;for(let Y=1;Y<K;++Y){let X=!1,H=J[Y],U=J[Y+1];if(H!==U&&(Y!==1||H!==J[0]))if(!Z){let N=Y*$,q=N-$,E=N+$;for(let G=0;G!==$;++G){let O=Q[N+G];if(O!==Q[q+G]||O!==Q[E+G]){X=!0;break}}}else X=!0;if(X){if(Y!==W){J[W]=J[Y];let N=Y*$,q=W*$;for(let E=0;E!==$;++E)Q[q+E]=Q[N+E]}++W}}if(K>0){J[W]=J[K];for(let Y=K*$,X=W*$,H=0;H!==$;++H)Q[X+H]=Q[Y+H];++W}if(W!==J.length)this.times=J.slice(0,W),this.values=Q.slice(0,W*$);else this.times=J,this.values=Q;return this}clone(){let J=this.times.slice(),Q=this.values.slice(),Z=new this.constructor(this.name,J,Q);if(Z.createInterpolant=this.createInterpolant,z6(this.settings))Z.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()};return Z}}function zK(J,Q){for(let $=0,Z=J.length;$!==Z;$+=2)J[$]+=Q}function CK(J,Q){for(let $=0,Z=J.length;$!==Z;$+=2)J[$]*=Q}O9.prototype.ValueTypeName="";O9.prototype.TimeBufferType=Float32Array;O9.prototype.ValueBufferType=Float32Array;O9.prototype.DefaultInterpolation=2301;class w8 extends O9{constructor(J,Q,$){super(J,Q,$)}}w8.prototype.ValueTypeName="bool";w8.prototype.ValueBufferType=Array;w8.prototype.DefaultInterpolation=2300;w8.prototype.InterpolantFactoryMethodLinear=void 0;w8.prototype.InterpolantFactoryMethodSmooth=void 0;class BZ extends O9{constructor(J,Q,$,Z){super(J,Q,$,Z)}}BZ.prototype.ValueTypeName="color";class IZ extends O9{constructor(J,Q,$,Z){super(J,Q,$,Z)}}IZ.prototype.ValueTypeName="number";class _Z extends T8{constructor(J,Q,$,Z){super(J,Q,$,Z)}interpolate_(J,Q,$,Z){let K=this.resultBuffer,W=this.sampleValues,Y=this.valueSize,X=($-Q)/(Z-Q),H=J*Y;for(let U=H+Y;H!==U;H+=4)I9.slerpFlat(K,0,W,H-Y,W,H,X);return K}}class NQ extends O9{constructor(J,Q,$,Z){super(J,Q,$,Z)}InterpolantFactoryMethodLinear(J){return new _Z(this.times,this.values,this.getValueSize(),J)}}NQ.prototype.ValueTypeName="quaternion";NQ.prototype.InterpolantFactoryMethodSmooth=void 0;class S8 extends O9{constructor(J,Q,$){super(J,Q,$)}}S8.prototype.ValueTypeName="string";S8.prototype.ValueBufferType=Array;S8.prototype.DefaultInterpolation=2300;S8.prototype.InterpolantFactoryMethodLinear=void 0;S8.prototype.InterpolantFactoryMethodSmooth=void 0;class AZ extends O9{constructor(J,Q,$,Z){super(J,Q,$,Z)}}AZ.prototype.ValueTypeName="vector";class PZ{constructor(J,Q,$){let Z=this,K=!1,W=0,Y=0,X=void 0,H=[];this.onStart=void 0,this.onLoad=J,this.onProgress=Q,this.onError=$,this._abortController=null,this.itemStart=function(U){if(Y++,K===!1){if(Z.onStart!==void 0)Z.onStart(U,W,Y)}K=!0},this.itemEnd=function(U){if(W++,Z.onProgress!==void 0)Z.onProgress(U,W,Y);if(W===Y){if(K=!1,Z.onLoad!==void 0)Z.onLoad()}},this.itemError=function(U){if(Z.onError!==void 0)Z.onError(U)},this.resolveURL=function(U){if(U=U.normalize("NFC"),X)return X(U);return U},this.setURLModifier=function(U){return X=U,this},this.addHandler=function(U,N){return H.push(U,N),this},this.removeHandler=function(U){let N=H.indexOf(U);if(N!==-1)H.splice(N,2);return this},this.getHandler=function(U){for(let N=0,q=H.length;N<q;N+=2){let E=H[N],G=H[N+1];if(E.global)E.lastIndex=0;if(E.test(U))return G}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){if(!this._abortController)this._abortController=new AbortController;return this._abortController}}var uW=new PZ;class zZ{constructor(J){if(this.manager=J!==void 0?J:uW,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(J,Q){let $=this;return new Promise(function(Z,K){$.load(J,Z,Q,K)})}parse(){}setCrossOrigin(J){return this.crossOrigin=J,this}setWithCredentials(J){return this.withCredentials=J,this}setPath(J){return this.path=J,this}setResourcePath(J){return this.resourcePath=J,this}setRequestHeader(J){return this.requestHeader=J,this}setPriority(J){return this.priority=J,this}setCache(J){return this.cache=J,this}abort(){return this}}zZ.DEFAULT_MATERIAL_NAME="__DEFAULT";class l7 extends jJ{static registerNode(J){this.prototype._lightNode=J}constructor(J,Q=1){super();this.isLight=!0,this.type="Light",this.color=new l0(J),this.intensity=Q}copy(J,Q){return super.copy(J,Q),this.color.copy(J.color),this.intensity=J.intensity,this}toJSON(J){let Q=super.toJSON(J);return Q.object.color=this.color.getHex(),Q.object.intensity=this.intensity,Q}}class EQ extends l7{constructor(J,Q,$){super(J,$);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(jJ.DEFAULT_UP),this.updateMatrix(),this.groundColor=new l0(Q)}copy(J,Q){return super.copy(J,Q),this.groundColor.copy(J.groundColor),this}toJSON(J){let Q=super.toJSON(J);return Q.object.groundColor=this.groundColor.getHex(),Q}}var eQ=new GJ,kK=new x,TK=new x;class qQ{constructor(J){this.camera=J,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new X0(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new GJ,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new L8,this._frameExtents=new X0(1,1),this._viewportCount=1,this._viewports=[new CJ(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(J){let Q=this.camera;kK.setFromMatrixPosition(J.matrixWorld),Q.position.copy(kK),TK.setFromMatrixPosition(J.target.matrixWorld),Q.lookAt(TK),Q.updateMatrixWorld(),this._updateMatrix(Q,this.matrix,this._frustum)}_updateMatrix(J,Q,$,Z){eQ.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),$.setFromProjectionMatrix(eQ,J.coordinateSystem,J.reversedDepth);let K=this._frameExtents,W=Z?Z.z/K.x:1,Y=Z?Z.w/K.y:1,X=Z?Z.x/K.x:0,H=Z?Z.y/K.y:0;if(J.coordinateSystem===2001||J.reversedDepth)Q.set(0.5*W,0,0,0.5*W+X,0,0.5*Y,0,0.5*Y+H,0,0,1,0,0,0,0,1);else Q.set(0.5*W,0,0,0.5*W+X,0,0.5*Y,0,0.5*Y+H,0,0,0.5,0.5,0,0,0,1);Q.multiply(eQ)}getViewport(J){return this._viewports[J]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(J){return this.camera=J.camera.clone(),this.intensity=J.intensity,this.bias=J.bias,this.radius=J.radius,this.autoUpdate=J.autoUpdate,this.needsUpdate=J.needsUpdate,this.normalBias=J.normalBias,this.blurSamples=J.blurSamples,this.mapSize.copy(J.mapSize),this.mapType=J.mapType,this.biasNode=J.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let J={};return J.intensity=this.intensity,J.bias=this.bias,J.normalBias=this.normalBias,J.radius=this.radius,J.blurSamples=this.blurSamples,J.mapSize=this.mapSize.toArray(),J.mapType=this.mapType,J.camera=this.camera.toJSON(!1).object,delete J.camera.matrix,J}}var C6=new x,k6=new I9,z9=new x;class FQ extends jJ{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new GJ,this.projectionMatrix=new GJ,this.projectionMatrixInverse=new GJ,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(J,Q){return super.copy(J,Q),this.matrixWorldInverse.copy(J.matrixWorldInverse),this.projectionMatrix.copy(J.projectionMatrix),this.projectionMatrixInverse.copy(J.projectionMatrixInverse),this.coordinateSystem=J.coordinateSystem,this}getWorldDirection(J){return super.getWorldDirection(J).negate()}updateMatrixWorld(J){if(super.updateMatrixWorld(J),this.matrixWorld.decompose(C6,k6,z9),z9.x===1&&z9.y===1&&z9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(C6,k6,z9.set(1,1,1)).invert()}updateWorldMatrix(J,Q,$=!1){if(super.updateWorldMatrix(J,Q,$),this.matrixWorld.decompose(C6,k6,z9),z9.x===1&&z9.y===1&&z9.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(C6,k6,z9.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}var $8=new x,wK=new X0,SK=new X0;class Q9 extends FQ{constructor(J=50,Q=1,$=0.1,Z=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=J,this.zoom=1,this.near=$,this.far=Z,this.focus=10,this.aspect=Q,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.fov=J.fov,this.zoom=J.zoom,this.near=J.near,this.far=J.far,this.focus=J.focus,this.aspect=J.aspect,this.view=J.view===null?null:Object.assign({},J.view),this.filmGauge=J.filmGauge,this.filmOffset=J.filmOffset,this}setFocalLength(J){let Q=0.5*this.getFilmHeight()/J;this.fov=T6*2*Math.atan(Q),this.updateProjectionMatrix()}getFocalLength(){let J=Math.tan(kQ*0.5*this.fov);return 0.5*this.getFilmHeight()/J}getEffectiveFOV(){return T6*2*Math.atan(Math.tan(kQ*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(J,Q,$){$8.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),Q.set($8.x,$8.y).multiplyScalar(-J/$8.z),$8.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),$.set($8.x,$8.y).multiplyScalar(-J/$8.z)}getViewSize(J,Q){return this.getViewBounds(J,wK,SK),Q.subVectors(SK,wK)}setViewOffset(J,Q,$,Z,K,W){if(this.aspect=J/Q,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=Z,this.view.width=K,this.view.height=W,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=this.near,Q=J*Math.tan(kQ*0.5*this.fov)/this.zoom,$=2*Q,Z=this.aspect*$,K=-0.5*Z,W=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:X,fullHeight:H}=W;K+=W.offsetX*Z/X,Q-=W.offsetY*$/H,Z*=W.width/X,$*=W.height/H}let Y=this.filmOffset;if(Y!==0)K+=J*Y/this.getFilmWidth();this.projectionMatrix.makePerspective(K,K+Z,Q,Q-$,J,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.fov=this.fov,Q.object.zoom=this.zoom,Q.object.near=this.near,Q.object.far=this.far,Q.object.focus=this.focus,Q.object.aspect=this.aspect,this.view!==null)Q.object.view=Object.assign({},this.view);return Q.object.filmGauge=this.filmGauge,Q.object.filmOffset=this.filmOffset,Q}}class lW extends qQ{constructor(){super(new Q9(90,1,0.5,500));this.isPointLightShadow=!0}}class DQ extends l7{constructor(J,Q,$=0,Z=2){super(J,Q);this.isPointLight=!0,this.type="PointLight",this.distance=$,this.decay=Z,this.shadow=new lW}get power(){return this.intensity*4*Math.PI}set power(J){this.intensity=J/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(J,Q){return super.copy(J,Q),this.distance=J.distance,this.decay=J.decay,this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.distance=this.distance,Q.object.decay=this.decay,Q.object.shadow=this.shadow.toJSON(),Q}}class OQ extends FQ{constructor(J=-1,Q=1,$=1,Z=-1,K=0.1,W=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=J,this.right=Q,this.top=$,this.bottom=Z,this.near=K,this.far=W,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.left=J.left,this.right=J.right,this.top=J.top,this.bottom=J.bottom,this.near=J.near,this.far=J.far,this.zoom=J.zoom,this.view=J.view===null?null:Object.assign({},J.view),this}setViewOffset(J,Q,$,Z,K,W){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=Z,this.view.width=K,this.view.height=W,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=(this.right-this.left)/(2*this.zoom),Q=(this.top-this.bottom)/(2*this.zoom),$=(this.right+this.left)/2,Z=(this.top+this.bottom)/2,K=$-J,W=$+J,Y=Z+Q,X=Z-Q;if(this.view!==null&&this.view.enabled){let H=(this.right-this.left)/this.view.fullWidth/this.zoom,U=(this.top-this.bottom)/this.view.fullHeight/this.zoom;K+=H*this.view.offsetX,W=K+H*this.view.width,Y-=U*this.view.offsetY,X=Y-U*this.view.height}this.projectionMatrix.makeOrthographic(K,W,Y,X,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.zoom=this.zoom,Q.object.left=this.left,Q.object.right=this.right,Q.object.top=this.top,Q.object.bottom=this.bottom,Q.object.near=this.near,Q.object.far=this.far,this.view!==null)Q.object.view=Object.assign({},this.view);return Q}}class dW extends qQ{constructor(){super(new OQ(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class d7 extends l7{constructor(J,Q){super(J,Q);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(jJ.DEFAULT_UP),this.updateMatrix(),this.target=new jJ,this.shadow=new dW}dispose(){super.dispose(),this.shadow.dispose()}copy(J){return super.copy(J),this.target=J.target.clone(),this.shadow=J.shadow.clone(),this}toJSON(J){let Q=super.toJSON(J);return Q.object.shadow=this.shadow.toJSON(),Q.object.target=this.target.uuid,Q}}var i8=-90,o8=1;class c7 extends jJ{constructor(J,Q,$){super();this.type="CubeCamera",this.renderTarget=$,this.coordinateSystem=null,this.activeMipmapLevel=0;let Z=new Q9(i8,o8,J,Q);Z.layers=this.layers,this.add(Z);let K=new Q9(i8,o8,J,Q);K.layers=this.layers,this.add(K);let W=new Q9(i8,o8,J,Q);W.layers=this.layers,this.add(W);let Y=new Q9(i8,o8,J,Q);Y.layers=this.layers,this.add(Y);let X=new Q9(i8,o8,J,Q);X.layers=this.layers,this.add(X);let H=new Q9(i8,o8,J,Q);H.layers=this.layers,this.add(H)}updateCoordinateSystem(){let J=this.coordinateSystem,Q=this.children.concat(),[$,Z,K,W,Y,X]=Q;for(let H of Q)this.remove(H);if(J===2000)$.up.set(0,1,0),$.lookAt(1,0,0),Z.up.set(0,1,0),Z.lookAt(-1,0,0),K.up.set(0,0,-1),K.lookAt(0,1,0),W.up.set(0,0,1),W.lookAt(0,-1,0),Y.up.set(0,1,0),Y.lookAt(0,0,1),X.up.set(0,1,0),X.lookAt(0,0,-1);else if(J===2001)$.up.set(0,-1,0),$.lookAt(-1,0,0),Z.up.set(0,-1,0),Z.lookAt(1,0,0),K.up.set(0,0,1),K.lookAt(0,1,0),W.up.set(0,0,-1),W.lookAt(0,-1,0),Y.up.set(0,-1,0),Y.lookAt(0,0,1),X.up.set(0,-1,0),X.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+J);for(let H of Q)this.add(H),H.updateMatrixWorld()}update(J,Q){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:$,activeMipmapLevel:Z}=this;if(this.coordinateSystem!==J.coordinateSystem)this.coordinateSystem=J.coordinateSystem,this.updateCoordinateSystem();let[K,W,Y,X,H,U]=this.children,N=J.getRenderTarget(),q=J.getActiveCubeFace(),E=J.getActiveMipmapLevel(),G=J.xr.enabled;J.xr.enabled=!1;let O=$.texture.mipmapsAutoUpdate;$.texture.mipmapsAutoUpdate=!1;let _=!1;if(J.isWebGLRenderer===!0)_=J.state.buffers.depth.getReversed();else _=J.reversedDepthBuffer;if(J.setRenderTarget($,0,Z),_&&J.autoClear===!1)J.clearDepth();if(J.render(Q,K),J.setRenderTarget($,1,Z),_&&J.autoClear===!1)J.clearDepth();if(J.render(Q,W),J.setRenderTarget($,2,Z),_&&J.autoClear===!1)J.clearDepth();if(J.render(Q,Y),J.setRenderTarget($,3,Z),_&&J.autoClear===!1)J.clearDepth();if(J.render(Q,X),J.setRenderTarget($,4,Z),_&&J.autoClear===!1)J.clearDepth();if(J.render(Q,H),$.texture.mipmapsAutoUpdate=O,J.setRenderTarget($,5,Z),_&&J.autoClear===!1)J.clearDepth();J.render(Q,U),J.setRenderTarget(N,q,E),J.xr.enabled=G,$.texture.needsPMREMUpdate=!0}}class CZ extends Q9{constructor(J=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=J,this.perCameraFrustumCulled=!1}}var kZ="\\[\\]\\.:\\/",JH=new RegExp("["+kZ+"]","g"),TZ="[^"+kZ+"]",QH="[^"+kZ.replace("\\.","")+"]",$H=/((?:WC+[\/:])*)/.source.replace("WC",TZ),ZH=/(WCOD+)?/.source.replace("WCOD",QH),KH=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",TZ),WH=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",TZ),YH=new RegExp("^"+$H+ZH+KH+WH+"$"),XH=["material","materials","bones","map"];class cW{constructor(J,Q,$){let Z=$||MJ.parseTrackName(Q);this._targetGroup=J,this._bindings=J.subscribe_(Q,Z)}getValue(J,Q){this.bind();let $=this._targetGroup.nCachedObjects_,Z=this._bindings[$];if(Z!==void 0)Z.getValue(J,Q)}setValue(J,Q){let $=this._bindings;for(let Z=this._targetGroup.nCachedObjects_,K=$.length;Z!==K;++Z)$[Z].setValue(J,Q)}bind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].bind()}unbind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].unbind()}}class MJ{constructor(J,Q,$){this.path=Q,this.parsedPath=$||MJ.parseTrackName(Q),this.node=MJ.findNode(J,this.parsedPath.nodeName),this.rootNode=J,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(J,Q,$){if(!(J&&J.isAnimationObjectGroup))return new MJ(J,Q,$);else return new MJ.Composite(J,Q,$)}static sanitizeNodeName(J){return J.replace(/\s/g,"_").replace(JH,"")}static parseTrackName(J){let Q=YH.exec(J);if(Q===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+J);let $={nodeName:Q[2],objectName:Q[3],objectIndex:Q[4],propertyName:Q[5],propertyIndex:Q[6]},Z=$.nodeName&&$.nodeName.lastIndexOf(".");if(Z!==void 0&&Z!==-1){let K=$.nodeName.substring(Z+1);if(XH.indexOf(K)!==-1)$.nodeName=$.nodeName.substring(0,Z),$.objectName=K}if($.propertyName===null||$.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+J);return $}static findNode(J,Q){if(Q===void 0||Q===""||Q==="."||Q===-1||Q===J.name||Q===J.uuid)return J;if(J.skeleton){let $=J.skeleton.getBoneByName(Q);if($!==void 0)return $}if(J.children){let $=function(K){for(let W=0;W<K.length;W++){let Y=K[W];if(Y.name===Q||Y.uuid===Q)return Y;let X=$(Y.children);if(X)return X}return null},Z=$(J.children);if(Z)return Z}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(J,Q){J[Q]=this.targetObject[this.propertyName]}_getValue_array(J,Q){let $=this.resolvedProperty;for(let Z=0,K=$.length;Z!==K;++Z)J[Q++]=$[Z]}_getValue_arrayElement(J,Q){J[Q]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(J,Q){this.resolvedProperty.toArray(J,Q)}_setValue_direct(J,Q){this.targetObject[this.propertyName]=J[Q]}_setValue_direct_setNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(J,Q){let $=this.resolvedProperty;for(let Z=0,K=$.length;Z!==K;++Z)$[Z]=J[Q++]}_setValue_array_setNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let Z=0,K=$.length;Z!==K;++Z)$[Z]=J[Q++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let Z=0,K=$.length;Z!==K;++Z)$[Z]=J[Q++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q]}_setValue_arrayElement_setNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(J,Q){this.resolvedProperty.fromArray(J,Q)}_setValue_fromArray_setNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(J,Q){this.bind(),this.getValue(J,Q)}_setValue_unbound(J,Q){this.bind(),this.setValue(J,Q)}bind(){let J=this.node,Q=this.parsedPath,$=Q.objectName,Z=Q.propertyName,K=Q.propertyIndex;if(!J)J=MJ.findNode(this.rootNode,Q.nodeName),this.node=J;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!J){o0("PropertyBinding: No target node found for track: "+this.path+".");return}if($){let H=Q.objectIndex;switch($){case"materials":if(!J.material){a0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.materials){a0("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}J=J.material.materials;break;case"bones":if(!J.skeleton){a0("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}J=J.skeleton.bones;for(let U=0;U<J.length;U++)if(J[U].name===H){H=U;break}break;case"map":if("map"in J){J=J.map;break}if(!J.material){a0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.map){a0("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}J=J.material.map;break;default:if(J[$]===void 0){a0("PropertyBinding: Can not bind to objectName of node undefined.",this);return}J=J[$]}if(H!==void 0){if(J[H]===void 0){a0("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,J);return}J=J[H]}}let W=J[Z];if(W===void 0){let H=Q.nodeName;a0("PropertyBinding: Trying to update property for track: "+H+"."+Z+" but it wasn't found.",J);return}let Y=this.Versioning.None;if(this.targetObject=J,J.isMaterial===!0)Y=this.Versioning.NeedsUpdate;else if(J.isObject3D===!0)Y=this.Versioning.MatrixWorldNeedsUpdate;let X=this.BindingType.Direct;if(K!==void 0){if(Z==="morphTargetInfluences"){if(!J.geometry){a0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!J.geometry.morphAttributes){a0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(J.morphTargetDictionary[K]!==void 0)K=J.morphTargetDictionary[K]}X=this.BindingType.ArrayElement,this.resolvedProperty=W,this.propertyIndex=K}else if(W.fromArray!==void 0&&W.toArray!==void 0)X=this.BindingType.HasFromToArray,this.resolvedProperty=W;else if(Array.isArray(W))X=this.BindingType.EntireArray,this.resolvedProperty=W;else this.propertyName=Z;this.getValue=this.GetterByBindingType[X],this.setValue=this.SetterByBindingTypeAndVersioning[X][Y]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}MJ.Composite=cW;MJ.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};MJ.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};MJ.prototype.GetterByBindingType=[MJ.prototype._getValue_direct,MJ.prototype._getValue_array,MJ.prototype._getValue_arrayElement,MJ.prototype._getValue_toArray];MJ.prototype.SetterByBindingTypeAndVersioning=[[MJ.prototype._setValue_direct,MJ.prototype._setValue_direct_setNeedsUpdate,MJ.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[MJ.prototype._setValue_array,MJ.prototype._setValue_array_setNeedsUpdate,MJ.prototype._setValue_array_setMatrixWorldNeedsUpdate],[MJ.prototype._setValue_arrayElement,MJ.prototype._setValue_arrayElement_setNeedsUpdate,MJ.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[MJ.prototype._setValue_fromArray,MJ.prototype._setValue_fromArray_setNeedsUpdate,MJ.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Kq=new Float32Array(1);class nW{static{this.prototype.isMatrix2=!0}constructor(J,Q,$,Z){if(this.elements=[1,0,0,1],J!==void 0)this.set(J,Q,$,Z)}identity(){return this.set(1,0,0,1),this}fromArray(J,Q=0){for(let $=0;$<4;$++)this.elements[$]=J[$+Q];return this}set(J,Q,$,Z){let K=this.elements;return K[0]=J,K[2]=Q,K[1]=$,K[3]=Z,this}}function wZ(J,Q,$,Z){let K=HH(Z);switch($){case 1021:return J*Q;case 1028:return J*Q/K.components*K.byteLength;case 1029:return J*Q/K.components*K.byteLength;case 1030:return J*Q*2/K.components*K.byteLength;case 1031:return J*Q*2/K.components*K.byteLength;case 1022:return J*Q*3/K.components*K.byteLength;case 1023:return J*Q*4/K.components*K.byteLength;case 1033:return J*Q*4/K.components*K.byteLength;case 33776:case 33777:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 33778:case 33779:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 35841:case 35843:return Math.max(J,16)*Math.max(Q,8)/4;case 35840:case 35842:return Math.max(J,8)*Math.max(Q,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37808:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37809:return Math.floor((J+4)/5)*Math.floor((Q+3)/4)*16;case 37810:return Math.floor((J+4)/5)*Math.floor((Q+4)/5)*16;case 37811:return Math.floor((J+5)/6)*Math.floor((Q+4)/5)*16;case 37812:return Math.floor((J+5)/6)*Math.floor((Q+5)/6)*16;case 37813:return Math.floor((J+7)/8)*Math.floor((Q+4)/5)*16;case 37814:return Math.floor((J+7)/8)*Math.floor((Q+5)/6)*16;case 37815:return Math.floor((J+7)/8)*Math.floor((Q+7)/8)*16;case 37816:return Math.floor((J+9)/10)*Math.floor((Q+4)/5)*16;case 37817:return Math.floor((J+9)/10)*Math.floor((Q+5)/6)*16;case 37818:return Math.floor((J+9)/10)*Math.floor((Q+7)/8)*16;case 37819:return Math.floor((J+9)/10)*Math.floor((Q+9)/10)*16;case 37820:return Math.floor((J+11)/12)*Math.floor((Q+9)/10)*16;case 37821:return Math.floor((J+11)/12)*Math.floor((Q+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(J/4)*Math.ceil(Q/4)*16;case 36283:case 36284:return Math.ceil(J/4)*Math.ceil(Q/4)*8;case 36285:case 36286:return Math.ceil(J/4)*Math.ceil(Q/4)*16}throw new Error(`Unable to determine texture byte length for ${$} format.`)}function HH(J){switch(J){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${J}.`)}if(typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));if(typeof window!=="undefined")if(window.__THREE__)o0("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="187";function DY(){let J=null,Q=!1,$=null,Z=null;function K(W,Y){Z=J.requestAnimationFrame(K),$(W,Y)}return{start:function(){if(Q===!0)return;if($===null)return;if(J===null)return;Z=J.requestAnimationFrame(K),Q=!0},stop:function(){if(J!==null)J.cancelAnimationFrame(Z);Q=!1},setAnimationLoop:function(W){$=W},setContext:function(W){J=W}}}function UH(J){let Q=new WeakMap;function $(X,H){let{array:U,usage:N}=X,q=U.byteLength,E=J.createBuffer();J.bindBuffer(H,E),J.bufferData(H,U,N),X.onUploadCallback();let G;if(U instanceof Float32Array)G=J.FLOAT;else if(typeof Float16Array!=="undefined"&&U instanceof Float16Array)G=J.HALF_FLOAT;else if(U instanceof Uint16Array)if(X.isFloat16BufferAttribute)G=J.HALF_FLOAT;else G=J.UNSIGNED_SHORT;else if(U instanceof Int16Array)G=J.SHORT;else if(U instanceof Uint32Array)G=J.UNSIGNED_INT;else if(U instanceof Int32Array)G=J.INT;else if(U instanceof Int8Array)G=J.BYTE;else if(U instanceof Uint8Array)G=J.UNSIGNED_BYTE;else if(U instanceof Uint8ClampedArray)G=J.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+U);return{buffer:E,type:G,bytesPerElement:U.BYTES_PER_ELEMENT,version:X.version,size:q}}function Z(X,H,U){let{array:N,updateRanges:q}=H;if(J.bindBuffer(U,X),q.length===0)J.bufferSubData(U,0,N);else{q.sort((G,O)=>G.start-O.start);let E=0;for(let G=1;G<q.length;G++){let O=q[E],_=q[G];if(_.start<=O.start+O.count+1)O.count=Math.max(O.count,_.start+_.count-O.start);else++E,q[E]=_}q.length=E+1;for(let G=0,O=q.length;G<O;G++){let _=q[G];J.bufferSubData(U,_.start*N.BYTES_PER_ELEMENT,N,_.start,_.count)}H.clearUpdateRanges()}H.onUploadCallback()}function K(X){if(X.isInterleavedBufferAttribute)X=X.data;return Q.get(X)}function W(X){if(X.isInterleavedBufferAttribute)X=X.data;let H=Q.get(X);if(H)J.deleteBuffer(H.buffer),Q.delete(X)}function Y(X,H){if(X.isInterleavedBufferAttribute)X=X.data;if(X.isGLBufferAttribute){let N=Q.get(X);if(!N||N.version<X.version)Q.set(X,{buffer:X.buffer,type:X.type,bytesPerElement:X.elementSize,version:X.version});return}let U=Q.get(X);if(U===void 0)Q.set(X,$(X,H));else if(U.version<X.version){if(U.size!==X.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");Z(U.buffer,X,H),U.version=X.version}}return{get:K,remove:W,update:Y}}var NH=`#ifdef USE_ALPHAHASH
\tif ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,EH=`#ifdef USE_ALPHAHASH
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
#endif`,qH=`#ifdef USE_ALPHAMAP
\tdiffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,FH=`#ifdef USE_ALPHAMAP
\tuniform sampler2D alphaMap;
#endif`,DH=`#ifdef USE_ALPHATEST
\t#ifdef ALPHA_TO_COVERAGE
\tdiffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
\tif ( diffuseColor.a == 0.0 ) discard;
\t#else
\tif ( diffuseColor.a < alphaTest ) discard;
\t#endif
#endif`,OH=`#ifdef USE_ALPHATEST
\tuniform float alphaTest;
#endif`,RH=`#ifdef USE_AOMAP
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
#endif`,GH=`#ifdef USE_AOMAP
\tuniform sampler2D aoMap;
\tuniform float aoMapIntensity;
#endif`,MH=`#ifdef USE_BATCHING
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
#endif`,LH=`#ifdef USE_BATCHING
\tmat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,VH=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
\tvPosition = vec3( position );
#endif`,BH=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
\tvec3 objectTangent = vec3( tangent.xyz );
#endif`,IH=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,_H=`#ifdef USE_IRIDESCENCE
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
#endif`,AH=`#ifdef USE_BUMPMAP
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
#endif`,PH=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,zH=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
\tuniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,CH=`#if NUM_CLIPPING_PLANES > 0
\tvarying vec3 vClipPosition;
#endif`,kH=`#if NUM_CLIPPING_PLANES > 0
\tvClipPosition = - mvPosition.xyz;
#endif`,TH=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tdiffuseColor *= vColor;
#endif`,wH=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
\tvarying vec4 vColor;
#endif`,SH=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
\tvarying vec4 vColor;
#endif`,jH=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,vH=`#define PI 3.141592653589793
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
} // validated`,fH=`vec3 transformedNormal = objectNormal;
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
#endif`,bH=`#ifdef USE_DISPLACEMENTMAP
\tuniform sampler2D displacementMap;
\tuniform float displacementScale;
\tuniform float displacementBias;
#endif`,yH=`#ifdef USE_DISPLACEMENTMAP
\ttransformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hH=`#ifdef USE_EMISSIVEMAP
\tvec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
\t\temissiveColor = sRGBTransferEOTF( emissiveColor );
\t#endif
\ttotalEmissiveRadiance *= emissiveColor.rgb;
#endif`,xH=`#ifdef USE_EMISSIVEMAP
\tuniform sampler2D emissiveMap;
#endif`,gH="gl_FragColor = linearToOutputTexel( gl_FragColor );",pH=`vec4 LinearTransferOETF( in vec4 value ) {
\treturn value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
\treturn vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,mH=`#ifdef USE_ENVMAP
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
#endif`,uH=`#ifdef USE_ENVMAP
\tuniform float envMapIntensity;
\tuniform mat3 envMapRotation;
\tuniform samplerCube envMap;
\t#ifdef ENVMAP_TYPE_PMREM
\t\tfloat roughnessToMip( const in float roughness ) {
\t\t\tfloat r = clamp( roughness, 0.0, 1.0 );
\t\t\treturn ENVMAP_MAX_LOD * r * ( 2.0 - r );
\t\t}
\t#endif
#endif`,lH=`#ifdef USE_ENVMAP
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
#endif`,dH=`#ifdef USE_ENVMAP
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
#endif`,cH=`#ifdef USE_ENVMAP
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
#endif`,nH=`#ifdef USE_FOG
\tvFogDepth = - mvPosition.z;
#endif`,sH=`#ifdef USE_FOG
\tvarying float vFogDepth;
#endif`,iH=`#ifdef USE_FOG
\t#ifdef FOG_EXP2
\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
\t#else
\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
\t#endif
\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,oH=`#ifdef USE_FOG
\tuniform vec3 fogColor;
\tvarying float vFogDepth;
\t#ifdef FOG_EXP2
\t\tuniform float fogDensity;
\t#else
\t\tuniform float fogNear;
\t\tuniform float fogFar;
\t#endif
#endif`,aH=`#ifdef USE_GRADIENTMAP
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
}`,rH=`#ifdef USE_LIGHTMAP
\tuniform sampler2D lightMap;
\tuniform float lightMapIntensity;
#endif`,tH=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,eH=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Lambert`,JU=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,QU=`#ifdef USE_ENVMAP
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
#endif`,$U=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ZU=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Toon`,KU=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,WU=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_BlinnPhong`,YU=`PhysicalMaterial material;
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
#endif`,XU=`uniform sampler2D dfgLUT;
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
}`,HU=`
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
#endif`,UU=`#if defined( RE_IndirectDiffuse )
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
#endif`,NU=`#if defined( RE_IndirectDiffuse )
\t#if defined( LAMBERT ) || defined( PHONG )
\t\tirradiance += iblIrradiance;
\t#endif
\tRE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,EU=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,qU=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tgl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,FU=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
\tuniform float logDepthBufFC;
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,DU=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvarying float vFragDepth;
\tvarying float vIsPerspective;
#endif`,OU=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
\tvFragDepth = 1.0 + gl_Position.w;
\tvIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,RU=`#ifdef USE_MAP
\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );
\t#ifdef DECODE_VIDEO_TEXTURE
\t\tsampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
\t#endif
\tdiffuseColor *= sampledDiffuseColor;
#endif`,GU=`#ifdef USE_MAP
\tuniform sampler2D map;
#endif`,MU=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,LU=`#if defined( USE_POINTS_UV )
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
#endif`,VU=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
\tvec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
\tmetalnessFactor *= texelMetalness.b;
#endif`,BU=`#ifdef USE_METALNESSMAP
\tuniform sampler2D metalnessMap;
#endif`,IU=`#ifdef USE_INSTANCING_MORPH
\tfloat morphTargetInfluences[ MORPHTARGETS_COUNT ];
\tfloat morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tmorphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
\t}
#endif`,_U=`#if defined( USE_MORPHCOLORS )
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
#endif`,AU=`#ifdef USE_MORPHNORMALS
\tobjectNormal *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,PU=`#ifdef USE_MORPHTARGETS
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
#endif`,zU=`#ifdef USE_MORPHTARGETS
\ttransformed *= morphTargetBaseInfluence;
\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
\t\tif ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
\t}
#endif`,CU=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,kU=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,TU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,wU=`#ifndef FLAT_SHADED
\tvarying vec3 vNormal;
\t#ifdef USE_TANGENT
\t\tvarying vec3 vTangent;
\t\tvarying vec3 vBitangent;
\t#endif
#endif`,SU=`#ifndef FLAT_SHADED
\tvNormal = normalize( transformedNormal );
\t#ifdef USE_TANGENT
\t\tvTangent = normalize( transformedTangent );
\t\tvBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
\t\t#ifdef FLIP_SIDED
\t\t\tvBitangent = - vBitangent;
\t\t#endif
\t#endif
#endif`,jU=`#ifdef USE_NORMALMAP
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
#endif`,vU=`#ifdef USE_CLEARCOAT
\tvec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fU=`#ifdef USE_CLEARCOAT_NORMALMAP
\tvec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
\tclearcoatMapN.xy *= clearcoatNormalScale;
\tclearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,bU=`#ifdef USE_CLEARCOATMAP
\tuniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
\tuniform sampler2D clearcoatNormalMap;
\tuniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
\tuniform sampler2D clearcoatRoughnessMap;
#endif`,yU=`#ifdef USE_IRIDESCENCEMAP
\tuniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
\tuniform sampler2D iridescenceThicknessMap;
#endif`,hU=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,xU=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,gU=`#ifdef PREMULTIPLIED_ALPHA
\tgl_FragColor.rgb *= gl_FragColor.a;
#endif`,pU=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
\tmvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
\tmvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mU=`#ifdef DITHERING
\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,uU=`#ifdef DITHERING
\tvec3 dithering( vec3 color ) {
\t\tfloat grid_position = rand( gl_FragCoord.xy );
\t\tvec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
\t\tdither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
\t\treturn color + dither_shift_RGB;
\t}
#endif`,lU=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
\tvec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
\troughnessFactor *= texelRoughness.g;
#endif`,dU=`#ifdef USE_ROUGHNESSMAP
\tuniform sampler2D roughnessMap;
#endif`,cU=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,nU=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sU=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,iU=`float getShadowMask() {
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
}`,oU=`#ifdef USE_SKINNING
\tmat4 boneMatX = getBoneMatrix( skinIndex.x );
\tmat4 boneMatY = getBoneMatrix( skinIndex.y );
\tmat4 boneMatZ = getBoneMatrix( skinIndex.z );
\tmat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,aU=`#ifdef USE_SKINNING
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
#endif`,rU=`#ifdef USE_SKINNING
\tvec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
\tvec4 skinned = vec4( 0.0 );
\tskinned += boneMatX * skinVertex * skinWeight.x;
\tskinned += boneMatY * skinVertex * skinWeight.y;
\tskinned += boneMatZ * skinVertex * skinWeight.z;
\tskinned += boneMatW * skinVertex * skinWeight.w;
\ttransformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tU=`#ifdef USE_SKINNING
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
#endif`,eU=`float specularStrength;
#ifdef USE_SPECULARMAP
\tvec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
\tspecularStrength = texelSpecular.r;
#else
\tspecularStrength = 1.0;
#endif`,JN=`#ifdef USE_SPECULARMAP
\tuniform sampler2D specularMap;
#endif`,QN=`#if defined( TONE_MAPPING )
\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$N=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ZN=`#ifdef USE_TRANSMISSION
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
#endif`,KN=`#ifdef USE_TRANSMISSION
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
#endif`,WN=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,YN=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,XN=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,HN=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
\tvec4 worldPosition = vec4( transformed, 1.0 );
\t#ifdef USE_BATCHING
\t\tworldPosition = batchingMatrix * worldPosition;
\t#endif
\t#ifdef USE_INSTANCING
\t\tworldPosition = instanceMatrix * worldPosition;
\t#endif
\tworldPosition = modelMatrix * worldPosition;
#endif`,UN=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;
\tgl_Position = vec4( position.xy, 1.0, 1.0 );
}`,NN=`uniform sampler2D t2D;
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
}`,EN=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,qN=`uniform float backgroundBlurriness;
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
}`,FN=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
\tgl_Position.z = gl_Position.w;
}`,DN=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
\tvec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
\tgl_FragColor = texColor;
\tgl_FragColor.a *= opacity;
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,ON=`#include <common>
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
}`,RN=`#if DEPTH_PACKING == 3200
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
}`,GN=`#define DISTANCE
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
}`,MN=`#define DISTANCE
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
}`,LN=`varying vec3 vWorldDirection;
#include <common>
void main() {
\tvWorldDirection = transformDirection( position, modelMatrix );
\t#include <begin_vertex>
\t#include <project_vertex>
}`,VN=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
\tvec3 direction = normalize( vWorldDirection );
\tvec2 sampleUV = equirectUv( direction );
\tgl_FragColor = texture2D( tEquirect, sampleUV );
\t#include <tonemapping_fragment>
\t#include <colorspace_fragment>
}`,BN=`uniform float scale;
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
}`,IN=`uniform vec3 diffuse;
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
}`,_N=`#include <common>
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
}`,AN=`uniform vec3 diffuse;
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
}`,PN=`#define LAMBERT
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
}`,zN=`#define LAMBERT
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
}`,CN=`#define MATCAP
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
}`,kN=`#define MATCAP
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
}`,TN=`#define NORMAL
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
}`,wN=`#define NORMAL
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
}`,SN=`#define PHONG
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
}`,jN=`#define PHONG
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
}`,vN=`#define STANDARD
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
}`,fN=`#define STANDARD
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
}`,bN=`#define TOON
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
}`,yN=`#define TOON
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
}`,hN=`uniform float size;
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
}`,xN=`uniform vec3 diffuse;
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
}`,gN=`#include <common>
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
}`,pN=`uniform vec3 color;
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
}`,mN=`uniform float rotation;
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
}`,uN=`uniform vec3 diffuse;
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
}`,KJ={alphahash_fragment:NH,alphahash_pars_fragment:EH,alphamap_fragment:qH,alphamap_pars_fragment:FH,alphatest_fragment:DH,alphatest_pars_fragment:OH,aomap_fragment:RH,aomap_pars_fragment:GH,batching_pars_vertex:MH,batching_vertex:LH,begin_vertex:VH,beginnormal_vertex:BH,bsdfs:IH,iridescence_fragment:_H,bumpmap_pars_fragment:AH,clipping_planes_fragment:PH,clipping_planes_pars_fragment:zH,clipping_planes_pars_vertex:CH,clipping_planes_vertex:kH,color_fragment:TH,color_pars_fragment:wH,color_pars_vertex:SH,color_vertex:jH,common:vH,defaultnormal_vertex:fH,displacementmap_pars_vertex:bH,displacementmap_vertex:yH,emissivemap_fragment:hH,emissivemap_pars_fragment:xH,colorspace_fragment:gH,colorspace_pars_fragment:pH,envmap_fragment:mH,envmap_common_pars_fragment:uH,envmap_pars_fragment:lH,envmap_pars_vertex:dH,envmap_physical_pars_fragment:QU,envmap_vertex:cH,fog_vertex:nH,fog_pars_vertex:sH,fog_fragment:iH,fog_pars_fragment:oH,gradientmap_pars_fragment:aH,lightmap_pars_fragment:rH,lights_lambert_fragment:tH,lights_lambert_pars_fragment:eH,lights_pars_begin:JU,lights_toon_fragment:$U,lights_toon_pars_fragment:ZU,lights_phong_fragment:KU,lights_phong_pars_fragment:WU,lights_physical_fragment:YU,lights_physical_pars_fragment:XU,lights_fragment_begin:HU,lights_fragment_maps:UU,lights_fragment_end:NU,lightprobes_pars_fragment:EU,logdepthbuf_fragment:qU,logdepthbuf_pars_fragment:FU,logdepthbuf_pars_vertex:DU,logdepthbuf_vertex:OU,map_fragment:RU,map_pars_fragment:GU,map_particle_fragment:MU,map_particle_pars_fragment:LU,metalnessmap_fragment:VU,metalnessmap_pars_fragment:BU,morphinstance_vertex:IU,morphcolor_vertex:_U,morphnormal_vertex:AU,morphtarget_pars_vertex:PU,morphtarget_vertex:zU,normal_fragment_begin:CU,normal_fragment_maps:kU,normal_pars_fragment:TU,normal_pars_vertex:wU,normal_vertex:SU,normalmap_pars_fragment:jU,clearcoat_normal_fragment_begin:vU,clearcoat_normal_fragment_maps:fU,clearcoat_pars_fragment:bU,iridescence_pars_fragment:yU,opaque_fragment:hU,packing:xU,premultiplied_alpha_fragment:gU,project_vertex:pU,dithering_fragment:mU,dithering_pars_fragment:uU,roughnessmap_fragment:lU,roughnessmap_pars_fragment:dU,shadowmap_pars_fragment:cU,shadowmap_pars_vertex:nU,shadowmap_vertex:sU,shadowmask_pars_fragment:iU,skinbase_vertex:oU,skinning_pars_vertex:aU,skinning_vertex:rU,skinnormal_vertex:tU,specularmap_fragment:eU,specularmap_pars_fragment:JN,tonemapping_fragment:QN,tonemapping_pars_fragment:$N,transmission_fragment:ZN,transmission_pars_fragment:KN,uv_pars_fragment:WN,uv_pars_vertex:YN,uv_vertex:XN,worldpos_vertex:HN,background_vert:UN,background_frag:NN,backgroundCube_vert:EN,backgroundCube_frag:qN,cube_vert:FN,cube_frag:DN,depth_vert:ON,depth_frag:RN,distance_vert:GN,distance_frag:MN,equirect_vert:LN,equirect_frag:VN,linedashed_vert:BN,linedashed_frag:IN,meshbasic_vert:_N,meshbasic_frag:AN,meshlambert_vert:PN,meshlambert_frag:zN,meshmatcap_vert:CN,meshmatcap_frag:kN,meshnormal_vert:TN,meshnormal_frag:wN,meshphong_vert:SN,meshphong_frag:jN,meshphysical_vert:vN,meshphysical_frag:fN,meshtoon_vert:bN,meshtoon_frag:yN,points_vert:hN,points_frag:xN,shadow_vert:gN,shadow_frag:pN,sprite_vert:mN,sprite_frag:uN},w0={common:{diffuse:{value:new l0(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new JJ},alphaMap:{value:null},alphaMapTransform:{value:new JJ},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new JJ}},envmap:{envMap:{value:null},envMapRotation:{value:new JJ},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new JJ}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new JJ}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new JJ},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new JJ},normalScale:{value:new X0(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new JJ},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new JJ}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new JJ}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new JJ}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new l0(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new l0(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new JJ},alphaTest:{value:0},uvTransform:{value:new JJ}},sprite:{diffuse:{value:new l0(16777215)},opacity:{value:1},center:{value:new X0(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new JJ},alphaMap:{value:null},alphaMapTransform:{value:new JJ},alphaTest:{value:0}}},v9={basic:{uniforms:tJ([w0.common,w0.specularmap,w0.envmap,w0.aomap,w0.lightmap,w0.fog]),vertexShader:KJ.meshbasic_vert,fragmentShader:KJ.meshbasic_frag},lambert:{uniforms:tJ([w0.common,w0.specularmap,w0.envmap,w0.aomap,w0.lightmap,w0.emissivemap,w0.bumpmap,w0.normalmap,w0.displacementmap,w0.fog,w0.lights,{emissive:{value:new l0(0)},envMapIntensity:{value:1}}]),vertexShader:KJ.meshlambert_vert,fragmentShader:KJ.meshlambert_frag},phong:{uniforms:tJ([w0.common,w0.specularmap,w0.envmap,w0.aomap,w0.lightmap,w0.emissivemap,w0.bumpmap,w0.normalmap,w0.displacementmap,w0.fog,w0.lights,{emissive:{value:new l0(0)},specular:{value:new l0(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:KJ.meshphong_vert,fragmentShader:KJ.meshphong_frag},standard:{uniforms:tJ([w0.common,w0.envmap,w0.aomap,w0.lightmap,w0.emissivemap,w0.bumpmap,w0.normalmap,w0.displacementmap,w0.roughnessmap,w0.metalnessmap,w0.fog,w0.lights,{emissive:{value:new l0(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:KJ.meshphysical_vert,fragmentShader:KJ.meshphysical_frag},toon:{uniforms:tJ([w0.common,w0.aomap,w0.lightmap,w0.emissivemap,w0.bumpmap,w0.normalmap,w0.displacementmap,w0.gradientmap,w0.fog,w0.lights,{emissive:{value:new l0(0)}}]),vertexShader:KJ.meshtoon_vert,fragmentShader:KJ.meshtoon_frag},matcap:{uniforms:tJ([w0.common,w0.bumpmap,w0.normalmap,w0.displacementmap,w0.fog,{matcap:{value:null}}]),vertexShader:KJ.meshmatcap_vert,fragmentShader:KJ.meshmatcap_frag},points:{uniforms:tJ([w0.points,w0.fog]),vertexShader:KJ.points_vert,fragmentShader:KJ.points_frag},dashed:{uniforms:tJ([w0.common,w0.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:KJ.linedashed_vert,fragmentShader:KJ.linedashed_frag},depth:{uniforms:tJ([w0.common,w0.displacementmap]),vertexShader:KJ.depth_vert,fragmentShader:KJ.depth_frag},normal:{uniforms:tJ([w0.common,w0.bumpmap,w0.normalmap,w0.displacementmap,{opacity:{value:1}}]),vertexShader:KJ.meshnormal_vert,fragmentShader:KJ.meshnormal_frag},sprite:{uniforms:tJ([w0.sprite,w0.fog]),vertexShader:KJ.sprite_vert,fragmentShader:KJ.sprite_frag},background:{uniforms:{uvTransform:{value:new JJ},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:KJ.background_vert,fragmentShader:KJ.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new JJ}},vertexShader:KJ.backgroundCube_vert,fragmentShader:KJ.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:KJ.cube_vert,fragmentShader:KJ.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:KJ.equirect_vert,fragmentShader:KJ.equirect_frag},distance:{uniforms:tJ([w0.common,w0.displacementmap,{referencePosition:{value:new x},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:KJ.distance_vert,fragmentShader:KJ.distance_frag},shadow:{uniforms:tJ([w0.lights,w0.fog,{color:{value:new l0(0)},opacity:{value:1}}]),vertexShader:KJ.shadow_vert,fragmentShader:KJ.shadow_frag}};v9.physical={uniforms:tJ([v9.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new JJ},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new JJ},clearcoatNormalScale:{value:new X0(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new JJ},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new JJ},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new JJ},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new JJ},sheen:{value:0},sheenColor:{value:new l0(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new JJ},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new JJ},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new JJ},transmissionSamplerSize:{value:new X0},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new JJ},attenuationDistance:{value:0},attenuationColor:{value:new l0(0)},specularColor:{value:new l0(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new JJ},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new JJ},anisotropyVector:{value:new X0},anisotropyMap:{value:null},anisotropyMapTransform:{value:new JJ}}]),vertexShader:KJ.meshphysical_vert,fragmentShader:KJ.meshphysical_frag};var RQ={r:0,b:0,g:0},lN=new GJ,OY=new JJ;OY.set(-1,0,0,0,1,0,0,0,1);function dN(J,Q,$,Z,K,W){let Y=new l0(0),X=K===!0?0:1,H,U,N=null,q=0,E=null;function G(L){let I=L.isScene===!0?L.background:null;if(I&&I.isTexture){let A=L.backgroundBlurriness>0;I=Q.get(I,A)}return I}function O(L){let I=!1,A=G(L);if(A===null)M(Y,X);else if(A&&A.isColor)M(A,1),I=!0;let C=J.xr.getEnvironmentBlendMode();if(C==="additive")$.buffers.color.setClear(0,0,0,1,W);else if(C==="alpha-blend")$.buffers.color.setClear(0,0,0,0,W);if(J.autoClear||I)$.buffers.depth.setTest(!0),$.buffers.depth.setMask(!0),$.buffers.color.setMask(!0),J.clear(J.autoClearColor,J.autoClearDepth,J.autoClearStencil)}function _(L,I){let A=G(I);if(A&&A.isCubeTexture){if(U===void 0)U=new AJ(new r0(1,1,1),new i9({name:"BackgroundCubeMaterial",uniforms:k8(v9.backgroundCube.uniforms),vertexShader:v9.backgroundCube.vertexShader,fragmentShader:v9.backgroundCube.fragmentShader,side:rJ,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),U.geometry.deleteAttribute("normal"),U.geometry.deleteAttribute("uv"),U.onBeforeRender=function(C,w,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(U.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),Z.update(U);if(U.material.uniforms.envMap.value=A,U.material.uniforms.backgroundBlurriness.value=I.backgroundBlurriness,U.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,U.material.uniforms.backgroundRotation.value.setFromMatrix4(lN.makeRotationFromEuler(I.backgroundRotation)).transpose(),A.isRenderTargetTexture===!1)U.material.uniforms.backgroundRotation.value.premultiply(OY);if(U.material.toneMapped=UJ.getTransfer(A.colorSpace)!==BJ,N!==A||q!==A.version||E!==J.toneMapping)U.material.needsUpdate=!0,N=A,q=A.version,E=J.toneMapping;U.layers.enableAll(),L.unshift(U,U.geometry,U.material,0,0,null)}else if(A&&A.isTexture){if(H===void 0)H=new AJ(new K9(2,2),new i9({name:"BackgroundMaterial",uniforms:k8(v9.background.uniforms),vertexShader:v9.background.vertexShader,fragmentShader:v9.background.fragmentShader,side:J7,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),H.geometry.deleteAttribute("normal"),Object.defineProperty(H.material,"map",{get:function(){return this.uniforms.t2D.value}}),Z.update(H);if(H.material.uniforms.t2D.value=A,H.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,H.material.toneMapped=UJ.getTransfer(A.colorSpace)!==BJ,A.matrixAutoUpdate===!0)A.updateMatrix();if(H.material.uniforms.uvTransform.value.copy(A.matrix),N!==A||q!==A.version||E!==J.toneMapping)H.material.needsUpdate=!0,N=A,q=A.version,E=J.toneMapping;H.layers.enableAll(),L.unshift(H,H.geometry,H.material,0,0,null)}}function M(L,I){L.getRGB(RQ,FZ(J)),$.buffers.color.setClear(RQ.r,RQ.g,RQ.b,I,W)}function F(){if(U!==void 0)U.geometry.dispose(),U.material.dispose(),U=void 0;if(H!==void 0)H.geometry.dispose(),H.material.dispose(),H=void 0}return{getClearColor:function(){return Y},setClearColor:function(L,I=1){Y.set(L),X=I,M(Y,X)},getClearAlpha:function(){return X},setClearAlpha:function(L){X=L,M(Y,X)},render:O,addToRenderList:_,dispose:F}}function cN(J,Q){let $=J.getParameter(J.MAX_VERTEX_ATTRIBS),Z={},K=E(null),W=K,Y=!1;function X(B,k,v,z,f){let h=!1,b=q(B,z,v,k);if(W!==b)W=b,U(W.object);if(h=G(B,z,v,f),h)O(B,z,v,f);if(f!==null)Q.update(f,J.ELEMENT_ARRAY_BUFFER);if(h||Y){if(Y=!1,A(B,k,v,z),f!==null)J.bindBuffer(J.ELEMENT_ARRAY_BUFFER,Q.get(f).buffer)}}function H(){return J.createVertexArray()}function U(B){return J.bindVertexArray(B)}function N(B){return J.deleteVertexArray(B)}function q(B,k,v,z){let f=z.wireframe===!0,h=Z[k.id];if(h===void 0)h={},Z[k.id]=h;let b=B.isInstancedMesh===!0?B.id:0,Q0=h[b];if(Q0===void 0)Q0={},h[b]=Q0;let c=Q0[v.id];if(c===void 0)c={},Q0[v.id]=c;let e=c[f];if(e===void 0)e=E(H()),c[f]=e;return e}function E(B){let k=[],v=[],z=[];for(let f=0;f<$;f++)k[f]=0,v[f]=0,z[f]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:v,attributeDivisors:z,object:B,attributes:{},index:null}}function G(B,k,v,z){let f=W.attributes,h=k.attributes,b=0,Q0=v.getAttributes();for(let c in Q0)if(Q0[c].location>=0){let N0=f[c],I0=h[c];if(I0===void 0){if(c==="instanceMatrix"&&B.instanceMatrix)I0=B.instanceMatrix;if(c==="instanceColor"&&B.instanceColor)I0=B.instanceColor}if(N0===void 0)return!0;if(N0.attribute!==I0)return!0;if(I0&&N0.data!==I0.data)return!0;b++}if(W.attributesNum!==b)return!0;if(W.index!==z)return!0;return!1}function O(B,k,v,z){let f={},h=k.attributes,b=0,Q0=v.getAttributes();for(let c in Q0)if(Q0[c].location>=0){let N0=h[c];if(N0===void 0){if(c==="instanceMatrix"&&B.instanceMatrix)N0=B.instanceMatrix;if(c==="instanceColor"&&B.instanceColor)N0=B.instanceColor}let I0={};if(I0.attribute=N0,N0&&N0.data)I0.data=N0.data;f[c]=I0,b++}W.attributes=f,W.attributesNum=b,W.index=z}function _(){let B=W.newAttributes;for(let k=0,v=B.length;k<v;k++)B[k]=0}function M(B){F(B,0)}function F(B,k){let{newAttributes:v,enabledAttributes:z,attributeDivisors:f}=W;if(v[B]=1,z[B]===0)J.enableVertexAttribArray(B),z[B]=1;if(f[B]!==k)J.vertexAttribDivisor(B,k),f[B]=k}function L(){let{newAttributes:B,enabledAttributes:k}=W;for(let v=0,z=k.length;v<z;v++)if(k[v]!==B[v])J.disableVertexAttribArray(v),k[v]=0}function I(B,k,v,z,f,h,b){if(b===!0)J.vertexAttribIPointer(B,k,v,f,h);else J.vertexAttribPointer(B,k,v,z,f,h)}function A(B,k,v,z){_();let f=z.attributes,h=v.getAttributes(),b=k.defaultAttributeValues;for(let Q0 in h){let c=h[Q0];if(c.location>=0){let e=f[Q0];if(e===void 0){if(Q0==="instanceMatrix"&&B.instanceMatrix)e=B.instanceMatrix;if(Q0==="instanceColor"&&B.instanceColor)e=B.instanceColor}if(e!==void 0){let{normalized:N0,itemSize:I0}=e,s=Q.get(e);if(s===void 0)continue;let{buffer:l,type:W0,bytesPerElement:F0}=s,D0=W0===J.INT||W0===J.UNSIGNED_INT||e.gpuType===F$;if(e.isInterleavedBufferAttribute){let U0=e.data,i=U0.isInterleavedBuffer===!0?U0.stride:U0.itemSize,H0=e.offset;if(U0.isInstancedInterleavedBuffer||U0.isInstancedBufferAttribute){for(let a=0;a<c.locationSize;a++)F(c.location+a,U0.meshPerAttribute);if(B.isInstancedMesh!==!0&&z._maxInstanceCount===void 0)z._maxInstanceCount=U0.meshPerAttribute*U0.count}else for(let a=0;a<c.locationSize;a++)M(c.location+a);J.bindBuffer(J.ARRAY_BUFFER,l);for(let a=0;a<c.locationSize;a++)I(c.location+a,I0/c.locationSize,W0,N0,i*F0,(H0+I0/c.locationSize*a)*F0,D0)}else{if(e.isInstancedBufferAttribute){for(let U0=0;U0<c.locationSize;U0++)F(c.location+U0,e.meshPerAttribute);if(B.isInstancedMesh!==!0&&z._maxInstanceCount===void 0)z._maxInstanceCount=e.meshPerAttribute*e.count}else for(let U0=0;U0<c.locationSize;U0++)M(c.location+U0);J.bindBuffer(J.ARRAY_BUFFER,l);for(let U0=0;U0<c.locationSize;U0++)I(c.location+U0,I0/c.locationSize,W0,N0,I0*F0,I0/c.locationSize*U0*F0,D0)}}else if(b!==void 0){let N0=b[Q0];if(N0!==void 0)switch(N0.length){case 2:J.vertexAttrib2fv(c.location,N0);break;case 3:J.vertexAttrib3fv(c.location,N0);break;case 4:J.vertexAttrib4fv(c.location,N0);break;default:J.vertexAttrib1fv(c.location,N0)}}}}L()}function C(){V();for(let B in Z){let k=Z[B];for(let v in k){let z=k[v];for(let f in z){let h=z[f];for(let b in h)N(h[b].object),delete h[b];delete z[f]}}delete Z[B]}}function w(B){if(Z[B.id]===void 0)return;let k=Z[B.id];for(let v in k){let z=k[v];for(let f in z){let h=z[f];for(let b in h)N(h[b].object),delete h[b];delete z[f]}}delete Z[B.id]}function D(B){for(let k in Z){let v=Z[k];for(let z in v){let f=v[z];if(f[B.id]===void 0)continue;let h=f[B.id];for(let b in h)N(h[b].object),delete h[b];delete f[B.id]}}}function R(B){for(let k in Z){let v=Z[k],z=B.isInstancedMesh===!0?B.id:0,f=v[z];if(f===void 0)continue;for(let h in f){let b=f[h];for(let Q0 in b)N(b[Q0].object),delete b[Q0];delete f[h]}if(delete v[z],Object.keys(v).length===0)delete Z[k]}}function V(){if(S(),Y=!0,W===K)return;W=K,U(W.object)}function S(){K.geometry=null,K.program=null,K.wireframe=!1}return{setup:X,reset:V,resetDefaultState:S,dispose:C,releaseStatesOfGeometry:w,releaseStatesOfObject:R,releaseStatesOfProgram:D,initAttributes:_,enableAttribute:M,disableUnusedAttributes:L}}function nN(J,Q,$){let Z;function K(H){Z=H}function W(H,U){J.drawArrays(Z,H,U),$.update(U,Z,1)}function Y(H,U,N){if(N===0)return;J.drawArraysInstanced(Z,H,U,N),$.update(U,Z,N)}function X(H,U,N){if(N===0)return;Q.get("WEBGL_multi_draw").multiDrawArraysWEBGL(Z,H,0,U,0,N);let E=0;for(let G=0;G<N;G++)E+=U[G];$.update(E,Z,1)}this.setMode=K,this.render=W,this.renderInstances=Y,this.renderMultiDraw=X}function sN(J,Q,$,Z){let K;function W(){if(K!==void 0)return K;if(Q.has("EXT_texture_filter_anisotropic")===!0){let D=Q.get("EXT_texture_filter_anisotropic");K=J.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else K=0;return K}function Y(D){if(D!==d9&&Z.convert(D)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function X(D){let R=D===w9&&(Q.has("EXT_color_buffer_half_float")||Q.has("EXT_color_buffer_float"));if(D!==B9&&D!==l9&&!R&&Z.convert(D)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function H(D){if(D==="highp"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.HIGH_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.HIGH_FLOAT).precision>0)return"highp";D="mediump"}if(D==="mediump"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.MEDIUM_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let U=$.precision!==void 0?$.precision:"highp",N=H(U);if(N!==U)o0("WebGLRenderer:",U,"not supported, using",N,"instead."),U=N;let q=$.reversedDepthBuffer===!0&&Q.has("EXT_clip_control"),E=$.logarithmicDepthBuffer===!0&&q===!1;if($.reversedDepthBuffer===!0&&q===!1)o0("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if($.logarithmicDepthBuffer===!0&&q===!0)o0("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let G=J.getParameter(J.MAX_TEXTURE_IMAGE_UNITS),O=J.getParameter(J.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=J.getParameter(J.MAX_TEXTURE_SIZE),M=J.getParameter(J.MAX_CUBE_MAP_TEXTURE_SIZE),F=J.getParameter(J.MAX_VERTEX_ATTRIBS),L=J.getParameter(J.MAX_VERTEX_UNIFORM_VECTORS),I=J.getParameter(J.MAX_VARYING_VECTORS),A=J.getParameter(J.MAX_FRAGMENT_UNIFORM_VECTORS),C=J.getParameter(J.MAX_SAMPLES),w=J.getParameter(J.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:W,getMaxPrecision:H,textureFormatReadable:Y,textureTypeReadable:X,precision:U,logarithmicDepthBuffer:E,reversedDepthBuffer:q,maxTextures:G,maxVertexTextures:O,maxTextureSize:_,maxCubemapSize:M,maxAttributes:F,maxVertexUniforms:L,maxVaryings:I,maxFragmentUniforms:A,maxSamples:C,samples:w}}function iN(J){let Q=this,$=null,Z=0,K=!1,W=!1,Y=new C9,X=new JJ,H={value:null,needsUpdate:!1};this.uniform=H,this.numPlanes=0,this.numIntersection=0,this.init=function(q,E){let G=q.length!==0||E||Z!==0||K;return K=E,Z=q.length,G},this.beginShadows=function(){W=!0,N(null)},this.endShadows=function(){W=!1},this.setGlobalState=function(q,E){$=N(q,E,0)},this.setState=function(q,E,G){let{clippingPlanes:O,clipIntersection:_,clipShadows:M}=q,F=J.get(q);if(!K||O===null||O.length===0||W&&!M)if(W)N(null);else U();else{let L=W?0:Z,I=L*4,A=F.clippingState||null;H.value=A,A=N(O,E,I,G);for(let C=0;C!==I;++C)A[C]=$[C];F.clippingState=A,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=L}};function U(){if(H.value!==$)H.value=$,H.needsUpdate=Z>0;Q.numPlanes=Z,Q.numIntersection=0}function N(q,E,G,O){let _=q!==null?q.length:0,M=null;if(_!==0){if(M=H.value,O!==!0||M===null){let F=G+_*4,L=E.matrixWorldInverse;if(X.getNormalMatrix(L),M===null||M.length<F)M=new Float32Array(F);for(let I=0,A=G;I!==_;++I,A+=4)Y.copy(q[I]).applyMatrix4(L,X),Y.normal.toArray(M,A),M[A+3]=Y.constant}H.value=M,H.needsUpdate=!0}return Q.numPlanes=_,Q.numIntersection=0,M}}class MQ extends q9{constructor(J=1,Q={}){super(J,J,Q);this.isWebGLCubeRenderTarget=!0;let $={width:J,height:J,depth:1},Z=[$,$,$,$,$,$];this.texture=new e6(Z),this._setTextureOptions(Q),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(J,Q){this.texture.type=Q.type,this.texture.colorSpace=Q.colorSpace,this.texture.generateMipmaps=Q.generateMipmaps,this.texture.minFilter=Q.minFilter,this.texture.magFilter=Q.magFilter;let $={uniforms:{tEquirect:{value:null}},vertexShader:`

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
\t\t\t`},Z=new r0(5,5,5),K=new i9({name:"CubemapFromEquirect",uniforms:k8($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,side:rJ,blending:B8});K.uniforms.tEquirect.value=Q;let W=new AJ(Z,K),Y=Q.minFilter;if(Q.minFilter===K8)Q.minFilter=E9;return new c7(1,10,this).update(J,W),Q.minFilter=Y,W.geometry.dispose(),W.material.dispose(),this}clear(J,Q=!0,$=!0,Z=!0){let K=J.getRenderTarget();for(let W=0;W<6;W++)J.setRenderTarget(this,W),J.clear(Q,$,Z);J.setRenderTarget(K)}}var sW=256,oN=3,aN=20,RY=256,GY=16,rN=3,tN=new x,eN=new l0;class X7{constructor(J){this._renderer=J,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new c7(1,10,null),this._boxMesh=new AJ(new r0(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(J,Q=0,$=0.1,Z=100,K={}){let{size:W=256,position:Y=tN}=K,X=this._renderer;this._setSize(W);let H=this._allocateTarget(),U=this._getSourceTarget(!0);if(Q>0)U.texture.mipmapsAutoUpdate=!1;let{autoClear:N,autoClearColor:q,autoClearDepth:E,autoClearStencil:G}=X,O=J.background;if(X.autoClear=!0,X.autoClearColor=!0,X.autoClearDepth=!0,X.autoClearStencil=!0,O===null)J.background=X.getClearColor(eN);let _=new c7($,Z,U);if(_.position.copy(Y),_.update(X,J),X.autoClear=N,X.autoClearColor=q,X.autoClearDepth=E,X.autoClearStencil=G,J.background=O,Q>0)U.texture.mipmapsAutoUpdate=!0,this._blur(H,Q);return this._applyPMREM(H),H}fromEquirectangular(J,Q=null){return this._fromTexture(J,Q)}fromCubemap(J,Q=null){return this._fromTexture(J,Q)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=aW(),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=oW(),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._boxMesh.geometry.dispose()}static lodToRoughness(J,Q){return Q>0?1-Math.sqrt(1-J/Q):0}_setSize(J){this._cubeSize=Math.max(sW,wW(J))}_fromTexture(J,Q){if(J.mapping===v7||J.mapping===$7)this._setSize(J.image.length===0?sW:J.image[0].width||J.image[0].image.width);else this._setSize(J.image.width/4);let $=Q||this._allocateTarget();return this._textureToCubemap(J),this._applyPMREM($),$}_allocateTarget(){let J=this._cubeSize,Q=iW(J,!1,!1),$=Math.log2(J)-oN;for(let Z=0;Z<=$;Z++)Q.texture.mipmaps.push({width:J>>Z,height:J>>Z});return Q.texture.name="PMREM",Q.texture.isPMREMTexture=!0,Q}_getSourceTarget(J=!1){let Q=this._cubeSize,$=this._sourceTarget;if($===null||$.width!==Q||J&&$.depthBuffer===!1){if($!==null)$.dispose();this._sourceTarget=iW(Q,!0,J)}return this._sourceTarget}_compileMaterial(J){this._boxMesh.material=J,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(J,Q,$){let Z=this._boxMesh,K=this._cubeCamera;Z.material=$,K.renderTarget=J,K.activeMipmapLevel=Q;let W=J.width>>Q;J.viewport.set(0,0,W,W),K.update(this._renderer,Z),J.viewport.set(0,0,J.width,J.height)}_textureToCubemap(J){let Q;if(J.mapping===v7||J.mapping===$7){if(this._cubemapMaterial===null)this._cubemapMaterial=aW();Q=this._cubemapMaterial,Q.uniforms.flipEnvMap.value=J.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=oW();Q=this._equirectMaterial}Q.uniforms.envMap.value=J,this._renderCube(this._getSourceTarget(),0,Q)}_applyPMREM(J){if(this._ggxMaterial===null)this._ggxMaterial=J5(),this._integrationMaterial=Q5();let Q=this._cubeSize,$=J.texture.mipmaps.length-1,Z=this._ggxMaterial.uniforms;Z.envMap.value=this._sourceTarget.texture;let K=this._integrationMaterial.uniforms;K.envMap.value=this._sourceTarget.texture,K.sourceLod.value=Math.log2(Q/GY);for(let W=0;W<=$;W++){let Y=X7.lodToRoughness(W,$);if(W>$-rN)K.roughness.value=Y,this._renderCube(J,W,this._integrationMaterial);else{let X=Y>0?Math.log2(Q)+0.5*Math.log2(6/(RY*Math.pow(Y,4)))+0.5:0;Z.roughness.value=Y,Z.lodBias.value=X,this._renderCube(J,W,this._ggxMaterial)}}}_blur(J,Q){if(this._blurMaterial===null)this._blurMaterial=$5();let $=this._blurMaterial,Z=$.uniforms,K=this._sourceTarget;Z.sigma.value=Math.min(Q,Math.PI)/Math.SQRT2,Z.envMap.value=K.texture,this._renderCube(J,0,$),Z.envMap.value=J.texture,this._renderCube(K,0,$)}}function iW(J,Q,$){return new MQ(J,{minFilter:K8,generateMipmaps:Q,type:w9,colorSpace:a$,depthBuffer:$})}function o7(J,Q,$){return new i9({name:J,uniforms:Q,vertexShader:KJ.cube_vert,fragmentShader:$,side:rJ,blending:B8,depthTest:!1,depthWrite:!1})}function J5(){return o7("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

\t\t#define GGX_SAMPLES ${RY}u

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
\t`)}function Q5(){return o7("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:GY}},`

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
\t`)}function $5(){return o7("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

\t\t#define SAMPLES ${aN}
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
\t`)}function oW(){return o7("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
\t`)}function aW(){return o7("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

\t\tvarying vec3 vWorldDirection;

\t\tuniform samplerCube envMap;
\t\tuniform float flipEnvMap;

\t\tvoid main() {

\t\t\tgl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

\t\t}
\t`)}function Z5(J){let Q=new WeakMap,$=new WeakMap,Z=null;function K(E,G=!1){if(E===null||E===void 0)return null;if(G)return Y(E);return W(E)}function W(E){if(E&&E.isTexture){let G=E.mapping;if(G===f6||G===b6)if(Q.has(E)){let O=Q.get(E).texture;return X(O,E.mapping)}else{let O=E.image;if(O&&O.height>0){let _=new MQ(O.height);return _.fromEquirectangularTexture(J,E),Q.set(E,_),E.addEventListener("dispose",U),X(_.texture,E.mapping)}else return null}}return E}function Y(E){if(E&&E.isTexture&&E.isPMREMTexture!==!0){let G=E.mapping,O=G===f6||G===b6,_=G===v7||G===$7;if(O||_){let M=$.get(E),F=M!==void 0?M.texture.pmremVersion:0;if(E.isRenderTargetTexture&&E.pmremVersion!==F){if(Z===null)Z=new X7(J);return M=O?Z.fromEquirectangular(E,M):Z.fromCubemap(E,M),M.texture.pmremVersion=E.pmremVersion,$.set(E,M),M.texture}else if(M!==void 0)return M.texture;else{let L=E.image;if(O&&L&&L.height>0||_&&L&&H(L)){if(Z===null)Z=new X7(J);return M=O?Z.fromEquirectangular(E):Z.fromCubemap(E),M.texture.pmremVersion=E.pmremVersion,$.set(E,M),E.addEventListener("dispose",N),M.texture}else return null}}}return E}function X(E,G){if(G===f6)E.mapping=v7;else if(G===b6)E.mapping=$7;return E}function H(E){let G=0,O=6;for(let _=0;_<O;_++)if(E[_]!==void 0)G++;return G===O}function U(E){let G=E.target;G.removeEventListener("dispose",U);let O=Q.get(G);if(O!==void 0)Q.delete(G),O.dispose()}function N(E){let G=E.target;G.removeEventListener("dispose",N);let O=$.get(G);if(O!==void 0)$.delete(G),O.dispose()}function q(){if(Q=new WeakMap,$=new WeakMap,Z!==null)Z.dispose(),Z=null}return{get:K,dispose:q}}function K5(J){let Q={};function $(Z){if(Q[Z]!==void 0)return Q[Z];let K=J.getExtension(Z);return Q[Z]=K,K}return{has:function(Z){return $(Z)!==null},init:function(){$("EXT_color_buffer_float"),$("WEBGL_clip_cull_distance"),$("OES_texture_float_linear"),$("EXT_color_buffer_half_float"),$("WEBGL_multisampled_render_to_texture"),$("WEBGL_render_shared_exponent")},get:function(Z){let K=$(Z);if(K===null)M8("WebGLRenderer: "+Z+" extension not supported.");return K}}}function W5(J,Q,$,Z){let K={},W=new WeakMap,Y=new FinalizationRegistry((O)=>delete K[O]);function X(O){H(O.target)}function H(O){if(O.index!==null)Q.remove(O.index);for(let M in O.attributes)Q.remove(O.attributes[M]);O.removeEventListener("dispose",X),delete K[O.id],Y.unregister(O);let _=W.get(O);if(_)Q.remove(_),W.delete(O);if(Z.releaseStatesOfGeometry(O),O.isInstancedBufferGeometry===!0)delete O._maxInstanceCount;$.memory.geometries--}function U(O,_){if(K[_.id]!==void 0)return _;return _.addEventListener("dispose",X),K[_.id]=new WeakRef(_),Y.register(_,_.id,_),$.memory.geometries++,_}function N(O){let _=O.attributes;for(let M in _)Q.update(_[M],J.ARRAY_BUFFER)}function q(O){let _=O.index,M=O.attributes.position,F=0;if(M===void 0)return;let L=_!==null?_.array.length:M.array.length/3-1,A=new(M.count>=65535?o6:i6)(Math.ceil(L/3)*6,1),C=A.array;if(_!==null){let D=_.array;F=_.version;for(let R=0,V=0;R<L;R+=3){let S=D[R+0],B=D[R+1],k=D[R+2];C[V++]=S,C[V++]=B,C[V++]=B,C[V++]=k,C[V++]=k,C[V++]=S}}else{F=M.version;for(let D=0,R=0;D<L;D+=3){let V=D+0,S=D+1,B=D+2;C[R++]=V,C[R++]=S,C[R++]=S,C[R++]=B,C[R++]=B,C[R++]=V}}A.version=F;let w=W.get(O);if(w)Q.remove(w);W.set(O,A)}function E(O){let _=W.get(O);if(_){let M=O.index;if(M!==null){if(_.version<M.version)q(O)}}else q(O);return W.get(O)}function G(){for(let O in K){let _=K[O].deref();if(_!==void 0)H(_)}}return{get:U,update:N,getWireframeAttribute:E,dispose:G}}function Y5(J,Q,$){let Z;function K(q){Z=q}let W,Y;function X(q){W=q.type,Y=q.bytesPerElement}function H(q,E){J.drawElements(Z,E,W,q*Y),$.update(E,Z,1)}function U(q,E,G){if(G===0)return;J.drawElementsInstanced(Z,E,W,q*Y,G),$.update(E,Z,G)}function N(q,E,G){if(G===0)return;Q.get("WEBGL_multi_draw").multiDrawElementsWEBGL(Z,E,0,W,q,0,G);let _=0;for(let M=0;M<G;M++)_+=E[M];$.update(_,Z,1)}this.setMode=K,this.setIndex=X,this.render=H,this.renderInstances=U,this.renderMultiDraw=N}function X5(J){let Q={geometries:0,textures:0},$={frame:0,calls:0,triangles:0,points:0,lines:0};function Z(W,Y,X){switch($.calls++,Y){case J.TRIANGLES:$.triangles+=X*(W/3);break;case J.LINES:$.lines+=X*(W/2);break;case J.LINE_STRIP:$.lines+=X*(W-1);break;case J.LINE_LOOP:$.lines+=X*W;break;case J.POINTS:$.points+=X*W;break;default:a0("WebGLInfo: Unknown draw mode:",Y);break}}function K(){$.calls=0,$.triangles=0,$.points=0,$.lines=0}return{memory:Q,render:$,programs:null,autoReset:!0,reset:K,update:Z}}function H5(J,Q,$){let Z=new WeakMap,K=new CJ;function W(Y,X,H){let U=Y.morphTargetInfluences,N=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,q=N!==void 0?N.length:0,E=Z.get(X);if(E===void 0||E.count!==q){let V=function(){D.dispose(),Z.delete(X),X.removeEventListener("dispose",V)};if(E!==void 0)E.texture.dispose();let G=X.morphAttributes.position!==void 0,O=X.morphAttributes.normal!==void 0,_=X.morphAttributes.color!==void 0,M=X.morphAttributes.position||[],F=X.morphAttributes.normal||[],L=X.morphAttributes.color||[],I=0;if(G===!0)I=1;if(O===!0)I=2;if(_===!0)I=3;let A=X.attributes.position.count*I,C=1;if(A>Q.maxTextureSize)C=Math.ceil(A/Q.maxTextureSize),A=Q.maxTextureSize;let w=new Float32Array(A*C*4*q),D=new n6(w,A,C,q);D.type=l9,D.needsUpdate=!0;let R=I*4;for(let S=0;S<q;S++){let B=M[S],k=F[S],v=L[S],z=A*C*4*S;for(let f=0;f<B.count;f++){let h=f*R;if(G===!0)K.fromBufferAttribute(B,f),w[z+h+0]=K.x,w[z+h+1]=K.y,w[z+h+2]=K.z,w[z+h+3]=0;if(O===!0)K.fromBufferAttribute(k,f),w[z+h+4]=K.x,w[z+h+5]=K.y,w[z+h+6]=K.z,w[z+h+7]=0;if(_===!0)K.fromBufferAttribute(v,f),w[z+h+8]=K.x,w[z+h+9]=K.y,w[z+h+10]=K.z,w[z+h+11]=v.itemSize===4?K.w:1}}E={count:q,texture:D,size:new X0(A,C)},Z.set(X,E),X.addEventListener("dispose",V)}if(Y.isInstancedMesh===!0&&Y.morphTexture!==null)H.getUniforms().setValue(J,"morphTexture",Y.morphTexture,$);else{let G=0;for(let _=0;_<U.length;_++)G+=U[_];let O=X.morphTargetsRelative?1:1-G;H.getUniforms().setValue(J,"morphTargetBaseInfluence",O),H.getUniforms().setValue(J,"morphTargetInfluences",U)}H.getUniforms().setValue(J,"morphTargetsTexture",E.texture,$),H.getUniforms().setValue(J,"morphTargetsTextureSize",E.size)}return{update:W}}function U5(J,Q,$,Z,K){let W=new WeakMap;function Y(U){let N=K.render.frame,q=U.geometry,E=Q.get(U,q);if(W.get(E)!==N)Q.update(E),W.set(E,N);if(U.isInstancedMesh){if(U.hasEventListener("dispose",H)===!1)U.addEventListener("dispose",H);if(W.get(U)!==N){if($.update(U.instanceMatrix,J.ARRAY_BUFFER),U.instanceColor!==null)$.update(U.instanceColor,J.ARRAY_BUFFER);W.set(U,N)}}if(U.isSkinnedMesh){let G=U.skeleton;if(W.get(G)!==N)G.update(),W.set(G,N)}return E}function X(){W=new WeakMap}function H(U){let N=U.target;if(N.removeEventListener("dispose",H),Z.releaseStatesOfObject(N),$.remove(N.instanceMatrix),N.instanceColor!==null)$.remove(N.instanceColor)}return{update:Y,dispose:X}}var N5={[X$]:"LINEAR_TONE_MAPPING",[H$]:"REINHARD_TONE_MAPPING",[U$]:"CINEON_TONE_MAPPING",[N$]:"ACES_FILMIC_TONE_MAPPING",[q$]:"AGX_TONE_MAPPING",[j7]:"NEUTRAL_TONE_MAPPING",[E$]:"CUSTOM_TONE_MAPPING"};function E5(J,Q,$,Z,K,W){let Y=new q9(Q,$,{type:J,depthBuffer:K,stencilBuffer:W,samples:Z?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),X=null,H=null,U=null,N=new kJ;N.setAttribute("position",new e0([-1,3,0,-1,-1,0,3,-1,0],3)),N.setAttribute("uv",new e0([0,2,0,0,2,0],2));let q=new DZ({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
\t\t\t}`,depthTest:!1,depthWrite:!1}),E=new AJ(N,q),G=new OQ(-1,1,1,-1,0,1),O=null,_=null,M=!1,F,L=null,I=[],A=!1;this.setSize=function(C,w){if(Y.setSize(C,w),X!==null)X.setSize(C,w);if(H!==null)H.setSize(C,w);for(let D=0;D<I.length;D++){let R=I[D];if(R.setSize)R.setSize(C,w)}},this.setEffects=function(C){I=C,A=I.length>0&&I[0].isRenderPass===!0;let{width:w,height:D}=Y;if(I.length>0&&X===null)X=new q9(w,D,{type:w9,depthBuffer:!1,stencilBuffer:!1}),H=new q9(w,D,{type:w9,depthBuffer:!1,stencilBuffer:!1});let R=K===!0&&I.some((V)=>V.needsDepthTexture===!0);if(R!==(Y.depthTexture!==null)){if(R===!0&&U===null){if(U=new U8(w,D),W===!0)U.format=Y8,U.type=I8}Y.dispose(),Y.depthTexture=R?U:null,Y.resolveDepthBuffer=R,Y.storeMultisampledDepthBuffer=R}for(let V=0;V<I.length;V++){let S=I[V];if(S.setSize)S.setSize(w,D);if(R&&S.needsDepthTexture===!0&&S.setDepthTexture)S.setDepthTexture(U)}},this.begin=function(C,w){if(M)return!1;if(C.toneMapping===T9&&I.length===0)return!1;if(L=w,w!==null){let{width:D,height:R}=w;if(Y.width!==D||Y.height!==R)this.setSize(D,R)}if(A===!1)C.setRenderTarget(Y);return F=C.toneMapping,C.toneMapping=T9,!0},this.hasRenderPass=function(){return A},this.end=function(C,w){C.toneMapping=F,M=!0;let D=Y,R=X;for(let V=0;V<I.length;V++){let S=I[V];if(S.enabled===!1)continue;if(S.render(C,R,D,w),S.needsSwap!==!1)D=R,R=R===X?H:X}if(O!==C.outputColorSpace||_!==C.toneMapping){if(O=C.outputColorSpace,_=C.toneMapping,q.defines={},UJ.getTransfer(O)===BJ)q.defines.SRGB_TRANSFER="";let V=N5[_];if(V)q.defines[V]="";q.needsUpdate=!0}q.uniforms.tDiffuse.value=D.texture,C.setRenderTarget(L),C.render(E,G),L=null,M=!1},this.isCompositing=function(){return M},this.dispose=function(){if(Y.dispose(),X!==null)X.dispose();if(H!==null)H.dispose();N.dispose(),q.dispose()}}var MY=new dJ,LY=new U8(1,1),VY=new QQ(1),BY=new n6,IY=new WZ,_Y=new e6,rW=[],tW=[],eW=new Float32Array(16),JY=new Float32Array(9),QY=new Float32Array(4);function H7(J,Q,$){let Z=J[0];if(Z<=0||Z>0)return J;let K=Q*$,W=rW[K];if(W===void 0)W=new Float32Array(K),rW[K]=W;if(Q!==0){Z.toArray(W,0);for(let Y=1,X=0;Y!==Q;++Y)X+=$,J[Y].toArray(W,X)}return W}function yJ(J,Q){if(J.length!==Q.length)return!1;for(let $=0,Z=J.length;$<Z;$++)if(J[$]!==Q[$])return!1;return!0}function hJ(J,Q){for(let $=0,Z=Q.length;$<Z;$++)J[$]=Q[$]}function LQ(J,Q){let $=tW[Q];if($===void 0)$=new Int32Array(Q),tW[Q]=$;for(let Z=0;Z!==Q;++Z)$[Z]=J.allocateTextureUnit();return $}function q5(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1f(this.addr,Q),$[0]=Q}function F5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2f(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(yJ($,Q))return;J.uniform2fv(this.addr,Q),hJ($,Q)}}function D5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3f(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else if(Q.r!==void 0){if($[0]!==Q.r||$[1]!==Q.g||$[2]!==Q.b)J.uniform3f(this.addr,Q.r,Q.g,Q.b),$[0]=Q.r,$[1]=Q.g,$[2]=Q.b}else{if(yJ($,Q))return;J.uniform3fv(this.addr,Q),hJ($,Q)}}function O5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4f(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(yJ($,Q))return;J.uniform4fv(this.addr,Q),hJ($,Q)}}function R5(J,Q){let $=this.cache,Z=Q.elements;if(Z===void 0){if(yJ($,Q))return;J.uniformMatrix2fv(this.addr,!1,Q),hJ($,Q)}else{if(yJ($,Z))return;QY.set(Z),J.uniformMatrix2fv(this.addr,!1,QY),hJ($,Z)}}function G5(J,Q){let $=this.cache,Z=Q.elements;if(Z===void 0){if(yJ($,Q))return;J.uniformMatrix3fv(this.addr,!1,Q),hJ($,Q)}else{if(yJ($,Z))return;JY.set(Z),J.uniformMatrix3fv(this.addr,!1,JY),hJ($,Z)}}function M5(J,Q){let $=this.cache,Z=Q.elements;if(Z===void 0){if(yJ($,Q))return;J.uniformMatrix4fv(this.addr,!1,Q),hJ($,Q)}else{if(yJ($,Z))return;eW.set(Z),J.uniformMatrix4fv(this.addr,!1,eW),hJ($,Z)}}function L5(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1i(this.addr,Q),$[0]=Q}function V5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2i(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(yJ($,Q))return;J.uniform2iv(this.addr,Q),hJ($,Q)}}function B5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3i(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(yJ($,Q))return;J.uniform3iv(this.addr,Q),hJ($,Q)}}function I5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4i(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(yJ($,Q))return;J.uniform4iv(this.addr,Q),hJ($,Q)}}function _5(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1ui(this.addr,Q),$[0]=Q}function A5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2ui(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(yJ($,Q))return;J.uniform2uiv(this.addr,Q),hJ($,Q)}}function P5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3ui(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(yJ($,Q))return;J.uniform3uiv(this.addr,Q),hJ($,Q)}}function z5(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4ui(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(yJ($,Q))return;J.uniform4uiv(this.addr,Q),hJ($,Q)}}function VQ(J){if(J.version===0)J.compareFunction=JZ,J.needsUpdate=!0;return J}function C5(J,Q,$){let Z=this.cache,K=$.allocateTextureUnit();if(Z[0]!==K)J.uniform1i(this.addr,K),Z[0]=K;let W;if(this.type===J.SAMPLER_2D_SHADOW)W=VQ(LY);else W=MY;$.setTexture2D(Q||W,K)}function k5(J,Q,$){let Z=this.cache,K=$.allocateTextureUnit();if(Z[0]!==K)J.uniform1i(this.addr,K),Z[0]=K;$.setTexture3D(Q||IY,K)}function T5(J,Q,$){let Z=this.cache,K=$.allocateTextureUnit();if(Z[0]!==K)J.uniform1i(this.addr,K),Z[0]=K;let W;if(this.type===J.SAMPLER_CUBE_SHADOW)W=VQ(VY);else W=_Y;$.setTextureCube(Q||W,K)}function w5(J,Q,$){let Z=this.cache,K=$.allocateTextureUnit();if(Z[0]!==K)J.uniform1i(this.addr,K),Z[0]=K;$.setTexture2DArray(Q||BY,K)}function S5(J){switch(J){case 5126:return q5;case 35664:return F5;case 35665:return D5;case 35666:return O5;case 35674:return R5;case 35675:return G5;case 35676:return M5;case 5124:case 35670:return L5;case 35667:case 35671:return V5;case 35668:case 35672:return B5;case 35669:case 35673:return I5;case 5125:return _5;case 36294:return A5;case 36295:return P5;case 36296:return z5;case 35678:case 36198:case 36298:case 36306:case 35682:return C5;case 35679:case 36299:case 36307:return k5;case 35680:case 36300:case 36308:case 36293:return T5;case 36289:case 36303:case 36311:case 36292:return w5}}function j5(J,Q){J.uniform1fv(this.addr,Q)}function v5(J,Q){let $=H7(Q,this.size,2);J.uniform2fv(this.addr,$)}function f5(J,Q){let $=H7(Q,this.size,3);J.uniform3fv(this.addr,$)}function b5(J,Q){let $=H7(Q,this.size,4);J.uniform4fv(this.addr,$)}function y5(J,Q){let $=H7(Q,this.size,4);J.uniformMatrix2fv(this.addr,!1,$)}function h5(J,Q){let $=H7(Q,this.size,9);J.uniformMatrix3fv(this.addr,!1,$)}function x5(J,Q){let $=H7(Q,this.size,16);J.uniformMatrix4fv(this.addr,!1,$)}function g5(J,Q){J.uniform1iv(this.addr,Q)}function p5(J,Q){J.uniform2iv(this.addr,Q)}function m5(J,Q){J.uniform3iv(this.addr,Q)}function u5(J,Q){J.uniform4iv(this.addr,Q)}function l5(J,Q){J.uniform1uiv(this.addr,Q)}function d5(J,Q){J.uniform2uiv(this.addr,Q)}function c5(J,Q){J.uniform3uiv(this.addr,Q)}function n5(J,Q){J.uniform4uiv(this.addr,Q)}function s5(J,Q,$){let Z=this.cache,K=Q.length,W=LQ($,K);if(!yJ(Z,W))J.uniform1iv(this.addr,W),hJ(Z,W);let Y;if(this.type===J.SAMPLER_2D_SHADOW)Y=VQ(LY);else Y=MY;for(let X=0;X!==K;++X)$.setTexture2D(Q[X]||Y,W[X])}function i5(J,Q,$){let Z=this.cache,K=Q.length,W=LQ($,K);if(!yJ(Z,W))J.uniform1iv(this.addr,W),hJ(Z,W);for(let Y=0;Y!==K;++Y)$.setTexture3D(Q[Y]||IY,W[Y])}function o5(J,Q,$){let Z=this.cache,K=Q.length,W=LQ($,K);if(!yJ(Z,W))J.uniform1iv(this.addr,W),hJ(Z,W);let Y;if(this.type===J.SAMPLER_CUBE_SHADOW)Y=VQ(VY);else Y=_Y;for(let X=0;X!==K;++X)$.setTextureCube(Q[X]||Y,W[X])}function a5(J,Q,$){let Z=this.cache,K=Q.length,W=LQ($,K);if(!yJ(Z,W))J.uniform1iv(this.addr,W),hJ(Z,W);for(let Y=0;Y!==K;++Y)$.setTexture2DArray(Q[Y]||BY,W[Y])}function r5(J){switch(J){case 5126:return j5;case 35664:return v5;case 35665:return f5;case 35666:return b5;case 35674:return y5;case 35675:return h5;case 35676:return x5;case 5124:case 35670:return g5;case 35667:case 35671:return p5;case 35668:case 35672:return m5;case 35669:case 35673:return u5;case 5125:return l5;case 36294:return d5;case 36295:return c5;case 36296:return n5;case 35678:case 36198:case 36298:case 36306:case 35682:return s5;case 35679:case 36299:case 36307:return i5;case 35680:case 36300:case 36308:case 36293:return o5;case 36289:case 36303:case 36311:case 36292:return a5}}class AY{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.setValue=S5(Q.type)}}class PY{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.size=Q.size,this.setValue=r5(Q.type)}}class zY{constructor(J){this.id=J,this.seq=[],this.map={}}setValue(J,Q,$){let Z=this.seq;for(let K=0,W=Z.length;K!==W;++K){let Y=Z[K];Y.setValue(J,Q[Y.id],$)}}}var SZ=/(\w+)(\])?(\[|\.)?/g;function $Y(J,Q){J.seq.push(Q),J.map[Q.id]=Q}function t5(J,Q,$){let Z=J.name,K=Z.length;SZ.lastIndex=0;while(!0){let W=SZ.exec(Z),Y=SZ.lastIndex,X=W[1],H=W[2]==="]",U=W[3];if(H)X=X|0;if(U===void 0||U==="["&&Y+2===K){$Y($,U===void 0?new AY(X,J,Q):new PY(X,J,Q));break}else{let q=$.map[X];if(q===void 0)q=new zY(X),$Y($,q);$=q}}}class i7{constructor(J,Q){this.seq=[],this.map={};let $=J.getProgramParameter(Q,J.ACTIVE_UNIFORMS);for(let W=0;W<$;++W){let Y=J.getActiveUniform(Q,W),X=J.getUniformLocation(Q,Y.name);t5(Y,X,this)}let Z=[],K=[];for(let W of this.seq)if(W.type===J.SAMPLER_2D_SHADOW||W.type===J.SAMPLER_CUBE_SHADOW||W.type===J.SAMPLER_2D_ARRAY_SHADOW)Z.push(W);else K.push(W);if(Z.length>0)this.seq=Z.concat(K)}setValue(J,Q,$,Z){let K=this.map[Q];if(K!==void 0)K.setValue(J,$,Z)}setOptional(J,Q,$){let Z=Q[$];if(Z!==void 0)this.setValue(J,$,Z)}static upload(J,Q,$,Z){for(let K=0,W=Q.length;K!==W;++K){let Y=Q[K],X=$[Y.id];if(X.needsUpdate!==!1)Y.setValue(J,X.value,Z)}}static seqWithValue(J,Q){let $=[];for(let Z=0,K=J.length;Z!==K;++Z){let W=J[Z];if(W.id in Q)$.push(W)}return $}}function ZY(J,Q,$){let Z=J.createShader(Q);return J.shaderSource(Z,$),J.compileShader(Z),Z}var e5=37297,JE=0;function QE(J,Q){let $=J.split(`
`),Z=[],K=Math.max(Q-6,0),W=Math.min(Q+6,$.length);for(let Y=K;Y<W;Y++){let X=Y+1;Z.push(`${X===Q?">":" "} ${X}: ${$[Y]}`)}return Z.join(`
`)}var KY=new JJ;function $E(J){UJ._getMatrix(KY,UJ.workingColorSpace,J);let Q=`mat3( ${KY.elements.map(($)=>$.toFixed(4))} )`;switch(UJ.getTransfer(J)){case r$:return[Q,"LinearTransferOETF"];case BJ:return[Q,"sRGBTransferOETF"];default:return o0("WebGLProgram: Unsupported color space: ",J),[Q,"LinearTransferOETF"]}}function WY(J,Q,$){let Z=J.getShaderParameter(Q,J.COMPILE_STATUS),W=(J.getShaderInfoLog(Q)||"").trim();if(Z&&W==="")return"";let Y=/ERROR: 0:(\d+)/.exec(W);if(Y){let X=parseInt(Y[1]);return $.toUpperCase()+`

`+W+`

`+QE(J.getShaderSource(Q),X)}else return W}function ZE(J,Q){let $=$E(Q);return[`vec4 ${J}( vec4 value ) {`,`\treturn ${$[1]}( vec4( ${$[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var KE={[X$]:"Linear",[H$]:"Reinhard",[U$]:"Cineon",[N$]:"ACESFilmic",[q$]:"AgX",[j7]:"Neutral",[E$]:"Custom"};function WE(J,Q){let $=KE[Q];if($===void 0)return o0("WebGLProgram: Unsupported toneMapping:",Q),"vec3 "+J+"( vec3 color ) { return LinearToneMapping( color ); }";return"vec3 "+J+"( vec3 color ) { return "+$+"ToneMapping( color ); }"}var GQ=new x;function YE(){UJ.getLuminanceCoefficients(GQ);let J=GQ.x.toFixed(4),Q=GQ.y.toFixed(4),$=GQ.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`\tconst vec3 weights = vec3( ${J}, ${Q}, ${$} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function XE(J){return[J.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",J.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(s7).join(`
`)}function HE(J){let Q=[];for(let $ in J){let Z=J[$];if(Z===!1)continue;Q.push("#define "+$+" "+Z)}return Q.join(`
`)}function UE(J,Q){let $={},Z=J.getProgramParameter(Q,J.ACTIVE_ATTRIBUTES);for(let K=0;K<Z;K++){let W=J.getActiveAttrib(Q,K),Y=W.name,X=1;if(W.type===J.FLOAT_MAT2)X=2;if(W.type===J.FLOAT_MAT3)X=3;if(W.type===J.FLOAT_MAT4)X=4;$[Y]={type:W.type,location:J.getAttribLocation(Q,Y),locationSize:X}}return $}function s7(J){return J!==""}function YY(J,Q){let $=Q.numSpotLightShadows+Q.numSpotLightMaps-Q.numSpotLightShadowsWithMaps;return J.replace(/NUM_SUN_LIGHTS/g,Q.numSunLights).replace(/NUM_DIR_LIGHTS/g,Q.numDirLights).replace(/NUM_SPOT_LIGHTS/g,Q.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,Q.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,$).replace(/NUM_RECT_AREA_LIGHTS/g,Q.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,Q.numPointLights).replace(/NUM_HEMI_LIGHTS/g,Q.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,Q.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,Q.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,Q.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,Q.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,Q.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,Q.numLightProbeGrids)}function XY(J,Q){return J.replace(/NUM_CLIPPING_PLANES/g,Q.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,Q.numClippingPlanes-Q.numClipIntersection)}var NE=/^[ \t]*#include +<([\w\d./]+)>/gm;function vZ(J){return J.replace(NE,EE)}function EE(J,Q){let $=KJ[Q];if($===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+Q+">");return vZ($)}var qE=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function HY(J){return J.replace(qE,FE)}function FE(J,Q,$,Z){let K="";for(let W=parseInt(Q);W<parseInt($);W++)K+=Z.replace(/\[\s*i\s*\]/g,"[ "+W+" ]").replace(/UNROLLED_LOOP_INDEX/g,W);return K}function UY(J){let Q=`precision ${J.precision} float;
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
#define LOW_PRECISION`;return Q}var DE={[w7]:"SHADOWMAP_TYPE_PCF",[e8]:"SHADOWMAP_TYPE_VSM"};function OE(J){return DE[J.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var RE={[$7]:"ENVMAP_MODE_REFRACTION"};function GE(J){if(J.envMap===!1)return"ENVMAP_MODE_REFLECTION";return RE[J.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ME={[HW]:"ENVMAP_BLENDING_MULTIPLY",[UW]:"ENVMAP_BLENDING_MIX",[NW]:"ENVMAP_BLENDING_ADD"};function LE(J){if(J.envMap===!1)return"ENVMAP_BLENDING_NONE";return ME[J.combine]||"ENVMAP_BLENDING_NONE"}function VE(J,Q,$,Z){let K=J.getContext(),W=$.defines,Y=$.vertexShader,X=$.fragmentShader,H=OE($),U=$.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",N=GE($),q=LE($),E=XE($),G=HE(W),O=K.createProgram(),_,M,F=$.glslVersion?"#version "+$.glslVersion+`
`:"";if($.isRawShaderMaterial){if(_=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,G].filter(s7).join(`
`),_.length>0)_+=`
`;if(M=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,G].filter(s7).join(`
`),M.length>0)M+=`
`}else _=[UY($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,G,$.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",$.batching?"#define USE_BATCHING":"",$.batchingColor?"#define USE_BATCHING_COLOR":"",$.instancing?"#define USE_INSTANCING":"",$.instancingColor?"#define USE_INSTANCING_COLOR":"",$.instancingMorph?"#define USE_INSTANCING_MORPH":"",$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.map?"#define USE_MAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+N:"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.displacementMap?"#define USE_DISPLACEMENTMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.mapUv?"#define MAP_UV "+$.mapUv:"",$.alphaMapUv?"#define ALPHAMAP_UV "+$.alphaMapUv:"",$.lightMapUv?"#define LIGHTMAP_UV "+$.lightMapUv:"",$.aoMapUv?"#define AOMAP_UV "+$.aoMapUv:"",$.emissiveMapUv?"#define EMISSIVEMAP_UV "+$.emissiveMapUv:"",$.bumpMapUv?"#define BUMPMAP_UV "+$.bumpMapUv:"",$.normalMapUv?"#define NORMALMAP_UV "+$.normalMapUv:"",$.displacementMapUv?"#define DISPLACEMENTMAP_UV "+$.displacementMapUv:"",$.metalnessMapUv?"#define METALNESSMAP_UV "+$.metalnessMapUv:"",$.roughnessMapUv?"#define ROUGHNESSMAP_UV "+$.roughnessMapUv:"",$.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+$.anisotropyMapUv:"",$.clearcoatMapUv?"#define CLEARCOATMAP_UV "+$.clearcoatMapUv:"",$.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+$.clearcoatNormalMapUv:"",$.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+$.clearcoatRoughnessMapUv:"",$.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+$.diffuseRoughnessMapUv:"",$.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+$.iridescenceMapUv:"",$.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+$.iridescenceThicknessMapUv:"",$.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+$.sheenColorMapUv:"",$.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+$.sheenRoughnessMapUv:"",$.specularMapUv?"#define SPECULARMAP_UV "+$.specularMapUv:"",$.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+$.specularColorMapUv:"",$.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+$.specularIntensityMapUv:"",$.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+$.transmissionMapUv:"",$.thicknessMapUv?"#define THICKNESSMAP_UV "+$.thicknessMapUv:"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexNormals?"#define HAS_NORMAL":"",$.vertexColors?"#define USE_COLOR":"",$.vertexAlphas?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.flatShading?"#define FLAT_SHADED":"",$.skinning?"#define USE_SKINNING":"",$.morphTargets?"#define USE_MORPHTARGETS":"",$.morphNormals&&$.flatShading===!1?"#define USE_MORPHNORMALS":"",$.morphColors?"#define USE_MORPHCOLORS":"",$.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+$.morphTextureStride:"",$.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+$.morphTargetsCount:"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+H:"",$.sizeAttenuation?"#define USE_SIZEATTENUATION":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(s7).join(`
`),M=[UY($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,G,$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",$.map?"#define USE_MAP":"",$.matcap?"#define USE_MATCAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+U:"",$.envMap?"#define "+N:"",$.envMap?"#define "+q:"",$.envMapPMREM?"#define ENVMAP_MAX_LOD "+$.envMapMaxLod+".0":"",$.envMapPMREM?"#define ENVMAP_SIZE "+$.envMapSize+".0":"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoat?"#define USE_CLEARCOAT":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",$.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",$.dispersion?"#define USE_DISPERSION":"",$.retroreflection?"#define USE_RETROREFLECTION":"",$.iridescence?"#define USE_IRIDESCENCE":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaTest?"#define USE_ALPHATEST":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.sheen?"#define USE_SHEEN":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexColors||$.instancingColor?"#define USE_COLOR":"",$.vertexAlphas||$.batchingColor?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.gradientMap?"#define USE_GRADIENTMAP":"",$.flatShading?"#define FLAT_SHADED":"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+H:"",$.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",$.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",$.toneMapping!==T9?"#define TONE_MAPPING":"",$.toneMapping!==T9?KJ.tonemapping_pars_fragment:"",$.toneMapping!==T9?WE("toneMapping",$.toneMapping):"",$.dithering?"#define DITHERING":"",$.opaque?"#define OPAQUE":"",KJ.colorspace_pars_fragment,ZE("linearToOutputTexel",$.outputColorSpace),YE(),$.useDepthPacking?"#define DEPTH_PACKING "+$.depthPacking:"",`
`].filter(s7).join(`
`);if(Y=vZ(Y),Y=YY(Y,$),Y=XY(Y,$),X=vZ(X),X=YY(X,$),X=XY(X,$),Y=HY(Y),X=HY(X),$.isRawShaderMaterial!==!0)F=`#version 300 es
`,_=[E,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,M=["#define varying in",$.glslVersion===QZ?"":"layout(location = 0) out highp vec4 pc_fragColor;",$.glslVersion===QZ?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+M;let L=F+_+Y,I=F+M+X,A=ZY(K,K.VERTEX_SHADER,L),C=ZY(K,K.FRAGMENT_SHADER,I);if(K.attachShader(O,A),K.attachShader(O,C),$.index0AttributeName!==void 0)K.bindAttribLocation(O,0,$.index0AttributeName);else if($.hasPositionAttribute===!0)K.bindAttribLocation(O,0,"position");K.linkProgram(O);function w(S){if(J.debug.checkShaderErrors){let B=K.getProgramInfoLog(O)||"",k=K.getShaderInfoLog(A)||"",v=K.getShaderInfoLog(C)||"",z=B.trim(),f=k.trim(),h=v.trim(),b=!0,Q0=!0;if(K.getProgramParameter(O,K.LINK_STATUS)===!1)if(b=!1,typeof J.debug.onShaderError==="function")J.debug.onShaderError(K,O,A,C);else{let c=WY(K,A,"vertex"),e=WY(K,C,"fragment");a0("WebGLProgram: Shader Error "+K.getError()+" - VALIDATE_STATUS "+K.getProgramParameter(O,K.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+z+`
`+c+`
`+e)}else if(z!=="")o0("WebGLProgram: Program Info Log:",z);else if(f===""||h==="")Q0=!1;if(Q0)S.diagnostics={runnable:b,programLog:z,vertexShader:{log:f,prefix:_},fragmentShader:{log:h,prefix:M}}}K.deleteShader(A),K.deleteShader(C),D=new i7(K,O),R=UE(K,O)}let D;this.getUniforms=function(){if(D===void 0)w(this);return D};let R;this.getAttributes=function(){if(R===void 0)w(this);return R};let V=$.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(V===!1)V=K.getProgramParameter(O,e5);return V},this.destroy=function(){Z.releaseStatesOfProgram(this),K.deleteProgram(O),this.program=void 0},this.type=$.shaderType,this.name=$.shaderName,this.id=JE++,this.cacheKey=Q,this.usedTimes=1,this.program=O,this.vertexShader=A,this.fragmentShader=C,this}var BE=0;class CY{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(J,Q,$){let Z=this._getShaderCacheForMaterial(J);if(Z.has(Q)===!1)Z.add(Q),Q.usedTimes++;if(Z.has($)===!1)Z.add($),$.usedTimes++;return this}remove(J){let Q=this.materialCache.get(J);for(let $ of Q)if($.usedTimes--,$.usedTimes===0)this.shaderCache.delete($.code);return this.materialCache.delete(J),this}getVertexShaderStage(J){return this._getShaderStage(J.vertexShader)}getFragmentShaderStage(J){return this._getShaderStage(J.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(J){let Q=this.materialCache,$=Q.get(J);if($===void 0)$=new Set,Q.set(J,$);return $}_getShaderStage(J){let Q=this.shaderCache,$=Q.get(J);if($===void 0)$=new kY(J),Q.set(J,$);return $}}class kY{constructor(J){this.id=BE++,this.code=J,this.usedTimes=0}}function IE(J){return J===_8||J===u6||J===l6}function _E(J,Q,$,Z,K,W){let Y=new s6,X=new CY,H=new Set,U=[],N=new Map,q=Z.logarithmicDepthBuffer,E={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function G(D){if(H.add(D),D===0)return"uv";return`uv${D}`}function O(D,R,V,S,B,k){let v=S.fog,z=B.geometry,f=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?S.environment:null,h=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap,b=Q.get(D.envMap||f,h),Q0=E[D.type],c=Z.precision;if(D.precision!==null){if(c=Z.getMaxPrecision(D.precision),c!==D.precision)o0("WebGLProgram.getParameters:",D.precision,"not supported, using",c,"instead.")}let e=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,N0=e!==void 0?e.length:0,I0=0;if(z.morphAttributes.position!==void 0)I0=1;if(z.morphAttributes.normal!==void 0)I0=2;if(z.morphAttributes.color!==void 0)I0=3;let s,l,W0,F0;if(Q0){let j0=v9[Q0];s=j0.vertexShader,l=j0.fragmentShader}else{s=D.vertexShader,l=D.fragmentShader;let j0=X.getVertexShaderStage(D),LJ=X.getFragmentShaderStage(D);X.update(D,j0,LJ),W0=j0.id,F0=LJ.id}let D0=J.getRenderTarget(),U0=J.state.buffers.depth.getReversed(),i=B.isInstancedMesh===!0,H0=B.isBatchedMesh===!0,a=!!D.map,O0=!!D.matcap,m=!!b,t=m&&b.isPMREMTexture===!0,$0=!!D.aoMap,E0=!!D.lightMap,R0=!!D.bumpMap&&D.wireframe===!1,_0=!!D.normalMap,T0=!!D.displacementMap,A0=!!D.emissiveMap,f0=!!D.metalnessMap,i0=!!D.roughnessMap,g=D.anisotropy>0,OJ=D.clearcoat>0,s0=D.diffuseRoughness>0,EJ=D.dispersion>0,G0=D.retroreflectivity>0,t0=D.iridescence>0,y0=D.sheen>0,m0=D.transmission>0,DJ=g&&!!D.anisotropyMap,j=OJ&&!!D.clearcoatMap,P=OJ&&!!D.clearcoatNormalMap,u=OJ&&!!D.clearcoatRoughnessMap,q0=s0&&!!D.diffuseRoughnessMap,Y0=t0&&!!D.iridescenceMap,M0=t0&&!!D.iridescenceThicknessMap,L0=y0&&!!D.sheenColorMap,r=y0&&!!D.sheenRoughnessMap,K0=!!D.specularMap,P0=!!D.specularColorMap,y=!!D.specularIntensityMap,Z0=m0&&!!D.transmissionMap,J0=m0&&!!D.thicknessMap,V0=!!D.gradientMap,B0=!!D.alphaMap,k0=D.alphaTest>0,c0=!!D.alphaHash,u0=!!D.extensions,S0=T9;if(D.toneMapped){if(D0===null||D0.isXRRenderTarget===!0)S0=J.toneMapping}let n0=t?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,ZJ={shaderID:Q0,shaderType:D.type,shaderName:D.name,vertexShader:s,fragmentShader:l,defines:D.defines,customVertexShaderID:W0,customFragmentShaderID:F0,isRawShaderMaterial:D.isRawShaderMaterial===!0,glslVersion:D.glslVersion,precision:c,batching:H0,batchingColor:H0&&B._colorsTexture!==null,instancing:i,instancingColor:i&&B.instanceColor!==null,instancingMorph:i&&B.morphTexture!==null,outputColorSpace:D0===null?J.outputColorSpace:D0.isXRRenderTarget===!0?D0.texture.colorSpace:UJ.workingColorSpace,alphaToCoverage:!!D.alphaToCoverage,map:a,matcap:O0,envMap:m,envMapMode:m&&b.mapping,envMapPMREM:t,envMapMaxLod:t?n0.length-1:null,envMapSize:t?n0[0].width:null,aoMap:$0,lightMap:E0,bumpMap:R0,normalMap:_0,displacementMap:T0,emissiveMap:A0,normalMapObjectSpace:_0&&D.normalMapType===VW,normalMapTangentSpace:_0&&D.normalMapType===o$,packedNormalMap:_0&&D.normalMapType===o$&&IE(D.normalMap.format),metalnessMap:f0,roughnessMap:i0,anisotropy:g,anisotropyMap:DJ,clearcoat:OJ,clearcoatMap:j,clearcoatNormalMap:P,clearcoatRoughnessMap:u,diffuseRoughness:s0,diffuseRoughnessMap:q0,dispersion:EJ,retroreflection:G0,iridescence:t0,iridescenceMap:Y0,iridescenceThicknessMap:M0,sheen:y0,sheenColorMap:L0,sheenRoughnessMap:r,specularMap:K0,specularColorMap:P0,specularIntensityMap:y,transmission:m0,transmissionMap:Z0,thicknessMap:J0,gradientMap:V0,opaque:D.transparent===!1&&D.blending===S7&&D.alphaToCoverage===!1,alphaMap:B0,alphaTest:k0,alphaHash:c0,combine:D.combine,mapUv:a&&G(D.map.channel),aoMapUv:$0&&G(D.aoMap.channel),lightMapUv:E0&&G(D.lightMap.channel),bumpMapUv:R0&&G(D.bumpMap.channel),normalMapUv:_0&&G(D.normalMap.channel),displacementMapUv:T0&&G(D.displacementMap.channel),emissiveMapUv:A0&&G(D.emissiveMap.channel),metalnessMapUv:f0&&G(D.metalnessMap.channel),roughnessMapUv:i0&&G(D.roughnessMap.channel),anisotropyMapUv:DJ&&G(D.anisotropyMap.channel),clearcoatMapUv:j&&G(D.clearcoatMap.channel),clearcoatNormalMapUv:P&&G(D.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:u&&G(D.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:q0&&G(D.diffuseRoughnessMap.channel),iridescenceMapUv:Y0&&G(D.iridescenceMap.channel),iridescenceThicknessMapUv:M0&&G(D.iridescenceThicknessMap.channel),sheenColorMapUv:L0&&G(D.sheenColorMap.channel),sheenRoughnessMapUv:r&&G(D.sheenRoughnessMap.channel),specularMapUv:K0&&G(D.specularMap.channel),specularColorMapUv:P0&&G(D.specularColorMap.channel),specularIntensityMapUv:y&&G(D.specularIntensityMap.channel),transmissionMapUv:Z0&&G(D.transmissionMap.channel),thicknessMapUv:J0&&G(D.thicknessMap.channel),alphaMapUv:B0&&G(D.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(_0||g),vertexNormals:!!z.attributes.normal,vertexColors:D.vertexColors,vertexAlphas:D.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!z.attributes.uv&&(a||B0),fog:!!v,useFog:D.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:D.wireframe===!1&&(D.flatShading===!0||z.attributes.normal===void 0&&_0===!1&&(D.isMeshLambertMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isMeshPhysicalMaterial)),sizeAttenuation:D.sizeAttenuation===!0,logarithmicDepthBuffer:q,reversedDepthBuffer:U0,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:N0,morphTextureStride:I0,numSunLights:R.sun.length,numDirLights:R.directional.length,numPointLights:R.point.length,numSpotLights:R.spot.length,numSpotLightMaps:R.spotLightMap.length,numRectAreaLights:R.rectArea.length,numHemiLights:R.hemi.length,numSunLightShadows:R.sunShadowMap.length,numDirLightShadows:R.directionalShadowMap.length,numPointLightShadows:R.pointShadowMap.length,numSpotLightShadows:R.spotShadowMap.length,numSpotLightShadowsWithMaps:R.numSpotLightShadowsWithMaps,numLightProbes:R.numLightProbes,numLightProbeGrids:k.filter((j0)=>j0.texture!==null).length,numClippingPlanes:W.numPlanes,numClipIntersection:W.numIntersection,dithering:D.dithering,shadowMapEnabled:J.shadowMap.enabled&&V.length>0,shadowMapType:J.shadowMap.type,toneMapping:S0,decodeVideoTexture:a&&D.map.isVideoTexture===!0&&UJ.getTransfer(D.map.colorSpace)===BJ,decodeVideoTextureEmissive:A0&&D.emissiveMap.isVideoTexture===!0&&UJ.getTransfer(D.emissiveMap.colorSpace)===BJ,premultipliedAlpha:D.premultipliedAlpha,doubleSided:D.side===_J,flipSided:D.side===rJ,useDepthPacking:D.depthPacking>=0,depthPacking:D.depthPacking||0,index0AttributeName:D.index0AttributeName,extensionClipCullDistance:u0&&D.extensions.clipCullDistance===!0&&$.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(u0&&D.extensions.multiDraw===!0||H0)&&$.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:$.has("KHR_parallel_shader_compile"),customProgramCacheKey:D.customProgramCacheKey()};return ZJ.vertexUv1s=H.has(1),ZJ.vertexUv2s=H.has(2),ZJ.vertexUv3s=H.has(3),H.clear(),ZJ}function _(D){let R=[];if(D.shaderID)R.push(D.shaderID);else R.push(D.customVertexShaderID),R.push(D.customFragmentShaderID);if(D.defines!==void 0)for(let V in D.defines)R.push(V),R.push(D.defines[V]);if(D.isRawShaderMaterial===!1)M(R,D),F(R,D),R.push(J.outputColorSpace);return R.push(D.customProgramCacheKey),R.join()}function M(D,R){D.push(R.precision),D.push(R.outputColorSpace),D.push(R.envMapMode),D.push(R.envMapPMREM),D.push(R.envMapMaxLod),D.push(R.envMapSize),D.push(R.mapUv),D.push(R.alphaMapUv),D.push(R.lightMapUv),D.push(R.aoMapUv),D.push(R.bumpMapUv),D.push(R.normalMapUv),D.push(R.displacementMapUv),D.push(R.emissiveMapUv),D.push(R.metalnessMapUv),D.push(R.roughnessMapUv),D.push(R.anisotropyMapUv),D.push(R.clearcoatMapUv),D.push(R.clearcoatNormalMapUv),D.push(R.clearcoatRoughnessMapUv),D.push(R.diffuseRoughnessMapUv),D.push(R.iridescenceMapUv),D.push(R.iridescenceThicknessMapUv),D.push(R.sheenColorMapUv),D.push(R.sheenRoughnessMapUv),D.push(R.specularMapUv),D.push(R.specularColorMapUv),D.push(R.specularIntensityMapUv),D.push(R.transmissionMapUv),D.push(R.thicknessMapUv),D.push(R.combine),D.push(R.fogExp2),D.push(R.sizeAttenuation),D.push(R.morphTargetsCount),D.push(R.numSunLights),D.push(R.numDirLights),D.push(R.numPointLights),D.push(R.numSpotLights),D.push(R.numSpotLightMaps),D.push(R.numHemiLights),D.push(R.numRectAreaLights),D.push(R.numSunLightShadows),D.push(R.numDirLightShadows),D.push(R.numPointLightShadows),D.push(R.numSpotLightShadows),D.push(R.numSpotLightShadowsWithMaps),D.push(R.numLightProbes),D.push(R.numLightProbeGrids),D.push(R.shadowMapType),D.push(R.toneMapping),D.push(R.numClippingPlanes),D.push(R.numClipIntersection),D.push(R.depthPacking)}function F(D,R){if(Y.disableAll(),R.instancing)Y.enable(0);if(R.instancingColor)Y.enable(1);if(R.instancingMorph)Y.enable(2);if(R.matcap)Y.enable(3);if(R.envMap)Y.enable(4);if(R.normalMapObjectSpace)Y.enable(5);if(R.normalMapTangentSpace)Y.enable(6);if(R.clearcoat)Y.enable(7);if(R.iridescence)Y.enable(8);if(R.alphaTest)Y.enable(9);if(R.vertexColors)Y.enable(10);if(R.vertexAlphas)Y.enable(11);if(R.vertexUv1s)Y.enable(12);if(R.vertexUv2s)Y.enable(13);if(R.vertexUv3s)Y.enable(14);if(R.vertexTangents)Y.enable(15);if(R.anisotropy)Y.enable(16);if(R.alphaHash)Y.enable(17);if(R.batching)Y.enable(18);if(R.dispersion)Y.enable(19);if(R.retroreflection)Y.enable(24);if(R.diffuseRoughness)Y.enable(25);if(R.batchingColor)Y.enable(20);if(R.gradientMap)Y.enable(21);if(R.packedNormalMap)Y.enable(22);if(R.vertexNormals)Y.enable(23);if(D.push(Y.mask),Y.disableAll(),R.fog)Y.enable(0);if(R.useFog)Y.enable(1);if(R.flatShading)Y.enable(2);if(R.logarithmicDepthBuffer)Y.enable(3);if(R.reversedDepthBuffer)Y.enable(4);if(R.skinning)Y.enable(5);if(R.morphTargets)Y.enable(6);if(R.morphNormals)Y.enable(7);if(R.morphColors)Y.enable(8);if(R.premultipliedAlpha)Y.enable(9);if(R.shadowMapEnabled)Y.enable(10);if(R.doubleSided)Y.enable(11);if(R.flipSided)Y.enable(12);if(R.useDepthPacking)Y.enable(13);if(R.dithering)Y.enable(14);if(R.transmission)Y.enable(15);if(R.sheen)Y.enable(16);if(R.opaque)Y.enable(17);if(R.pointsUvs)Y.enable(18);if(R.decodeVideoTexture)Y.enable(19);if(R.decodeVideoTextureEmissive)Y.enable(20);if(R.alphaToCoverage)Y.enable(21);if(R.numLightProbeGrids>0)Y.enable(22);if(R.hasPositionAttribute)Y.enable(23);D.push(Y.mask)}function L(D){let R=E[D.type],V;if(R){let S=v9[R];V=pW.clone(S.uniforms)}else V=D.uniforms;return V}function I(D,R){let V=N.get(R);if(V!==void 0)++V.usedTimes;else V=new VE(J,R,D,K),U.push(V),N.set(R,V);return V}function A(D){if(--D.usedTimes===0){let R=U.indexOf(D);U[R]=U[U.length-1],U.pop(),N.delete(D.cacheKey),D.destroy()}}function C(D){X.remove(D)}function w(){X.dispose()}return{getParameters:O,getProgramCacheKey:_,getUniforms:L,acquireProgram:I,releaseProgram:A,releaseShaderCache:C,programs:U,dispose:w}}function AE(){let J=new WeakMap;function Q(Y){return J.has(Y)}function $(Y){let X=J.get(Y);if(X===void 0)X={},J.set(Y,X);return X}function Z(Y){J.delete(Y)}function K(Y,X,H){J.get(Y)[X]=H}function W(){J=new WeakMap}return{has:Q,get:$,remove:Z,update:K,dispose:W}}function PE(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.material.id!==Q.material.id)return J.material.id-Q.material.id;else if(J.materialVariant!==Q.materialVariant)return J.materialVariant-Q.materialVariant;else if(J.z!==Q.z)return J.z-Q.z;else return J.id-Q.id}function NY(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.z!==Q.z)return Q.z-J.z;else return J.id-Q.id}function EY(){let J=[],Q=0,$=[],Z=[],K=[];function W(){Q=0,$.length=0,Z.length=0,K.length=0}function Y(E){let G=0;if(E.isInstancedMesh)G+=2;if(E.isSkinnedMesh)G+=1;return G}function X(E,G,O,_,M,F){let L=J[Q];if(L===void 0)L={id:E.id,object:E,geometry:G,material:O,materialVariant:Y(E),groupOrder:_,renderOrder:E.renderOrder,z:M,group:F},J[Q]=L;else L.id=E.id,L.object=E,L.geometry=G,L.material=O,L.materialVariant=Y(E),L.groupOrder=_,L.renderOrder=E.renderOrder,L.z=M,L.group=F;return Q++,L}function H(E,G,O,_,M,F,L){if(L.reversedDepth===!0)M=-M;let I=X(E,G,O,_,M,F);if(O.transmission>0)Z.push(I);else if(O.transparent===!0)K.push(I);else $.push(I)}function U(E,G,O,_,M,F){let L=X(E,G,O,_,M,F);if(O.transmission>0)Z.unshift(L);else if(O.transparent===!0)K.unshift(L);else $.unshift(L)}function N(E,G){if($.length>1)$.sort(E||PE);if(Z.length>1)Z.sort(G||NY);if(K.length>1)K.sort(G||NY)}function q(){for(let E=Q,G=J.length;E<G;E++){let O=J[E];if(O.id===null)break;O.id=null,O.object=null,O.geometry=null,O.material=null,O.group=null}}return{opaque:$,transmissive:Z,transparent:K,init:W,push:H,unshift:U,finish:q,sort:N}}function zE(){let J=new WeakMap;function Q(Z,K){let W=J.get(Z),Y;if(W===void 0)Y=new EY,J.set(Z,[Y]);else if(K>=W.length)Y=new EY,W.push(Y);else Y=W[K];return Y}function $(){J=new WeakMap}return{get:Q,dispose:$}}function CE(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={direction:new x,color:new l0};break;case"SpotLight":$={position:new x,direction:new x,color:new l0,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":$={position:new x,color:new l0,distance:0,decay:0};break;case"HemisphereLight":$={direction:new x,skyColor:new l0,groundColor:new l0};break;case"RectAreaLight":$={color:new l0,position:new x,halfWidth:new x,halfHeight:new x};break}return J[Q.id]=$,$}}}function kE(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"SunLight":case"DirectionalLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new X0};break;case"SpotLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new X0};break;case"PointLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new X0,shadowCameraNear:1,shadowCameraFar:1000};break}return J[Q.id]=$,$}}}var TE=0;function wE(J,Q){return(Q.castShadow?2:0)-(J.castShadow?2:0)+(Q.map?1:0)-(J.map?1:0)}function SE(J){let Q=new CE,$=kE(),Z={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let U=0;U<9;U++)Z.probe.push(new x);let K=new x,W=new GJ,Y=new GJ;function X(U){let N=0,q=0,E=0;for(let k=0;k<9;k++)Z.probe[k].set(0,0,0);let G=0,O=0,_=0,M=0,F=0,L=0,I=0,A=0,C=0,w=0,D=0,R=0,V=0,S=0;U.sort(wE);for(let k=0,v=U.length;k<v;k++){let z=U[k],f=z.color,h=z.intensity,b=z.distance,Q0=null;if(z.shadow&&z.shadow.map)if(z.shadow.map.texture.format===_8)Q0=z.shadow.map.texture;else Q0=z.shadow.map.depthTexture||z.shadow.map.texture;if(z.isAmbientLight)N+=f.r*h,q+=f.g*h,E+=f.b*h;else if(z.isLightProbe){for(let c=0;c<9;c++)Z.probe[c].addScaledVector(z.sh.coefficients[c],h);S++}else if(z.isSunLight){let c=Q.get(z);if(c.color.copy(z.color).multiplyScalar(z.intensity),z.castShadow){let e=z.shadow,N0=$.get(z);N0.shadowIntensity=e.intensity,N0.shadowBias=e.bias,N0.shadowNormalBias=e.normalBias,N0.shadowRadius=e.radius,N0.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),Z.sunShadow[O]=N0,Z.sunShadowMap[O]=Q0;let I0=e.getViewportCount();for(let s=0;s<I0;s++)Z.sunShadowMatrix[_+s]=e.getMatrix(s),Z.sunShadowCascade[_+s]=e._cascadeData[s];_+=I0,O++}Z.sun[G]=c,G++}else if(z.isDirectionalLight){let c=Q.get(z);if(c.color.copy(z.color).multiplyScalar(z.intensity),z.castShadow){let e=z.shadow,N0=$.get(z);N0.shadowIntensity=e.intensity,N0.shadowBias=e.bias,N0.shadowNormalBias=e.normalBias,N0.shadowRadius=e.radius,N0.shadowMapSize=e.mapSize,Z.directionalShadow[M]=N0,Z.directionalShadowMap[M]=Q0,Z.directionalShadowMatrix[M]=z.shadow.matrix,C++}Z.directional[M]=c,M++}else if(z.isSpotLight){let c=Q.get(z);c.position.setFromMatrixPosition(z.matrixWorld),c.color.copy(f).multiplyScalar(h),c.distance=b,c.coneCos=Math.cos(z.angle),c.penumbraCos=Math.cos(z.angle*(1-z.penumbra)),c.decay=z.decay,Z.spot[L]=c;let e=z.shadow;if(z.map){if(Z.spotLightMap[R]=z.map,R++,e.updateMatrices(z),z.castShadow)V++}if(Z.spotLightMatrix[L]=e.matrix,z.castShadow){let N0=$.get(z);N0.shadowIntensity=e.intensity,N0.shadowBias=e.bias,N0.shadowNormalBias=e.normalBias,N0.shadowRadius=e.radius,N0.shadowMapSize=e.mapSize,Z.spotShadow[L]=N0,Z.spotShadowMap[L]=Q0,D++}L++}else if(z.isRectAreaLight){let c=Q.get(z);c.color.copy(f).multiplyScalar(h),c.halfWidth.set(z.width*0.5,0,0),c.halfHeight.set(0,z.height*0.5,0),Z.rectArea[I]=c,I++}else if(z.isPointLight){let c=Q.get(z);if(c.color.copy(z.color).multiplyScalar(z.intensity),c.distance=z.distance,c.decay=z.decay,z.castShadow){let e=z.shadow,N0=$.get(z);N0.shadowIntensity=e.intensity,N0.shadowBias=e.bias,N0.shadowNormalBias=e.normalBias,N0.shadowRadius=e.radius,N0.shadowMapSize=e.mapSize,N0.shadowCameraNear=e.camera.near,N0.shadowCameraFar=e.camera.far,Z.pointShadow[F]=N0,Z.pointShadowMap[F]=Q0,Z.pointShadowMatrix[F]=z.shadow.matrix,w++}Z.point[F]=c,F++}else if(z.isHemisphereLight){let c=Q.get(z);c.skyColor.copy(z.color).multiplyScalar(h),c.groundColor.copy(z.groundColor).multiplyScalar(h),Z.hemi[A]=c,A++}}if(I>0)if(J.has("OES_texture_float_linear")===!0)Z.rectAreaLTC1=w0.LTC_FLOAT_1,Z.rectAreaLTC2=w0.LTC_FLOAT_2;else Z.rectAreaLTC1=w0.LTC_HALF_1,Z.rectAreaLTC2=w0.LTC_HALF_2;Z.ambient[0]=N,Z.ambient[1]=q,Z.ambient[2]=E;let B=Z.hash;if(B.sunLength!==G||B.directionalLength!==M||B.pointLength!==F||B.spotLength!==L||B.rectAreaLength!==I||B.hemiLength!==A||B.numSunShadows!==O||B.numDirectionalShadows!==C||B.numPointShadows!==w||B.numSpotShadows!==D||B.numSpotMaps!==R||B.numLightProbes!==S)Z.sun.length=G,Z.directional.length=M,Z.spot.length=L,Z.rectArea.length=I,Z.point.length=F,Z.hemi.length=A,Z.sunShadow.length=O,Z.sunShadowMap.length=O,Z.sunShadowMatrix.length=_,Z.sunShadowCascade.length=_,Z.directionalShadow.length=C,Z.directionalShadowMap.length=C,Z.directionalShadowMatrix.length=C,Z.pointShadow.length=w,Z.pointShadowMap.length=w,Z.pointShadowMatrix.length=w,Z.spotShadow.length=D,Z.spotShadowMap.length=D,Z.spotLightMatrix.length=D+R-V,Z.spotLightMap.length=R,Z.numSpotLightShadowsWithMaps=V,Z.numLightProbes=S,B.sunLength=G,B.directionalLength=M,B.pointLength=F,B.spotLength=L,B.rectAreaLength=I,B.hemiLength=A,B.numSunShadows=O,B.numDirectionalShadows=C,B.numPointShadows=w,B.numSpotShadows=D,B.numSpotMaps=R,B.numLightProbes=S,Z.version=TE++}function H(U,N){let q=0,E=0,G=0,O=0,_=0,M=0,F=N.matrixWorldInverse;for(let L=0,I=U.length;L<I;L++){let A=U[L];if(A.isSunLight){let C=Z.sun[q];C.direction.setFromMatrixPosition(A.matrixWorld),C.direction.transformDirection(F),q++}else if(A.isDirectionalLight){let C=Z.directional[E];C.direction.setFromMatrixPosition(A.matrixWorld),K.setFromMatrixPosition(A.target.matrixWorld),C.direction.sub(K),C.direction.transformDirection(F),E++}else if(A.isSpotLight){let C=Z.spot[O];C.position.setFromMatrixPosition(A.matrixWorld),C.position.applyMatrix4(F),C.direction.setFromMatrixPosition(A.matrixWorld),K.setFromMatrixPosition(A.target.matrixWorld),C.direction.sub(K),C.direction.transformDirection(F),O++}else if(A.isRectAreaLight){let C=Z.rectArea[_];C.position.setFromMatrixPosition(A.matrixWorld),C.position.applyMatrix4(F),Y.identity(),W.copy(A.matrixWorld),W.premultiply(F),Y.extractRotation(W),C.halfWidth.set(A.width*0.5,0,0),C.halfHeight.set(0,A.height*0.5,0),C.halfWidth.applyMatrix4(Y),C.halfHeight.applyMatrix4(Y),_++}else if(A.isPointLight){let C=Z.point[G];C.position.setFromMatrixPosition(A.matrixWorld),C.position.applyMatrix4(F),G++}else if(A.isHemisphereLight){let C=Z.hemi[M];C.direction.setFromMatrixPosition(A.matrixWorld),C.direction.transformDirection(F),M++}}}return{setup:X,setupView:H,state:Z}}function qY(J){let Q=new SE(J),$=[],Z=[],K=[];function W(q){N.camera=q,$.length=0,Z.length=0,K.length=0}function Y(q){if(q.isLightProbeGrid)K.push(q);else $.push(q)}function X(q){Z.push(q)}function H(){Q.setup($),K.sort((q,E)=>q.priority-E.priority||q.id-E.id)}function U(q){Q.setupView($,q)}let N={lightsArray:$,shadowsArray:Z,lightProbeGridArray:K,camera:null,lights:Q,transmissionRenderTarget:{},textureUnits:0};return{init:W,state:N,setupLights:H,setupLightsView:U,pushLight:Y,pushShadow:X}}function jE(J){let Q=new WeakMap;function $(K,W=0){let Y=Q.get(K),X;if(Y===void 0)X=new qY(J),Q.set(K,[X]);else if(W>=Y.length)X=new qY(J),Y.push(X);else X=Y[W];return X}function Z(){Q=new WeakMap}return{get:$,dispose:Z}}var vE=`void main() {
\tgl_Position = vec4( position, 1.0 );
}`,fE=`uniform sampler2D shadow_pass;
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
}`,bE=[new x(1,0,0),new x(-1,0,0),new x(0,1,0),new x(0,-1,0),new x(0,0,1),new x(0,0,-1)],yE=[new x(0,-1,0),new x(0,-1,0),new x(0,0,1),new x(0,0,-1),new x(0,-1,0),new x(0,-1,0)],FY=new GJ,n7=new x,jZ=new x;function hE(J,Q,$){let Z=new L8,K=new X0,W=new X0,Y=new CJ,X=new OZ,H=new RZ,U={},N=$.maxTextureSize,q={[J7]:rJ,[rJ]:J7,[_J]:_J},E=new i9({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new X0},radius:{value:4}},vertexShader:vE,fragmentShader:fE}),G=E.clone();G.defines.HORIZONTAL_PASS=1;let O=new kJ;O.setAttribute("position",new V9(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let _=new AJ(O,E),M=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=w7;let F=this.type;this.render=function(w,D,R){if(M.enabled===!1)return;if(M.autoUpdate===!1&&M.needsUpdate===!1)return;if(w.length===0)return;if(this.type===v6)o0("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=w7;let V=J.getRenderTarget(),S=J.getActiveCubeFace(),B=J.getActiveMipmapLevel(),k=J.state;if(k.setBlending(B8),k.buffers.depth.getReversed()===!0)k.buffers.color.setClear(0,0,0,0);else k.buffers.color.setClear(1,1,1,1);k.buffers.depth.setTest(!0),k.setScissorTest(!1);let v=F!==this.type;if(v)D.traverse(function(z){if(z.material)if(Array.isArray(z.material))z.material.forEach((f)=>f.needsUpdate=!0);else z.material.needsUpdate=!0});for(let z=0,f=w.length;z<f;z++){let h=w[z],b=h.shadow;if(b===void 0){o0("WebGLShadowMap:",h,"has no shadow.");continue}if(b.autoUpdate===!1&&b.needsUpdate===!1)continue;K.copy(b.mapSize);let Q0=b.getFrameExtents();if(K.multiply(Q0),W.copy(b.mapSize),K.x>N||K.y>N){if(K.x>N)W.x=Math.floor(N/Q0.x),K.x=W.x*Q0.x,b.mapSize.x=W.x;if(K.y>N)W.y=Math.floor(N/Q0.y),K.y=W.y*Q0.y,b.mapSize.y=W.y}let c=J.state.buffers.depth.getReversed();if(b.camera._reversedDepth=c,b.map===null||v===!0){if(b.map!==null){if(b.map.depthTexture!==null)b.map.depthTexture.dispose(),b.map.depthTexture=null;b.map.dispose()}if(this.type===e8){if(h.isPointLight){o0("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}b.map=new q9(K.x,K.y,{format:_8,type:w9,minFilter:E9,magFilter:E9,generateMipmaps:!1}),b.map.texture.name=h.name+".shadowMap",b.map.depthTexture=new U8(K.x,K.y,l9),b.map.depthTexture.name=h.name+".shadowMapDepth",b.map.depthTexture.format=Z7,b.map.depthTexture.compareFunction=null,b.map.depthTexture.minFilter=Z8,b.map.depthTexture.magFilter=Z8}else{if(h.isPointLight)b.map=new MQ(K.x),b.map.depthTexture=new QQ(K.x,W8);else b.map=new q9(K.x,K.y),b.map.depthTexture=new U8(K.x,K.y,W8);if(b.map.depthTexture.name=h.name+".shadowMap",b.map.depthTexture.format=Z7,this.type===w7)b.map.depthTexture.compareFunction=c?e$:t$,b.map.depthTexture.minFilter=E9,b.map.depthTexture.magFilter=E9;else b.map.depthTexture.compareFunction=null,b.map.depthTexture.minFilter=Z8,b.map.depthTexture.magFilter=Z8}b.camera.updateProjectionMatrix()}if(b.map.isWebGLCubeRenderTarget!==!0&&(b.map.width!==K.x||b.map.height!==K.y))b.map.setSize(K.x,K.y);let e=b.map.isWebGLCubeRenderTarget?6:b.getViewportCount();if(h.isPointLight!==!0)b.updateMatrices(h,R);let N0=(b.camera.layers.mask&4294967294)!==0?b.camera.layers:R.layers;for(let I0=0;I0<e;I0++){let s=b.getCamera(I0);if(h.isPointLight){let{camera:l,matrix:W0}=b,F0=h.distance||l.far;if(F0!==l.far)l.far=F0,l.updateProjectionMatrix();n7.setFromMatrixPosition(h.matrixWorld),l.position.copy(n7),jZ.copy(l.position),jZ.add(bE[I0]),l.up.copy(yE[I0]),l.lookAt(jZ),l.updateMatrixWorld(),W0.makeTranslation(-n7.x,-n7.y,-n7.z),FY.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse),b._frustum.setFromProjectionMatrix(FY,l.coordinateSystem,l.reversedDepth)}if(b.map.isWebGLCubeRenderTarget)J.setRenderTarget(b.map,I0),J.clear();else{if(I0===0)J.setRenderTarget(b.map),J.clear();let l=b.getViewport(I0);Y.set(W.x*l.x,W.y*l.y,W.x*l.z,W.y*l.w),k.viewport(Y)}Z=b.getFrustum(I0),A(D,R,s,h,N0,this.type)}if(b.isPointLightShadow!==!0&&this.type===e8)L(b,R);b.needsUpdate=!1}F=this.type,M.needsUpdate=!1,J.setRenderTarget(V,S,B)};function L(w,D){let R=Q.update(_);if(E.defines.VSM_SAMPLES!==w.blurSamples)E.defines.VSM_SAMPLES=w.blurSamples,G.defines.VSM_SAMPLES=w.blurSamples,E.needsUpdate=!0,G.needsUpdate=!0;if(w.mapPass===null)w.mapPass=new q9(K.x,K.y,{format:_8,type:w9});else if(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)w.mapPass.setSize(w.map.width,w.map.height);E.uniforms.shadow_pass.value=w.map.depthTexture,E.uniforms.resolution.value.set(w.map.width,w.map.height),E.uniforms.radius.value=w.radius,J.setRenderTarget(w.mapPass),J.clear(),J.renderBufferDirect(D,null,R,E,_,null),G.uniforms.shadow_pass.value=w.mapPass.texture,G.uniforms.resolution.value.set(w.map.width,w.map.height),G.uniforms.radius.value=w.radius,J.setRenderTarget(w.map),J.clear(),J.renderBufferDirect(D,null,R,G,_,null)}function I(w,D,R,V){let S=null,B=R.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(B!==void 0)S=B;else if(S=R.isPointLight===!0?H:X,J.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0||D.alphaToCoverage===!0){let k=S.uuid,v=D.uuid,z=U[k];if(z===void 0)z={},U[k]=z;let f=z[v];if(f===void 0)f=S.clone(),z[v]=f,D.addEventListener("dispose",C);S=f}if(S.visible=D.visible,S.wireframe=D.wireframe,V===e8)S.side=D.shadowSide!==null?D.shadowSide:D.side;else S.side=D.shadowSide!==null?D.shadowSide:q[D.side];if(S.alphaMap=D.alphaMap,S.alphaTest=D.alphaToCoverage===!0?0.5:D.alphaTest,S.map=D.map,S.clipShadows=D.clipShadows,S.clippingPlanes=D.clippingPlanes,S.clipIntersection=D.clipIntersection,S.displacementMap=D.displacementMap,S.displacementScale=D.displacementScale,S.displacementBias=D.displacementBias,S.wireframeLinewidth=D.wireframeLinewidth,S.linewidth=D.linewidth,R.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let k=J.properties.get(S);k.light=R}return S}function A(w,D,R,V,S,B){if(w.visible===!1)return;if(w.layers.test(S)&&(w.isMesh||w.isLine||w.isPoints)){if((w.castShadow||w.receiveShadow&&B===e8)&&(!w.frustumCulled||w.intersectsFrustum(Z))){w.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,w.matrixWorld);let z=Q.update(w),f=w.material;if(Array.isArray(f)){let h=z.groups;for(let b=0,Q0=h.length;b<Q0;b++){let c=h[b],e=f[c.materialIndex];if(e&&e.visible){let N0=I(w,e,V,B);w.onBeforeShadow(J,w,D,R,z,N0,c),J.renderBufferDirect(R,null,z,N0,w,c),w.onAfterShadow(J,w,D,R,z,N0,c)}}}else if(f.visible){let h=I(w,f,V,B);w.onBeforeShadow(J,w,D,R,z,h,null),J.renderBufferDirect(R,null,z,h,w,null),w.onAfterShadow(J,w,D,R,z,h,null)}}}let v=w.children;for(let z=0,f=v.length;z<f;z++)A(v[z],D,R,V,S,B)}function C(w){w.target.removeEventListener("dispose",C);for(let R in U){let V=U[R],S=w.target.uuid;if(S in V)V[S].dispose(),delete V[S]}}}function xE(J,Q){function $(){let y=!1,Z0=new CJ,J0=null,V0=new CJ(0,0,0,0);return{setMask:function(B0){if(J0!==B0&&!y)J.colorMask(B0,B0,B0,B0),J0=B0},setLocked:function(B0){y=B0},setClear:function(B0,k0,c0,u0,S0){if(S0===!0)B0*=u0,k0*=u0,c0*=u0;if(Z0.set(B0,k0,c0,u0),V0.equals(Z0)===!1)J.clearColor(B0,k0,c0,u0),V0.copy(Z0)},reset:function(){y=!1,J0=null,V0.set(-1,0,0,0)}}}function Z(){let y=!1,Z0=!1,J0=null,V0=null,B0=null;return{setReversed:function(k0){if(Z0!==k0){let c0=Q.get("EXT_clip_control");if(k0)c0.clipControlEXT(c0.LOWER_LEFT_EXT,c0.ZERO_TO_ONE_EXT);else c0.clipControlEXT(c0.LOWER_LEFT_EXT,c0.NEGATIVE_ONE_TO_ONE_EXT);Z0=k0;let u0=B0;B0=null,this.setClear(u0)}},getReversed:function(){return Z0},setTest:function(k0){if(k0)U0(J.DEPTH_TEST);else i(J.DEPTH_TEST)},setMask:function(k0){if(J0!==k0&&!y)J.depthMask(k0),J0=k0},setFunc:function(k0){if(Z0)k0=TW[k0];if(V0!==k0){switch(k0){case QW:J.depthFunc(J.NEVER);break;case $W:J.depthFunc(J.ALWAYS);break;case ZW:J.depthFunc(J.LESS);break;case Y$:J.depthFunc(J.LEQUAL);break;case KW:J.depthFunc(J.EQUAL);break;case WW:J.depthFunc(J.GEQUAL);break;case YW:J.depthFunc(J.GREATER);break;case XW:J.depthFunc(J.NOTEQUAL);break;default:J.depthFunc(J.LEQUAL)}V0=k0}},setLocked:function(k0){y=k0},setClear:function(k0){if(B0!==k0){if(B0=k0,Z0)k0=1-k0;J.clearDepth(k0)}},reset:function(){y=!1,J0=null,V0=null,B0=null,Z0=!1}}}function K(){let y=!1,Z0=null,J0=null,V0=null,B0=null,k0=null,c0=null,u0=null,S0=null;return{setTest:function(n0){if(!y)if(n0)U0(J.STENCIL_TEST);else i(J.STENCIL_TEST)},setMask:function(n0){if(Z0!==n0&&!y)J.stencilMask(n0),Z0=n0},setFunc:function(n0,ZJ,j0){if(J0!==n0||V0!==ZJ||B0!==j0)J.stencilFunc(n0,ZJ,j0),J0=n0,V0=ZJ,B0=j0},setOp:function(n0,ZJ,j0){if(k0!==n0||c0!==ZJ||u0!==j0)J.stencilOp(n0,ZJ,j0),k0=n0,c0=ZJ,u0=j0},setLocked:function(n0){y=n0},setClear:function(n0){if(S0!==n0)J.clearStencil(n0),S0=n0},reset:function(){y=!1,Z0=null,J0=null,V0=null,B0=null,k0=null,c0=null,u0=null,S0=null}}}let W=new $,Y=new Z,X=new K,H={},U=new WeakMap,N={},q={},E={},G=new WeakMap,O=[],_=null,M=!1,F=null,L=null,I=null,A=null,C=null,w=null,D=null,R=new l0(0,0,0),V=0,S=!1,B=null,k=null,v=null,z=null,f=null,h=J.getParameter(J.MAX_COMBINED_TEXTURE_IMAGE_UNITS),b=!1,Q0=0,c=J.getParameter(J.VERSION);if(c.indexOf("WebGL")!==-1)Q0=parseFloat(/^WebGL (\d)/.exec(c)[1]),b=Q0>=1;else if(c.indexOf("OpenGL ES")!==-1)Q0=parseFloat(/^OpenGL ES (\d)/.exec(c)[1]),b=Q0>=2;let e=null,N0={},I0=J.getParameter(J.SCISSOR_BOX),s=J.getParameter(J.VIEWPORT),l=new CJ().fromArray(I0),W0=new CJ().fromArray(s);function F0(y,Z0,J0,V0){let B0=new Uint8Array(4),k0=J.createTexture();J.bindTexture(y,k0),J.texParameteri(y,J.TEXTURE_MIN_FILTER,J.NEAREST),J.texParameteri(y,J.TEXTURE_MAG_FILTER,J.NEAREST);for(let c0=0;c0<J0;c0++)if(y===J.TEXTURE_3D||y===J.TEXTURE_2D_ARRAY)J.texImage3D(Z0,0,J.RGBA,1,1,V0,0,J.RGBA,J.UNSIGNED_BYTE,B0);else J.texImage2D(Z0+c0,0,J.RGBA,1,1,0,J.RGBA,J.UNSIGNED_BYTE,B0);return k0}let D0={};D0[J.TEXTURE_2D]=F0(J.TEXTURE_2D,J.TEXTURE_2D,1),D0[J.TEXTURE_CUBE_MAP]=F0(J.TEXTURE_CUBE_MAP,J.TEXTURE_CUBE_MAP_POSITIVE_X,6),D0[J.TEXTURE_2D_ARRAY]=F0(J.TEXTURE_2D_ARRAY,J.TEXTURE_2D_ARRAY,1,1),D0[J.TEXTURE_3D]=F0(J.TEXTURE_3D,J.TEXTURE_3D,1,1),W.setClear(0,0,0,1),Y.setClear(1),X.setClear(0),U0(J.DEPTH_TEST),Y.setFunc(Y$),R0(!1),_0($$),U0(J.CULL_FACE),$0(B8);function U0(y){if(N[y]!==!0)J.enable(y),N[y]=!0}function i(y){if(N[y]!==!1)J.disable(y),N[y]=!1}function H0(y,Z0){if(E[y]!==Z0){if(J.bindFramebuffer(y,Z0),E[y]=Z0,y===J.DRAW_FRAMEBUFFER)E[J.FRAMEBUFFER]=Z0;if(y===J.FRAMEBUFFER)E[J.DRAW_FRAMEBUFFER]=Z0;return!0}return!1}function a(y,Z0){let J0=O,V0=!1;if(y){if(J0=G.get(Z0),J0===void 0)J0=[],G.set(Z0,J0);let B0=y.textures;if(J0.length!==B0.length||J0[0]!==J.COLOR_ATTACHMENT0){for(let k0=0,c0=B0.length;k0<c0;k0++)J0[k0]=J.COLOR_ATTACHMENT0+k0;J0.length=B0.length,V0=!0}}else if(J0[0]!==J.BACK)J0[0]=J.BACK,V0=!0;if(V0)J.drawBuffers(J0)}function O0(y){if(_!==y)return J.useProgram(y),_=y,!0;return!1}let m={[Q7]:J.FUNC_ADD,[yK]:J.FUNC_SUBTRACT,[hK]:J.FUNC_REVERSE_SUBTRACT};m[xK]=J.MIN,m[gK]=J.MAX;let t={[pK]:J.ZERO,[mK]:J.ONE,[uK]:J.SRC_COLOR,[dK]:J.SRC_ALPHA,[aK]:J.SRC_ALPHA_SATURATE,[iK]:J.DST_COLOR,[nK]:J.DST_ALPHA,[lK]:J.ONE_MINUS_SRC_COLOR,[cK]:J.ONE_MINUS_SRC_ALPHA,[oK]:J.ONE_MINUS_DST_COLOR,[sK]:J.ONE_MINUS_DST_ALPHA,[rK]:J.CONSTANT_COLOR,[tK]:J.ONE_MINUS_CONSTANT_COLOR,[eK]:J.CONSTANT_ALPHA,[JW]:J.ONE_MINUS_CONSTANT_ALPHA};function $0(y,Z0,J0,V0,B0,k0,c0,u0,S0,n0){if(y===B8){if(M===!0)i(J.BLEND),M=!1;return}if(M===!1)U0(J.BLEND),M=!0;if(y!==bK){if(y!==F||n0!==S){if(L!==Q7||C!==Q7)J.blendEquation(J.FUNC_ADD),L=Q7,C=Q7;if(n0)switch(y){case S7:J.blendFuncSeparate(J.ONE,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case Z$:J.blendFunc(J.ONE,J.ONE);break;case K$:J.blendFuncSeparate(J.ZERO,J.ONE_MINUS_SRC_COLOR,J.ZERO,J.ONE);break;case W$:J.blendFuncSeparate(J.DST_COLOR,J.ONE_MINUS_SRC_ALPHA,J.ZERO,J.ONE);break;default:a0("WebGLState: Invalid blending: ",y);break}else switch(y){case S7:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case Z$:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE,J.ONE,J.ONE);break;case K$:a0("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case W$:a0("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:a0("WebGLState: Invalid blending: ",y);break}I=null,A=null,w=null,D=null,R.set(0,0,0),V=0,F=y,S=n0}return}if(B0=B0||Z0,k0=k0||J0,c0=c0||V0,Z0!==L||B0!==C)J.blendEquationSeparate(m[Z0],m[B0]),L=Z0,C=B0;if(J0!==I||V0!==A||k0!==w||c0!==D)J.blendFuncSeparate(t[J0],t[V0],t[k0],t[c0]),I=J0,A=V0,w=k0,D=c0;if(u0.equals(R)===!1||S0!==V)J.blendColor(u0.r,u0.g,u0.b,S0),R.copy(u0),V=S0;F=y,S=!1}function E0(y,Z0){y.side===_J?i(J.CULL_FACE):U0(J.CULL_FACE);let J0=y.side===rJ;if(Z0)J0=!J0;R0(J0),y.blending===S7&&y.transparent===!1?$0(B8):$0(y.blending,y.blendEquation,y.blendSrc,y.blendDst,y.blendEquationAlpha,y.blendSrcAlpha,y.blendDstAlpha,y.blendColor,y.blendAlpha,y.premultipliedAlpha),Y.setFunc(y.depthFunc),Y.setTest(y.depthTest),Y.setMask(y.depthWrite),W.setMask(y.colorWrite);let V0=y.stencilWrite;if(X.setTest(V0),V0)X.setMask(y.stencilWriteMask),X.setFunc(y.stencilFunc,y.stencilRef,y.stencilFuncMask),X.setOp(y.stencilFail,y.stencilZFail,y.stencilZPass);A0(y.polygonOffset,y.polygonOffsetFactor,y.polygonOffsetUnits),y.alphaToCoverage===!0?U0(J.SAMPLE_ALPHA_TO_COVERAGE):i(J.SAMPLE_ALPHA_TO_COVERAGE)}function R0(y){if(B!==y){if(y)J.frontFace(J.CW);else J.frontFace(J.CCW);B=y}}function _0(y){if(y!==vK){if(U0(J.CULL_FACE),y!==k)if(y===$$)J.cullFace(J.BACK);else if(y===fK)J.cullFace(J.FRONT);else J.cullFace(J.FRONT_AND_BACK)}else i(J.CULL_FACE);k=y}function T0(y){if(y!==v){if(b)J.lineWidth(y);v=y}}function A0(y,Z0,J0){if(y){if(U0(J.POLYGON_OFFSET_FILL),z!==Z0||f!==J0){if(z=Z0,f=J0,Y.getReversed())Z0=-Z0,J0=-J0;J.polygonOffset(Z0,J0)}}else i(J.POLYGON_OFFSET_FILL)}function f0(y){if(y)U0(J.SCISSOR_TEST);else i(J.SCISSOR_TEST)}function i0(y){if(y===void 0)y=J.TEXTURE0+h-1;if(e!==y)J.activeTexture(y),e=y}function g(y,Z0,J0){if(J0===void 0)if(e===null)J0=J.TEXTURE0+h-1;else J0=e;let V0=N0[J0];if(V0===void 0)V0={type:void 0,texture:void 0},N0[J0]=V0;if(V0.type!==y||V0.texture!==Z0){if(e!==J0)J.activeTexture(J0),e=J0;J.bindTexture(y,Z0||D0[y]),V0.type=y,V0.texture=Z0}}function OJ(){let y=N0[e];if(y!==void 0&&y.type!==void 0)J.bindTexture(y.type,null),y.type=void 0,y.texture=void 0}function s0(){try{J.compressedTexImage2D(...arguments)}catch(y){a0("WebGLState:",y)}}function EJ(){try{J.compressedTexImage3D(...arguments)}catch(y){a0("WebGLState:",y)}}function G0(){try{J.texSubImage2D(...arguments)}catch(y){a0("WebGLState:",y)}}function t0(){try{J.texSubImage3D(...arguments)}catch(y){a0("WebGLState:",y)}}function y0(){try{J.compressedTexSubImage2D(...arguments)}catch(y){a0("WebGLState:",y)}}function m0(){try{J.compressedTexSubImage3D(...arguments)}catch(y){a0("WebGLState:",y)}}function DJ(){try{J.texStorage2D(...arguments)}catch(y){a0("WebGLState:",y)}}function j(){try{J.texStorage3D(...arguments)}catch(y){a0("WebGLState:",y)}}function P(){try{J.texImage2D(...arguments)}catch(y){a0("WebGLState:",y)}}function u(){try{J.texImage3D(...arguments)}catch(y){a0("WebGLState:",y)}}function q0(y){if(q[y]!==void 0)return q[y];else return J.getParameter(y)}function Y0(y,Z0){if(q[y]!==Z0)J.pixelStorei(y,Z0),q[y]=Z0}function M0(y){if(l.equals(y)===!1)J.scissor(y.x,y.y,y.z,y.w),l.copy(y)}function L0(y){if(W0.equals(y)===!1)J.viewport(y.x,y.y,y.z,y.w),W0.copy(y)}function r(y,Z0){let J0=U.get(Z0);if(J0===void 0)J0=new WeakMap,U.set(Z0,J0);let V0=J0.get(y);if(V0===void 0)V0=J.getUniformBlockIndex(Z0,y.name),J.uniformBlockBinding(Z0,V0,V0),J0.set(y,V0)}function K0(y,Z0,J0){let B0=U.get(Z0).get(y);if(H[B0]!==J0)J.bindBufferBase(J.UNIFORM_BUFFER,B0,J0),H[B0]=J0}function P0(){J.disable(J.BLEND),J.disable(J.CULL_FACE),J.disable(J.DEPTH_TEST),J.disable(J.POLYGON_OFFSET_FILL),J.disable(J.SCISSOR_TEST),J.disable(J.STENCIL_TEST),J.disable(J.SAMPLE_ALPHA_TO_COVERAGE),J.blendEquation(J.FUNC_ADD),J.blendFunc(J.ONE,J.ZERO),J.blendFuncSeparate(J.ONE,J.ZERO,J.ONE,J.ZERO),J.blendColor(0,0,0,0),J.colorMask(!0,!0,!0,!0),J.clearColor(0,0,0,0),J.depthMask(!0),J.depthFunc(J.LESS),Y.setReversed(!1),J.clearDepth(1),J.stencilMask(4294967295),J.stencilFunc(J.ALWAYS,0,4294967295),J.stencilOp(J.KEEP,J.KEEP,J.KEEP),J.clearStencil(0),J.cullFace(J.BACK),J.frontFace(J.CCW),J.polygonOffset(0,0),J.activeTexture(J.TEXTURE0),J.bindFramebuffer(J.FRAMEBUFFER,null),J.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),J.bindFramebuffer(J.READ_FRAMEBUFFER,null),J.useProgram(null),J.lineWidth(1),J.scissor(0,0,J.canvas.width,J.canvas.height),J.viewport(0,0,J.canvas.width,J.canvas.height),J.pixelStorei(J.PACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_ALIGNMENT,4),J.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,!1),J.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),J.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,J.BROWSER_DEFAULT_WEBGL),J.pixelStorei(J.PACK_ROW_LENGTH,0),J.pixelStorei(J.PACK_SKIP_PIXELS,0),J.pixelStorei(J.PACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_ROW_LENGTH,0),J.pixelStorei(J.UNPACK_IMAGE_HEIGHT,0),J.pixelStorei(J.UNPACK_SKIP_PIXELS,0),J.pixelStorei(J.UNPACK_SKIP_ROWS,0),J.pixelStorei(J.UNPACK_SKIP_IMAGES,0),N={},q={},e=null,N0={},E={},H={},G=new WeakMap,O=[],_=null,M=!1,F=null,L=null,I=null,A=null,C=null,w=null,D=null,R=new l0(0,0,0),V=0,S=!1,B=null,k=null,v=null,z=null,f=null,l.set(0,0,J.canvas.width,J.canvas.height),W0.set(0,0,J.canvas.width,J.canvas.height),W.reset(),Y.reset(),X.reset()}return{buffers:{color:W,depth:Y,stencil:X},enable:U0,disable:i,bindFramebuffer:H0,drawBuffers:a,useProgram:O0,setBlending:$0,setMaterial:E0,setFlipSided:R0,setCullFace:_0,setLineWidth:T0,setPolygonOffset:A0,setScissorTest:f0,activeTexture:i0,bindTexture:g,unbindTexture:OJ,compressedTexImage2D:s0,compressedTexImage3D:EJ,texImage2D:P,texImage3D:u,pixelStorei:Y0,getParameter:q0,updateUBOMapping:r,uniformBlockBinding:K0,texStorage2D:DJ,texStorage3D:j,texSubImage2D:G0,texSubImage3D:t0,compressedTexSubImage2D:y0,compressedTexSubImage3D:m0,scissor:M0,viewport:L0,reset:P0}}function gE(J,Q,$,Z,K,W,Y){let X=Q.has("WEBGL_multisampled_render_to_texture")?Q.get("WEBGL_multisampled_render_to_texture"):null,H=typeof navigator==="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),U=new X0,N=new WeakMap,q=new Set,E,G=new WeakMap,O=new Set,_=new FinalizationRegistry((j)=>O.delete(j)),M=!1;try{M=typeof OffscreenCanvas!=="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(j){}function F(j,P){return M?new OffscreenCanvas(j,P):A7("canvas")}function L(j,P,u){let q0=1,Y0=DJ(j);if(Y0.width>u||Y0.height>u)q0=u/Math.max(Y0.width,Y0.height);if(q0<1)if(typeof HTMLImageElement!=="undefined"&&j instanceof HTMLImageElement||typeof HTMLCanvasElement!=="undefined"&&j instanceof HTMLCanvasElement||typeof ImageBitmap!=="undefined"&&j instanceof ImageBitmap||typeof VideoFrame!=="undefined"&&j instanceof VideoFrame){let M0=Math.floor(q0*Y0.width),L0=Math.floor(q0*Y0.height);if(E===void 0)E=F(M0,L0);let r=P?F(M0,L0):E;return r.width=M0,r.height=L0,r.getContext("2d").drawImage(j,0,0,M0,L0),o0("WebGLRenderer: Texture has been resized from ("+Y0.width+"x"+Y0.height+") to ("+M0+"x"+L0+")."),r}else{if("data"in j)o0("WebGLRenderer: Image in DataTexture is too big ("+Y0.width+"x"+Y0.height+").");return j}return j}function I(j){return j.generateMipmaps}function A(j){J.generateMipmap(j)}function C(j){if(j.isWebGLCubeRenderTarget)return J.TEXTURE_CUBE_MAP;if(j.isWebGL3DRenderTarget)return J.TEXTURE_3D;if(j.isWebGLArrayRenderTarget||j.isCompressedArrayTexture)return J.TEXTURE_2D_ARRAY;return J.TEXTURE_2D}function w(j,P,u,q0,Y0,M0=!1){if(j!==null){if(J[j]!==void 0)return J[j];o0("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+j+"'")}let L0;if(q0){if(L0=Q.get("EXT_texture_norm16"),!L0)o0("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let r=P;if(P===J.RED){if(u===J.FLOAT)r=J.R32F;if(u===J.HALF_FLOAT)r=J.R16F;if(u===J.UNSIGNED_BYTE)r=J.R8;if(u===J.UNSIGNED_SHORT&&L0)r=L0.R16_EXT;if(u===J.SHORT&&L0)r=L0.R16_SNORM_EXT}if(P===J.RED_INTEGER){if(u===J.UNSIGNED_BYTE)r=J.R8UI;if(u===J.UNSIGNED_SHORT)r=J.R16UI;if(u===J.UNSIGNED_INT)r=J.R32UI;if(u===J.BYTE)r=J.R8I;if(u===J.SHORT)r=J.R16I;if(u===J.INT)r=J.R32I}if(P===J.RG){if(u===J.FLOAT)r=J.RG32F;if(u===J.HALF_FLOAT)r=J.RG16F;if(u===J.UNSIGNED_BYTE)r=J.RG8;if(u===J.UNSIGNED_SHORT&&L0)r=L0.RG16_EXT;if(u===J.SHORT&&L0)r=L0.RG16_SNORM_EXT}if(P===J.RG_INTEGER){if(u===J.UNSIGNED_BYTE)r=J.RG8UI;if(u===J.UNSIGNED_SHORT)r=J.RG16UI;if(u===J.UNSIGNED_INT)r=J.RG32UI;if(u===J.BYTE)r=J.RG8I;if(u===J.SHORT)r=J.RG16I;if(u===J.INT)r=J.RG32I}if(P===J.RGB_INTEGER){if(u===J.UNSIGNED_BYTE)r=J.RGB8UI;if(u===J.UNSIGNED_SHORT)r=J.RGB16UI;if(u===J.UNSIGNED_INT)r=J.RGB32UI;if(u===J.BYTE)r=J.RGB8I;if(u===J.SHORT)r=J.RGB16I;if(u===J.INT)r=J.RGB32I}if(P===J.RGBA_INTEGER){if(u===J.UNSIGNED_BYTE)r=J.RGBA8UI;if(u===J.UNSIGNED_SHORT)r=J.RGBA16UI;if(u===J.UNSIGNED_INT)r=J.RGBA32UI;if(u===J.BYTE)r=J.RGBA8I;if(u===J.SHORT)r=J.RGBA16I;if(u===J.INT)r=J.RGBA32I}if(P===J.RGB){if(u===J.UNSIGNED_SHORT&&L0)r=L0.RGB16_EXT;if(u===J.SHORT&&L0)r=L0.RGB16_SNORM_EXT;if(u===J.UNSIGNED_INT_5_9_9_9_REV)r=J.RGB9_E5;if(u===J.UNSIGNED_INT_10F_11F_11F_REV)r=J.R11F_G11F_B10F}if(P===J.RGBA){let K0=M0?r$:UJ.getTransfer(Y0);if(u===J.FLOAT)r=J.RGBA32F;if(u===J.HALF_FLOAT)r=J.RGBA16F;if(u===J.UNSIGNED_BYTE)r=K0===BJ?J.SRGB8_ALPHA8:J.RGBA8;if(u===J.UNSIGNED_SHORT&&L0)r=L0.RGBA16_EXT;if(u===J.SHORT&&L0)r=L0.RGBA16_SNORM_EXT;if(u===J.UNSIGNED_SHORT_4_4_4_4)r=J.RGBA4;if(u===J.UNSIGNED_SHORT_5_5_5_1)r=J.RGB5_A1}if(r===J.R16F||r===J.R32F||r===J.RG16F||r===J.RG32F||r===J.RGBA16F||r===J.RGBA32F)Q.get("EXT_color_buffer_float");return r}function D(j,P){let u;if(j){if(P===null||P===W8||P===I8)u=J.DEPTH24_STENCIL8;else if(P===l9)u=J.DEPTH32F_STENCIL8;else if(P===y7)u=J.DEPTH24_STENCIL8,o0("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(P===null||P===W8||P===I8)u=J.DEPTH_COMPONENT24;else if(P===l9)u=J.DEPTH_COMPONENT32F;else if(P===y7)u=J.DEPTH_COMPONENT16;return u}function R(j,P){if(I(j)===!0||j.isFramebufferTexture&&j.minFilter!==Z8&&j.minFilter!==E9)return Math.log2(Math.max(P.width,P.height))+1;else if(j.mipmaps.length>0)return j.mipmaps.length;else if(j.isCompressedTexture&&Array.isArray(j.image))return P.mipmaps.length;else return 1}function V(j){let P=new WeakRef(j);Z.get(j).__ref=P,O.add(P),_.register(j,P,P)}function S(j){let P=Z.get(j).__ref;if(P===void 0)return;O.delete(P),_.unregister(P)}function B(j){v(j.target)}function k(j){z(j.target)}function v(j){if(j.removeEventListener("dispose",B),S(j),h(j),j.isVideoTexture)N.delete(j);if(j.isHTMLTexture)q.delete(j)}function z(j){j.removeEventListener("dispose",k),S(j),Q0(j)}function f(){for(let j of O){let P=j.deref();if(P===void 0)continue;if(P.isRenderTarget===!0)z(P);else v(P)}O.clear(),q.clear()}function h(j){let P=Z.get(j);if(P.__webglInit===void 0)return;let u=j.source,q0=G.get(u);if(q0){let Y0=q0[P.__cacheKey];if(Y0.usedTimes--,Y0.usedTimes===0)b(j);if(Object.keys(q0).length===0)G.delete(u)}Z.remove(j)}function b(j){let P=Z.get(j);J.deleteTexture(P.__webglTexture);let u=j.source,q0=G.get(u);delete q0[P.__cacheKey],Y.memory.textures--}function Q0(j){let P=Z.get(j);if(P.__depthDisposeCallback)P.__depthDisposeCallback();let u=j.depthTexture;if(u&&u.renderTarget===j)v(u);if(j.isWebGLCubeRenderTarget)for(let Y0=0;Y0<6;Y0++){if(Array.isArray(P.__webglFramebuffer[Y0]))for(let M0=0;M0<P.__webglFramebuffer[Y0].length;M0++)J.deleteFramebuffer(P.__webglFramebuffer[Y0][M0]);else J.deleteFramebuffer(P.__webglFramebuffer[Y0]);if(P.__webglDepthbuffer)J.deleteRenderbuffer(P.__webglDepthbuffer[Y0])}else{if(Array.isArray(P.__webglFramebuffer))for(let Y0=0;Y0<P.__webglFramebuffer.length;Y0++)J.deleteFramebuffer(P.__webglFramebuffer[Y0]);else J.deleteFramebuffer(P.__webglFramebuffer);if(P.__webglDepthbuffer)J.deleteRenderbuffer(P.__webglDepthbuffer);if(P.__webglMultisampledFramebuffer)J.deleteFramebuffer(P.__webglMultisampledFramebuffer);if(P.__webglColorRenderbuffer){for(let Y0=0;Y0<P.__webglColorRenderbuffer.length;Y0++)if(P.__webglColorRenderbuffer[Y0])J.deleteRenderbuffer(P.__webglColorRenderbuffer[Y0])}if(P.__webglDepthRenderbuffer)J.deleteRenderbuffer(P.__webglDepthRenderbuffer)}let q0=j.textures;for(let Y0=0,M0=q0.length;Y0<M0;Y0++){let L0=Z.get(q0[Y0]);if(L0.__webglTexture)J.deleteTexture(L0.__webglTexture),Y.memory.textures--;Z.remove(q0[Y0])}Z.remove(j)}let c=0;function e(){c=0}function N0(){return c}function I0(j){c=j}function s(){let j=c;if(j>=K.maxTextures)o0("WebGLTextures: Trying to use "+(j+1)+" texture units while this GPU supports only "+K.maxTextures);return c+=1,j}function l(j){let P=[];return P.push(j.wrapS),P.push(j.wrapT),P.push(j.wrapR||0),P.push(j.magFilter),P.push(j.minFilter),P.push(j.anisotropy),P.push(j.internalFormat),P.push(j.format),P.push(j.type),P.push(j.generateMipmaps),P.push(j.mipmapsAutoUpdate),P.push(j.premultiplyAlpha),P.push(j.flipY),P.push(j.unpackAlignment),P.push(j.colorSpace),P.join()}function W0(j,P){let u=Z.get(j);if(j.isVideoTexture)y0(j);if(j.isRenderTargetTexture===!1&&j.isExternalTexture!==!0&&j.version>0&&u.__version!==j.version){let q0=j.image;if(q0===null)o0("WebGLRenderer: Texture marked for update but no image data found.");else if(q0.complete===!1)o0("WebGLRenderer: Texture marked for update but image is incomplete");else{E0(u,j,P);return}}else if(j.isExternalTexture)u.__webglTexture=j.sourceTexture?j.sourceTexture:null;$.bindTexture(J.TEXTURE_2D,u.__webglTexture,J.TEXTURE0+P)}function F0(j,P){let u=Z.get(j);if(j.isRenderTargetTexture===!1&&j.version>0&&u.__version!==j.version){E0(u,j,P);return}else if(j.isExternalTexture)u.__webglTexture=j.sourceTexture?j.sourceTexture:null;$.bindTexture(J.TEXTURE_2D_ARRAY,u.__webglTexture,J.TEXTURE0+P)}function D0(j,P){let u=Z.get(j);if(j.isRenderTargetTexture===!1&&j.version>0&&u.__version!==j.version){E0(u,j,P);return}$.bindTexture(J.TEXTURE_3D,u.__webglTexture,J.TEXTURE0+P)}function U0(j,P){let u=Z.get(j);if(j.version>0&&u.__version!==j.version){R0(u,j,P);return}$.bindTexture(J.TEXTURE_CUBE_MAP,u.__webglTexture,J.TEXTURE0+P)}let i={[f7]:J.REPEAT,[y6]:J.CLAMP_TO_EDGE,[EW]:J.MIRRORED_REPEAT},H0={[Z8]:J.NEAREST,[qW]:J.NEAREST_MIPMAP_NEAREST,[b7]:J.NEAREST_MIPMAP_LINEAR,[E9]:J.LINEAR,[h6]:J.LINEAR_MIPMAP_NEAREST,[K8]:J.LINEAR_MIPMAP_LINEAR},a={[BW]:J.NEVER,[JZ]:J.ALWAYS,[IW]:J.LESS,[t$]:J.LEQUAL,[_W]:J.EQUAL,[e$]:J.GEQUAL,[AW]:J.GREATER,[PW]:J.NOTEQUAL};function O0(j,P){if(P.type===l9&&Q.has("OES_texture_float_linear")===!1&&(P.magFilter===E9||P.magFilter===h6||P.magFilter===b7||P.magFilter===K8||P.minFilter===E9||P.minFilter===h6||P.minFilter===b7||P.minFilter===K8))o0("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");if(J.texParameteri(j,J.TEXTURE_WRAP_S,i[P.wrapS]),J.texParameteri(j,J.TEXTURE_WRAP_T,i[P.wrapT]),j===J.TEXTURE_3D||j===J.TEXTURE_2D_ARRAY)J.texParameteri(j,J.TEXTURE_WRAP_R,i[P.wrapR]);if(J.texParameteri(j,J.TEXTURE_MAG_FILTER,H0[P.magFilter]),J.texParameteri(j,J.TEXTURE_MIN_FILTER,H0[P.minFilter]),P.compareFunction)J.texParameteri(j,J.TEXTURE_COMPARE_MODE,J.COMPARE_REF_TO_TEXTURE),J.texParameteri(j,J.TEXTURE_COMPARE_FUNC,a[P.compareFunction]);if(Q.has("EXT_texture_filter_anisotropic")===!0){if(P.magFilter===Z8)return;if(P.minFilter!==b7&&P.minFilter!==K8)return;if(P.type===l9&&Q.has("OES_texture_float_linear")===!1)return;if(P.anisotropy>1||Z.get(P).__currentAnisotropy){let u=Q.get("EXT_texture_filter_anisotropic");J.texParameterf(j,u.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(P.anisotropy,K.getMaxAnisotropy())),Z.get(P).__currentAnisotropy=P.anisotropy}}}function m(j,P){let u=!1;if(j.__webglInit===void 0)j.__webglInit=!0,P.addEventListener("dispose",B),V(P);let q0=P.source,Y0=G.get(q0);if(Y0===void 0)Y0={},G.set(q0,Y0);let M0=l(P);if(M0!==j.__cacheKey){if(Y0[M0]===void 0)Y0[M0]={texture:J.createTexture(),usedTimes:0},Y.memory.textures++,u=!0;Y0[M0].usedTimes++;let L0=Y0[j.__cacheKey];if(L0!==void 0){if(Y0[j.__cacheKey].usedTimes--,L0.usedTimes===0)b(P)}j.__cacheKey=M0,j.__webglTexture=Y0[M0].texture}return u}function t(j,P,u){return Math.floor(Math.floor(j/u)/P)}function $0(j,P,u,q0){let M0=j.updateRanges;if(M0.length===0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,P.width,P.height,u,q0,P.data);else{M0.sort((y,Z0)=>y.start-Z0.start);let L0=0;for(let y=1;y<M0.length;y++){let Z0=M0[L0],J0=M0[y],V0=Z0.start+Z0.count,B0=t(J0.start,P.width,4),k0=t(Z0.start,P.width,4);if(J0.start<=V0+1&&B0===k0&&t(J0.start+J0.count-1,P.width,4)===B0)Z0.count=Math.max(Z0.count,J0.start+J0.count-Z0.start);else++L0,M0[L0]=J0}M0.length=L0+1;let r=$.getParameter(J.UNPACK_ROW_LENGTH),K0=$.getParameter(J.UNPACK_SKIP_PIXELS),P0=$.getParameter(J.UNPACK_SKIP_ROWS);$.pixelStorei(J.UNPACK_ROW_LENGTH,P.width);for(let y=0,Z0=M0.length;y<Z0;y++){let J0=M0[y],V0=Math.floor(J0.start/4),B0=Math.ceil(J0.count/4),k0=V0%P.width,c0=Math.floor(V0/P.width),u0=B0,S0=1;$.pixelStorei(J.UNPACK_SKIP_PIXELS,k0),$.pixelStorei(J.UNPACK_SKIP_ROWS,c0),$.texSubImage2D(J.TEXTURE_2D,0,k0,c0,u0,1,u,q0,P.data)}j.clearUpdateRanges(),$.pixelStorei(J.UNPACK_ROW_LENGTH,r),$.pixelStorei(J.UNPACK_SKIP_PIXELS,K0),$.pixelStorei(J.UNPACK_SKIP_ROWS,P0)}}function E0(j,P,u){let q0=J.TEXTURE_2D;if(P.isDataArrayTexture||P.isCompressedArrayTexture)q0=J.TEXTURE_2D_ARRAY;if(P.isData3DTexture)q0=J.TEXTURE_3D;let Y0=m(j,P),M0=P.source;$.bindTexture(q0,j.__webglTexture,J.TEXTURE0+u);let L0=Z.get(M0);if(M0.version!==L0.__version||Y0===!0){if($.activeTexture(J.TEXTURE0+u),(typeof ImageBitmap!=="undefined"&&P.image instanceof ImageBitmap)===!1){let S0=UJ.getPrimaries(UJ.workingColorSpace),n0=P.colorSpace===A8?null:UJ.getPrimaries(P.colorSpace),ZJ=P.colorSpace===A8||S0===n0?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,P.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,ZJ)}$.pixelStorei(J.UNPACK_ALIGNMENT,P.unpackAlignment);let K0=L(P.image,!1,K.maxTextureSize);K0=m0(P,K0);let P0=W.convert(P.format,P.colorSpace),y=W.convert(P.type),Z0=w(P.internalFormat,P0,y,P.normalized,P.colorSpace,P.isVideoTexture);O0(q0,P);let J0,V0=P.mipmaps,B0=P.isVideoTexture!==!0,k0=L0.__version===void 0||Y0===!0,c0=M0.dataReady,u0=R(P,K0);if(P.isDepthTexture){if(Z0=D(P.format===Y8,P.type),k0)if(B0)$.texStorage2D(J.TEXTURE_2D,1,Z0,K0.width,K0.height);else $.texImage2D(J.TEXTURE_2D,0,Z0,K0.width,K0.height,0,P0,y,null)}else if(P.isDataTexture)if(V0.length>0){if(B0&&k0)$.texStorage2D(J.TEXTURE_2D,u0,Z0,V0[0].width,V0[0].height);for(let S0=0,n0=V0.length;S0<n0;S0++)if(J0=V0[S0],B0){if(c0)$.texSubImage2D(J.TEXTURE_2D,S0,0,0,J0.width,J0.height,P0,y,J0.data)}else $.texImage2D(J.TEXTURE_2D,S0,Z0,J0.width,J0.height,0,P0,y,J0.data);P.generateMipmaps=!1}else if(B0){if(k0)$.texStorage2D(J.TEXTURE_2D,u0,Z0,K0.width,K0.height);if(c0)$0(P,K0,P0,y)}else $.texImage2D(J.TEXTURE_2D,0,Z0,K0.width,K0.height,0,P0,y,K0.data);else if(P.isCompressedTexture)if(P.isCompressedArrayTexture){if(B0&&k0)$.texStorage3D(J.TEXTURE_2D_ARRAY,u0,Z0,V0[0].width,V0[0].height,K0.depth);for(let S0=0,n0=V0.length;S0<n0;S0++)if(J0=V0[S0],P.format!==d9)if(P0!==null)if(B0){if(c0)if(P.layerUpdates.size>0){let ZJ=wZ(J0.width,J0.height,P.format,P.type);for(let j0 of P.layerUpdates){let LJ=J0.data.subarray(j0*ZJ/J0.data.BYTES_PER_ELEMENT,(j0+1)*ZJ/J0.data.BYTES_PER_ELEMENT);$.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,S0,0,0,j0,J0.width,J0.height,1,P0,LJ)}}else $.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,S0,0,0,0,J0.width,J0.height,K0.depth,P0,J0.data)}else $.compressedTexImage3D(J.TEXTURE_2D_ARRAY,S0,Z0,J0.width,J0.height,K0.depth,0,J0.data,0,0);else o0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(B0){if(c0)$.texSubImage3D(J.TEXTURE_2D_ARRAY,S0,0,0,0,J0.width,J0.height,K0.depth,P0,y,J0.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,S0,Z0,J0.width,J0.height,K0.depth,0,P0,y,J0.data);if(P.layerUpdates.size>0)P.clearLayerUpdates()}else{if(B0&&k0)$.texStorage2D(J.TEXTURE_2D,u0,Z0,V0[0].width,V0[0].height);for(let S0=0,n0=V0.length;S0<n0;S0++)if(J0=V0[S0],P.format!==d9)if(P0!==null)if(B0){if(c0)$.compressedTexSubImage2D(J.TEXTURE_2D,S0,0,0,J0.width,J0.height,P0,J0.data)}else $.compressedTexImage2D(J.TEXTURE_2D,S0,Z0,J0.width,J0.height,0,J0.data);else o0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(B0){if(c0)$.texSubImage2D(J.TEXTURE_2D,S0,0,0,J0.width,J0.height,P0,y,J0.data)}else $.texImage2D(J.TEXTURE_2D,S0,Z0,J0.width,J0.height,0,P0,y,J0.data)}else if(P.isDataArrayTexture)if(B0){if(k0)$.texStorage3D(J.TEXTURE_2D_ARRAY,u0,Z0,K0.width,K0.height,K0.depth);if(c0)if(P.layerUpdates.size>0){let S0=wZ(K0.width,K0.height,P.format,P.type);for(let n0 of P.layerUpdates){let ZJ=K0.data.subarray(n0*S0/K0.data.BYTES_PER_ELEMENT,(n0+1)*S0/K0.data.BYTES_PER_ELEMENT);$.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,n0,K0.width,K0.height,1,P0,y,ZJ)}P.clearLayerUpdates()}else $.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,0,K0.width,K0.height,K0.depth,P0,y,K0.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,0,Z0,K0.width,K0.height,K0.depth,0,P0,y,K0.data);else if(P.isData3DTexture)if(B0){if(k0)$.texStorage3D(J.TEXTURE_3D,u0,Z0,K0.width,K0.height,K0.depth);if(c0)$.texSubImage3D(J.TEXTURE_3D,0,0,0,0,K0.width,K0.height,K0.depth,P0,y,K0.data)}else $.texImage3D(J.TEXTURE_3D,0,Z0,K0.width,K0.height,K0.depth,0,P0,y,K0.data);else if(P.isFramebufferTexture){if(k0)if(B0)$.texStorage2D(J.TEXTURE_2D,u0,Z0,K0.width,K0.height);else{let{width:S0,height:n0}=K0;for(let ZJ=0;ZJ<u0;ZJ++)$.texImage2D(J.TEXTURE_2D,ZJ,Z0,S0,n0,0,P0,y,null),S0>>=1,n0>>=1}}else if(P.isHTMLTexture){if("texElementImage2D"in J){let S0=J.canvas;if(!S0.hasAttribute("layoutsubtree"))S0.setAttribute("layoutsubtree","true");if(K0.parentNode!==S0){S0.appendChild(K0),q.add(P),S0.onpaint=(n0)=>{let ZJ=n0.changedElements;for(let j0 of q)if(ZJ.includes(j0.image))j0.needsUpdate=!0},S0.requestPaint();return}if(J.texElementImage2D.length===3)J.texElementImage2D(J.TEXTURE_2D,J.RGBA8,K0);else{let{RGBA:ZJ,RGBA:j0,UNSIGNED_BYTE:LJ}=J;J.texElementImage2D(J.TEXTURE_2D,0,ZJ,j0,LJ,K0)}J.texParameteri(J.TEXTURE_2D,J.TEXTURE_MIN_FILTER,J.LINEAR),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_S,J.CLAMP_TO_EDGE),J.texParameteri(J.TEXTURE_2D,J.TEXTURE_WRAP_T,J.CLAMP_TO_EDGE)}}else if(V0.length>0){if(B0&&k0){let S0=DJ(V0[0]);$.texStorage2D(J.TEXTURE_2D,u0,Z0,S0.width,S0.height)}for(let S0=0,n0=V0.length;S0<n0;S0++)if(J0=V0[S0],B0){if(c0)$.texSubImage2D(J.TEXTURE_2D,S0,0,0,P0,y,J0)}else $.texImage2D(J.TEXTURE_2D,S0,Z0,P0,y,J0);P.generateMipmaps=!1}else if(B0){if(k0){let S0=DJ(K0);$.texStorage2D(J.TEXTURE_2D,u0,Z0,S0.width,S0.height)}if(c0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,P0,y,K0)}else $.texImage2D(J.TEXTURE_2D,0,Z0,P0,y,K0);if(I(P)&&P.mipmapsAutoUpdate===!0)A(q0);if(L0.__version=M0.version,P.onUpdate)P.onUpdate(P)}j.__version=P.version}function R0(j,P,u){if(P.image.length!==6)return;let q0=m(j,P),Y0=P.source;$.bindTexture(J.TEXTURE_CUBE_MAP,j.__webglTexture,J.TEXTURE0+u);let M0=Z.get(Y0);if(Y0.version!==M0.__version||q0===!0){$.activeTexture(J.TEXTURE0+u);let L0=UJ.getPrimaries(UJ.workingColorSpace),r=P.colorSpace===A8?null:UJ.getPrimaries(P.colorSpace),K0=P.colorSpace===A8||L0===r?J.NONE:J.BROWSER_DEFAULT_WEBGL;$.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,P.flipY),$.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),$.pixelStorei(J.UNPACK_ALIGNMENT,P.unpackAlignment),$.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,K0);let P0=P.isCompressedTexture||P.image[0].isCompressedTexture,y=P.image[0]&&P.image[0].isDataTexture,Z0=[];for(let j0=0;j0<6;j0++){if(!P0&&!y)Z0[j0]=L(P.image[j0],!0,K.maxCubemapSize);else Z0[j0]=y?P.image[j0].image:P.image[j0];Z0[j0]=m0(P,Z0[j0])}let J0=Z0[0],V0=W.convert(P.format,P.colorSpace),B0=W.convert(P.type),k0=w(P.internalFormat,V0,B0,P.normalized,P.colorSpace),c0=P.isVideoTexture!==!0,u0=M0.__version===void 0||q0===!0,S0=Y0.dataReady,n0=R(P,J0);O0(J.TEXTURE_CUBE_MAP,P);let ZJ;if(P.isDepthTexture){if(k0=D(P.format===Y8,P.type),u0)if(c0)$.texStorage2D(J.TEXTURE_CUBE_MAP,1,k0,J0.width,J0.height);else for(let j0=0;j0<6;j0++)$.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,0,k0,J0.width,J0.height,0,V0,B0,null)}else if(P0){if(c0&&u0)$.texStorage2D(J.TEXTURE_CUBE_MAP,n0,k0,J0.width,J0.height);for(let j0=0;j0<6;j0++){ZJ=Z0[j0].mipmaps;for(let LJ=0;LJ<ZJ.length;LJ++){let pJ=ZJ[LJ];if(P.format!==d9)if(V0!==null)if(c0){if(S0)$.compressedTexSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ,0,0,pJ.width,pJ.height,V0,pJ.data)}else $.compressedTexImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ,k0,pJ.width,pJ.height,0,pJ.data);else o0("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(c0){if(S0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ,0,0,pJ.width,pJ.height,V0,B0,pJ.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ,k0,pJ.width,pJ.height,0,V0,B0,pJ.data)}}}else{if(ZJ=P.mipmaps,c0&&u0){if(ZJ.length>0)n0++;let j0=DJ(Z0[0]);$.texStorage2D(J.TEXTURE_CUBE_MAP,n0,k0,j0.width,j0.height)}for(let j0=0;j0<6;j0++)if(y){if(c0){if(S0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,0,0,0,Z0[j0].width,Z0[j0].height,V0,B0,Z0[j0].data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,0,k0,Z0[j0].width,Z0[j0].height,0,V0,B0,Z0[j0].data);for(let LJ=0;LJ<ZJ.length;LJ++){let b9=ZJ[LJ].image[j0].image;if(c0){if(S0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ+1,0,0,b9.width,b9.height,V0,B0,b9.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ+1,k0,b9.width,b9.height,0,V0,B0,b9.data)}}else{if(c0){if(S0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,0,0,0,V0,B0,Z0[j0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,0,k0,V0,B0,Z0[j0]);for(let LJ=0;LJ<ZJ.length;LJ++){let pJ=ZJ[LJ];if(c0){if(S0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ+1,0,0,V0,B0,pJ.image[j0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+j0,LJ+1,k0,V0,B0,pJ.image[j0])}}}if(I(P)&&P.mipmapsAutoUpdate===!0)A(J.TEXTURE_CUBE_MAP);if(M0.__version=Y0.version,P.onUpdate)P.onUpdate(P)}j.__version=P.version}function _0(j,P,u,q0,Y0,M0){let L0=W.convert(u.format,u.colorSpace),r=W.convert(u.type),K0=w(u.internalFormat,L0,r,u.normalized,u.colorSpace),P0=Z.get(P),y=Z.get(u);if(y.__renderTarget=P,!P0.__hasExternalTextures){let Z0=Math.max(1,P.width>>M0),J0=Math.max(1,P.height>>M0);if(Y0===J.TEXTURE_3D||Y0===J.TEXTURE_2D_ARRAY)$.texImage3D(Y0,M0,K0,Z0,J0,P.depth,0,L0,r,null);else $.texImage2D(Y0,M0,K0,Z0,J0,0,L0,r,null)}if($.bindFramebuffer(J.FRAMEBUFFER,j),t0(P))X.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,q0,Y0,y.__webglTexture,0,G0(P));else if(Y0===J.TEXTURE_2D||Y0>=J.TEXTURE_CUBE_MAP_POSITIVE_X&&Y0<=J.TEXTURE_CUBE_MAP_NEGATIVE_Z)J.framebufferTexture2D(J.FRAMEBUFFER,q0,Y0,y.__webglTexture,M0);$.bindFramebuffer(J.FRAMEBUFFER,null)}function T0(j,P,u){if(J.bindRenderbuffer(J.RENDERBUFFER,j),P.depthBuffer){let q0=P.depthTexture,Y0=q0&&q0.isDepthTexture?q0.type:null,M0=D(P.stencilBuffer,Y0),L0=P.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(t0(P))X.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,G0(P),M0,P.width,P.height);else if(u)J.renderbufferStorageMultisample(J.RENDERBUFFER,G0(P),M0,P.width,P.height);else J.renderbufferStorage(J.RENDERBUFFER,M0,P.width,P.height);J.framebufferRenderbuffer(J.FRAMEBUFFER,L0,J.RENDERBUFFER,j)}else{let q0=P.textures;for(let Y0=0;Y0<q0.length;Y0++){let M0=q0[Y0],L0=W.convert(M0.format,M0.colorSpace),r=W.convert(M0.type),K0=w(M0.internalFormat,L0,r,M0.normalized,M0.colorSpace);if(t0(P))X.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,G0(P),K0,P.width,P.height);else if(u)J.renderbufferStorageMultisample(J.RENDERBUFFER,G0(P),K0,P.width,P.height);else J.renderbufferStorage(J.RENDERBUFFER,K0,P.width,P.height)}}J.bindRenderbuffer(J.RENDERBUFFER,null)}function A0(j,P,u){let q0=P.isWebGLCubeRenderTarget===!0;if($.bindFramebuffer(J.FRAMEBUFFER,j),!(P.depthTexture&&P.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Y0=Z.get(P.depthTexture);Y0.__renderTarget=P;let M0=q0?P.depthTexture.image[0]:P.depthTexture.image;if(!Y0.__webglTexture||M0.width!==P.width||M0.height!==P.height)M0.width=P.width,M0.height=P.height,P.depthTexture.needsUpdate=!0;if(q0)U0(P.depthTexture,0);else W0(P.depthTexture,0);let L0=Y0.__webglTexture,r=G0(P),K0=q0?J.TEXTURE_CUBE_MAP_POSITIVE_X+u:J.TEXTURE_2D,P0=P.depthTexture.format===Y8?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;if(P.depthTexture.format===Z7)if(t0(P))X.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,P0,K0,L0,0,r);else J.framebufferTexture2D(J.FRAMEBUFFER,P0,K0,L0,0);else if(P.depthTexture.format===Y8)if(t0(P))X.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,P0,K0,L0,0,r);else J.framebufferTexture2D(J.FRAMEBUFFER,P0,K0,L0,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function f0(j){let P=Z.get(j),u=j.isWebGLCubeRenderTarget===!0;if(P.__boundDepthTexture!==j.depthTexture){let q0=j.depthTexture;if(P.__depthDisposeCallback)P.__depthDisposeCallback();if(q0){let Y0=()=>{delete P.__boundDepthTexture,delete P.__depthDisposeCallback,q0.removeEventListener("dispose",Y0)};q0.addEventListener("dispose",Y0),P.__depthDisposeCallback=Y0}P.__boundDepthTexture=q0}if(j.depthTexture&&!P.__autoAllocateDepthBuffer)if(u)for(let q0=0;q0<6;q0++)A0(P.__webglFramebuffer[q0],j,q0);else if(j.texture.mipmaps.length>0)A0(P.__webglFramebuffer[0],j,0);else A0(P.__webglFramebuffer,j,0);else if(u){P.__webglDepthbuffer=[];for(let q0=0;q0<6;q0++)if($.bindFramebuffer(J.FRAMEBUFFER,P.__webglFramebuffer[q0]),P.__webglDepthbuffer[q0]===void 0)P.__webglDepthbuffer[q0]=J.createRenderbuffer(),T0(P.__webglDepthbuffer[q0],j,!1);else{let Y0=j.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,M0=P.__webglDepthbuffer[q0];J.bindRenderbuffer(J.RENDERBUFFER,M0),J.framebufferRenderbuffer(J.FRAMEBUFFER,Y0,J.RENDERBUFFER,M0)}}else{if(j.texture.mipmaps.length>0)$.bindFramebuffer(J.FRAMEBUFFER,P.__webglFramebuffer[0]);else $.bindFramebuffer(J.FRAMEBUFFER,P.__webglFramebuffer);if(P.__webglDepthbuffer===void 0)P.__webglDepthbuffer=J.createRenderbuffer(),T0(P.__webglDepthbuffer,j,!1);else{let Y0=j.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,M0=P.__webglDepthbuffer;J.bindRenderbuffer(J.RENDERBUFFER,M0),J.framebufferRenderbuffer(J.FRAMEBUFFER,Y0,J.RENDERBUFFER,M0)}}$.bindFramebuffer(J.FRAMEBUFFER,null)}function i0(j,P,u){let q0=Z.get(j);if(P!==void 0)_0(q0.__webglFramebuffer,j,j.texture,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,0);if(u!==void 0)f0(j)}function g(j){let P=j.texture,u=Z.get(j),q0=Z.get(P);j.addEventListener("dispose",k),V(j);let Y0=j.textures,M0=j.isWebGLCubeRenderTarget===!0,L0=Y0.length>1;if(!L0){if(q0.__webglTexture===void 0)q0.__webglTexture=J.createTexture();q0.__version=P.version,Y.memory.textures++}if(M0){u.__webglFramebuffer=[];for(let r=0;r<6;r++)if(P.mipmaps.length>0){u.__webglFramebuffer[r]=[];for(let K0=0;K0<P.mipmaps.length;K0++)u.__webglFramebuffer[r][K0]=J.createFramebuffer()}else u.__webglFramebuffer[r]=J.createFramebuffer()}else{if(P.mipmaps.length>0){u.__webglFramebuffer=[];for(let r=0;r<P.mipmaps.length;r++)u.__webglFramebuffer[r]=J.createFramebuffer()}else u.__webglFramebuffer=J.createFramebuffer();if(L0)for(let r=0,K0=Y0.length;r<K0;r++){let P0=Z.get(Y0[r]);if(P0.__webglTexture===void 0)P0.__webglTexture=J.createTexture(),Y.memory.textures++}if(j.samples>0&&t0(j)===!1){u.__webglMultisampledFramebuffer=J.createFramebuffer(),u.__webglColorRenderbuffer=[],$.bindFramebuffer(J.FRAMEBUFFER,u.__webglMultisampledFramebuffer);for(let r=0;r<Y0.length;r++){let K0=Y0[r];u.__webglColorRenderbuffer[r]=J.createRenderbuffer(),J.bindRenderbuffer(J.RENDERBUFFER,u.__webglColorRenderbuffer[r]);let P0=W.convert(K0.format,K0.colorSpace),y=W.convert(K0.type),Z0=w(K0.internalFormat,P0,y,K0.normalized,K0.colorSpace,j.isXRRenderTarget===!0),J0=G0(j);J.renderbufferStorageMultisample(J.RENDERBUFFER,J0,Z0,j.width,j.height),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+r,J.RENDERBUFFER,u.__webglColorRenderbuffer[r])}if(J.bindRenderbuffer(J.RENDERBUFFER,null),j.depthBuffer)u.__webglDepthRenderbuffer=J.createRenderbuffer(),T0(u.__webglDepthRenderbuffer,j,!0);$.bindFramebuffer(J.FRAMEBUFFER,null)}}if(M0){$.bindTexture(J.TEXTURE_CUBE_MAP,q0.__webglTexture),O0(J.TEXTURE_CUBE_MAP,P);for(let r=0;r<6;r++)if(P.mipmaps.length>0)for(let K0=0;K0<P.mipmaps.length;K0++)_0(u.__webglFramebuffer[r][K0],j,P,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+r,K0);else _0(u.__webglFramebuffer[r],j,P,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);if(I(P))A(J.TEXTURE_CUBE_MAP);else if(P.mipmaps.length>0)J.texParameteri(J.TEXTURE_CUBE_MAP,J.TEXTURE_MAX_LEVEL,P.mipmaps.length-1);$.unbindTexture()}else if(L0){for(let r=0,K0=Y0.length;r<K0;r++){let P0=Y0[r],y=Z.get(P0),Z0=J.TEXTURE_2D;if(j.isWebGL3DRenderTarget||j.isWebGLArrayRenderTarget)Z0=j.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(Z0,y.__webglTexture),O0(Z0,P0),_0(u.__webglFramebuffer,j,P0,J.COLOR_ATTACHMENT0+r,Z0,0),I(P0))A(Z0)}$.unbindTexture()}else{let r=J.TEXTURE_2D;if(j.isWebGL3DRenderTarget||j.isWebGLArrayRenderTarget)r=j.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(r,q0.__webglTexture),O0(r,P),P.mipmaps.length>0)for(let K0=0;K0<P.mipmaps.length;K0++)_0(u.__webglFramebuffer[K0],j,P,J.COLOR_ATTACHMENT0,r,K0);else _0(u.__webglFramebuffer,j,P,J.COLOR_ATTACHMENT0,r,0);if(I(P))A(r);else if(P.mipmaps.length>0)J.texParameteri(r,J.TEXTURE_MAX_LEVEL,P.mipmaps.length-1);$.unbindTexture()}if(j.depthBuffer)f0(j)}function OJ(j){let P=j.textures;for(let u=0,q0=P.length;u<q0;u++){let Y0=P[u];if(I(Y0)&&Y0.mipmapsAutoUpdate===!0){let M0=C(j),L0=Z.get(Y0).__webglTexture;$.bindTexture(M0,L0),A(M0),$.unbindTexture()}}}let s0=[];function EJ(j){if(j.samples>0){if(t0(j)===!1){let{textures:P,width:u,height:q0}=j,Y0=J.COLOR_BUFFER_BIT,M0=j.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,L0=Z.get(j),r=P.length>1;if(r)for(let P0=0;P0<P.length;P0++)$.bindFramebuffer(J.FRAMEBUFFER,L0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+P0,J.RENDERBUFFER,null),$.bindFramebuffer(J.FRAMEBUFFER,L0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+P0,J.TEXTURE_2D,null,0);if($.bindFramebuffer(J.READ_FRAMEBUFFER,L0.__webglMultisampledFramebuffer),j.texture.mipmaps.length>0)$.bindFramebuffer(J.DRAW_FRAMEBUFFER,L0.__webglFramebuffer[0]);else $.bindFramebuffer(J.DRAW_FRAMEBUFFER,L0.__webglFramebuffer);for(let P0=0;P0<P.length;P0++){if(j.resolveDepthBuffer){if(j.depthBuffer)Y0|=J.DEPTH_BUFFER_BIT;if(j.stencilBuffer&&j.resolveStencilBuffer)Y0|=J.STENCIL_BUFFER_BIT}if(r){J.framebufferRenderbuffer(J.READ_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.RENDERBUFFER,L0.__webglColorRenderbuffer[P0]);let y=Z.get(P[P0]).__webglTexture;J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,y,0)}if(J.blitFramebuffer(0,0,u,q0,0,0,u,q0,Y0,J.NEAREST),H===!0){if(s0.length=0,s0.push(J.COLOR_ATTACHMENT0+P0),j.depthBuffer&&j.storeMultisampledDepthBuffer===!1)s0.push(M0);J.invalidateFramebuffer(J.READ_FRAMEBUFFER,s0)}}if($.bindFramebuffer(J.READ_FRAMEBUFFER,null),$.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),r)for(let P0=0;P0<P.length;P0++){$.bindFramebuffer(J.FRAMEBUFFER,L0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+P0,J.RENDERBUFFER,L0.__webglColorRenderbuffer[P0]);let y=Z.get(P[P0]).__webglTexture;$.bindFramebuffer(J.FRAMEBUFFER,L0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+P0,J.TEXTURE_2D,y,0)}$.bindFramebuffer(J.DRAW_FRAMEBUFFER,L0.__webglMultisampledFramebuffer)}else if(j.depthBuffer&&j.storeMultisampledDepthBuffer===!1&&H){let P=j.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;J.invalidateFramebuffer(J.DRAW_FRAMEBUFFER,[P])}}}function G0(j){return Math.min(K.maxSamples,j.samples)}function t0(j){let P=Z.get(j);return j.samples>0&&Q.has("WEBGL_multisampled_render_to_texture")===!0&&P.__useRenderToTexture!==!1}function y0(j){let P=Y.render.frame;if(N.get(j)!==P)N.set(j,P),j.update()}function m0(j,P){let{colorSpace:u,format:q0,type:Y0}=j;if(j.isCompressedTexture===!0||j.isVideoTexture===!0)return P;if(u!==a$&&u!==A8)if(UJ.getTransfer(u)===BJ){if(q0!==d9||Y0!==B9)o0("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else a0("WebGLTextures: Unsupported texture color space:",u);return P}function DJ(j){if(typeof HTMLImageElement!=="undefined"&&j instanceof HTMLImageElement)U.width=j.naturalWidth||j.width,U.height=j.naturalHeight||j.height;else if(typeof VideoFrame!=="undefined"&&j instanceof VideoFrame)U.width=j.displayWidth,U.height=j.displayHeight;else U.width=j.width,U.height=j.height;return U}this.allocateTextureUnit=s,this.resetTextureUnits=e,this.getTextureUnits=N0,this.setTextureUnits=I0,this.setTexture2D=W0,this.setTexture2DArray=F0,this.setTexture3D=D0,this.setTextureCube=U0,this.rebindTextures=i0,this.setupRenderTarget=g,this.updateRenderTargetMipmap=OJ,this.updateMultisampleRenderTarget=EJ,this.setupDepthRenderbuffer=f0,this.setupFrameBufferTexture=_0,this.useMultisampledRTT=t0,this.dispose=f}function pE(J,Q){function $(Z,K=A8){let W,Y=UJ.getTransfer(K);if(Z===B9)return J.UNSIGNED_BYTE;if(Z===D$)return J.UNSIGNED_SHORT_4_4_4_4;if(Z===O$)return J.UNSIGNED_SHORT_5_5_5_1;if(Z===OW)return J.UNSIGNED_INT_5_9_9_9_REV;if(Z===RW)return J.UNSIGNED_INT_10F_11F_11F_REV;if(Z===FW)return J.BYTE;if(Z===DW)return J.SHORT;if(Z===y7)return J.UNSIGNED_SHORT;if(Z===F$)return J.INT;if(Z===W8)return J.UNSIGNED_INT;if(Z===l9)return J.FLOAT;if(Z===w9)return J.HALF_FLOAT;if(Z===GW)return J.ALPHA;if(Z===MW)return J.RGB;if(Z===d9)return J.RGBA;if(Z===Z7)return J.DEPTH_COMPONENT;if(Z===Y8)return J.DEPTH_STENCIL;if(Z===LW)return J.RED;if(Z===R$)return J.RED_INTEGER;if(Z===_8)return J.RG;if(Z===G$)return J.RG_INTEGER;if(Z===M$)return J.RGBA_INTEGER;if(Z===x6||Z===g6||Z===p6||Z===m6)if(Y===BJ)if(W=Q.get("WEBGL_compressed_texture_s3tc_srgb"),W!==null){if(Z===x6)return W.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(Z===g6)return W.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(Z===p6)return W.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(Z===m6)return W.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(W=Q.get("WEBGL_compressed_texture_s3tc"),W!==null){if(Z===x6)return W.COMPRESSED_RGB_S3TC_DXT1_EXT;if(Z===g6)return W.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(Z===p6)return W.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(Z===m6)return W.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(Z===L$||Z===V$||Z===B$||Z===I$)if(W=Q.get("WEBGL_compressed_texture_pvrtc"),W!==null){if(Z===L$)return W.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(Z===V$)return W.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(Z===B$)return W.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(Z===I$)return W.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(Z===_$||Z===A$||Z===P$||Z===z$||Z===C$||Z===u6||Z===k$)if(W=Q.get("WEBGL_compressed_texture_etc"),W!==null){if(Z===_$||Z===A$)return Y===BJ?W.COMPRESSED_SRGB8_ETC2:W.COMPRESSED_RGB8_ETC2;if(Z===P$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:W.COMPRESSED_RGBA8_ETC2_EAC;if(Z===z$)return W.COMPRESSED_R11_EAC;if(Z===C$)return W.COMPRESSED_SIGNED_R11_EAC;if(Z===u6)return W.COMPRESSED_RG11_EAC;if(Z===k$)return W.COMPRESSED_SIGNED_RG11_EAC}else return null;if(Z===T$||Z===w$||Z===S$||Z===j$||Z===v$||Z===f$||Z===b$||Z===y$||Z===h$||Z===x$||Z===g$||Z===p$||Z===m$||Z===u$)if(W=Q.get("WEBGL_compressed_texture_astc"),W!==null){if(Z===T$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:W.COMPRESSED_RGBA_ASTC_4x4_KHR;if(Z===w$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:W.COMPRESSED_RGBA_ASTC_5x4_KHR;if(Z===S$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:W.COMPRESSED_RGBA_ASTC_5x5_KHR;if(Z===j$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:W.COMPRESSED_RGBA_ASTC_6x5_KHR;if(Z===v$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:W.COMPRESSED_RGBA_ASTC_6x6_KHR;if(Z===f$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:W.COMPRESSED_RGBA_ASTC_8x5_KHR;if(Z===b$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:W.COMPRESSED_RGBA_ASTC_8x6_KHR;if(Z===y$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:W.COMPRESSED_RGBA_ASTC_8x8_KHR;if(Z===h$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:W.COMPRESSED_RGBA_ASTC_10x5_KHR;if(Z===x$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:W.COMPRESSED_RGBA_ASTC_10x6_KHR;if(Z===g$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:W.COMPRESSED_RGBA_ASTC_10x8_KHR;if(Z===p$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:W.COMPRESSED_RGBA_ASTC_10x10_KHR;if(Z===m$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:W.COMPRESSED_RGBA_ASTC_12x10_KHR;if(Z===u$)return Y===BJ?W.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:W.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(Z===l$||Z===d$||Z===c$)if(W=Q.get("EXT_texture_compression_bptc"),W!==null){if(Z===l$)return Y===BJ?W.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:W.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(Z===d$)return W.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(Z===c$)return W.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(Z===n$||Z===s$||Z===l6||Z===i$)if(W=Q.get("EXT_texture_compression_rgtc"),W!==null){if(Z===n$)return W.COMPRESSED_RED_RGTC1_EXT;if(Z===s$)return W.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(Z===l6)return W.COMPRESSED_RED_GREEN_RGTC2_EXT;if(Z===i$)return W.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(Z===I8)return J.UNSIGNED_INT_24_8;return J[Z]!==void 0?J[Z]:null}return{convert:$}}var mE=`
void main() {

\tgl_Position = vec4( position, 1.0 );

}`,uE=`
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

}`;class TY{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(J,Q){if(this.texture===null){let $=new $Q(J.texture);if(J.depthNear!==Q.depthNear||J.depthFar!==Q.depthFar)this.depthNear=J.depthNear,this.depthFar=J.depthFar;this.texture=$}}getMesh(J){if(this.texture!==null){if(this.mesh===null){let Q=J.cameras[0].viewport,$=new i9({vertexShader:mE,fragmentShader:uE,uniforms:{depthColor:{value:this.texture},depthWidth:{value:Q.z},depthHeight:{value:Q.w}}});this.mesh=new AJ(new K9(20,20),$)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class wY extends c9{constructor(J,Q){super();let $=this,Z=null,K=1,W=null,Y="local-floor",X=1,H=null,U=null,N=null,q=null,E=null,G=null,O=typeof XRWebGLBinding!=="undefined",_=new TY,M={},F=Q.getContextAttributes(),L=null,I=null,A=[],C=[],w=new X0,D=null,R=null,V=new Q9;V.viewport=new CJ;let S=new Q9;S.viewport=new CJ;let B=[V,S],k=new CZ,v=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(s){let l=A[s];if(l===void 0)l=new x7,A[s]=l;return l.getTargetRaySpace()},this.getControllerGrip=function(s){let l=A[s];if(l===void 0)l=new x7,A[s]=l;return l.getGripSpace()},this.getHand=function(s){let l=A[s];if(l===void 0)l=new x7,A[s]=l;return l.getHandSpace()};function f(s){let l=C.indexOf(s.inputSource);if(l===-1)return;let W0=A[l];if(W0!==void 0)W0.update(s.inputSource,s.frame,H||W),W0.dispatchEvent({type:s.type,data:s.inputSource})}function h(){Z.removeEventListener("select",f),Z.removeEventListener("selectstart",f),Z.removeEventListener("selectend",f),Z.removeEventListener("squeeze",f),Z.removeEventListener("squeezestart",f),Z.removeEventListener("squeezeend",f),Z.removeEventListener("end",h),Z.removeEventListener("inputsourceschange",b);for(let s=0;s<A.length;s++){let l=C[s];if(l===null)continue;C[s]=null,A[s].disconnect(l)}v=null,z=null,_.reset();for(let s in M)delete M[s];if(J.setRenderTarget(L),E=null,q=null,N=null,Z=null,I=null,I0.stop(),$.isPresenting=!1,J.setPixelRatio(D),J.setSize(w.width,w.height,!1),R!==null){let s=R.camera;s.fov=R.fov,s.zoom=R.zoom,s.updateProjectionMatrix(),R=null}$.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(s){if(K=s,$.isPresenting===!0)o0("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(s){if(Y=s,$.isPresenting===!0)o0("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return H||W},this.setReferenceSpace=function(s){H=s},this.getBaseLayer=function(){return q!==null?q:E},this.getBinding=function(){if(N===null&&O)N=new XRWebGLBinding(Z,Q);return N},this.getFrame=function(){return G},this.getSession=function(){return Z},this.setSession=async function(s){if(Z=s,Z!==null){if(L=J.getRenderTarget(),Z.addEventListener("select",f),Z.addEventListener("selectstart",f),Z.addEventListener("selectend",f),Z.addEventListener("squeeze",f),Z.addEventListener("squeezestart",f),Z.addEventListener("squeezeend",f),Z.addEventListener("end",h),Z.addEventListener("inputsourceschange",b),F.xrCompatible!==!0)await Q.makeXRCompatible();if(D=J.getPixelRatio(),J.getSize(w),!(O&&("createProjectionLayer"in XRWebGLBinding.prototype))){let W0={antialias:F.antialias,alpha:!0,depth:F.depth,stencil:F.stencil,framebufferScaleFactor:K};E=new XRWebGLLayer(Z,Q,W0),Z.updateRenderState({baseLayer:E}),J.setPixelRatio(1),J.setSize(E.framebufferWidth,E.framebufferHeight,!1),I=new q9(E.framebufferWidth,E.framebufferHeight,{format:d9,type:B9,colorSpace:J.outputColorSpace,stencilBuffer:F.stencil,resolveDepthBuffer:E.ignoreDepthValues===!1,resolveStencilBuffer:E.ignoreDepthValues===!1,storeMultisampledDepthBuffer:E.ignoreDepthValues===!1,storeMultisampledStencilBuffer:E.ignoreDepthValues===!1})}else{let W0=null,F0=null,D0=null;if(F.depth)D0=F.stencil?Q.DEPTH24_STENCIL8:Q.DEPTH_COMPONENT24,W0=F.stencil?Y8:Z7,F0=F.stencil?I8:W8;let U0={colorFormat:Q.RGBA8,depthFormat:D0,scaleFactor:K};N=this.getBinding(),q=N.createProjectionLayer(U0),Z.updateRenderState({layers:[q]}),J.setPixelRatio(1),J.setSize(q.textureWidth,q.textureHeight,!1),I=new q9(q.textureWidth,q.textureHeight,{format:d9,type:B9,depthTexture:new U8(q.textureWidth,q.textureHeight,F0,void 0,void 0,void 0,void 0,void 0,void 0,W0),stencilBuffer:F.stencil,colorSpace:J.outputColorSpace,samples:F.antialias?4:0,resolveDepthBuffer:q.ignoreDepthValues===!1,resolveStencilBuffer:q.ignoreDepthValues===!1,storeMultisampledDepthBuffer:q.ignoreDepthValues===!1,storeMultisampledStencilBuffer:q.ignoreDepthValues===!1})}I.isXRRenderTarget=!0,this.setFoveation(X),H=null,W=await Z.requestReferenceSpace(Y),I0.setContext(Z),I0.start(),$.isPresenting=!0,$.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(Z!==null)return Z.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function b(s){for(let l=0;l<s.removed.length;l++){let W0=s.removed[l],F0=C.indexOf(W0);if(F0>=0)C[F0]=null,A[F0].disconnect(W0)}for(let l=0;l<s.added.length;l++){let W0=s.added[l],F0=C.indexOf(W0);if(F0===-1){for(let U0=0;U0<A.length;U0++)if(U0>=C.length){C.push(W0),F0=U0;break}else if(C[U0]===null){C[U0]=W0,F0=U0;break}if(F0===-1)break}let D0=A[F0];if(D0)D0.connect(W0)}}function Q0(s,l){if(l===null)s.matrixWorld.copy(s.matrix);else s.matrixWorld.multiplyMatrices(l.matrixWorld,s.matrix);s.matrixWorldInverse.copy(s.matrixWorld).invert()}this.updateCamera=function(s){if(Z===null)return;let{near:l,far:W0}=s;if(_.texture!==null){if(_.depthNear>0)l=_.depthNear;if(_.depthFar>0)W0=_.depthFar}if(k.near=S.near=V.near=l,k.far=S.far=V.far=W0,v!==k.near||z!==k.far)Z.updateRenderState({depthNear:k.near,depthFar:k.far}),v=k.near,z=k.far;k.layers.mask=s.layers.mask|6,V.layers.mask=k.layers.mask&-5,S.layers.mask=k.layers.mask&-3;let F0=s.parent,D0=k.cameras;Q0(k,F0);for(let U0=0;U0<D0.length;U0++)Q0(D0[U0],F0);if(k.projectionMatrix.copy(V.projectionMatrix),k.projectionMatrixInverse.copy(V.projectionMatrixInverse),R===null&&s.isPerspectiveCamera)R={camera:s,fov:s.fov,zoom:s.zoom};c(s,k,F0)};function c(s,l,W0){if(W0===null)s.matrix.copy(l.matrixWorld);else s.matrix.copy(W0.matrixWorld),s.matrix.invert(),s.matrix.multiply(l.matrixWorld);if(s.matrix.decompose(s.position,s.quaternion,s.scale),s.updateMatrixWorld(!0),s.projectionMatrix.copy(l.projectionMatrix),s.projectionMatrixInverse.copy(l.projectionMatrixInverse),s.isPerspectiveCamera)s.fov=T6*2*Math.atan(1/s.projectionMatrix.elements[5]),s.zoom=1}this.getCamera=function(){return k},this.getFoveation=function(){if(q===null&&E===null)return;return X},this.setFoveation=function(s){if(X=s,q!==null)q.fixedFoveation=s;if(E!==null&&E.fixedFoveation!==void 0)E.fixedFoveation=s},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(k)},this.getCameraTexture=function(s){return M[s]};let e=null;function N0(s,l){if(U=l.getViewerPose(H||W),G=l,U!==null){let W0=U.views;if(E!==null)J.setRenderTargetFramebuffer(I,E.framebuffer),J.setRenderTarget(I);let F0=!1;if(W0.length!==k.cameras.length)k.cameras.length=0,F0=!0;for(let H0=0;H0<W0.length;H0++){let a=W0[H0],O0=null;if(E!==null)O0=E.getViewport(a);else{let t=N.getViewSubImage(q,a);if(O0=t.viewport,H0===0)J.setRenderTargetTextures(I,t.colorTexture,t.depthStencilTexture),J.setRenderTarget(I)}let m=B[H0];if(m===void 0)m=new Q9,m.layers.enable(H0),m.viewport=new CJ,B[H0]=m;if(m.matrix.fromArray(a.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.projectionMatrix.fromArray(a.projectionMatrix),m.projectionMatrixInverse.copy(m.projectionMatrix).invert(),m.viewport.set(O0.x,O0.y,O0.width,O0.height),H0===0)k.matrix.copy(m.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale);if(F0===!0)k.cameras.push(m)}let D0=Z.enabledFeatures;if(D0&&D0.includes("depth-sensing")&&Z.depthUsage=="gpu-optimized"&&O){N=$.getBinding();let H0=N.getDepthInformation(W0[0]);if(H0&&H0.isValid&&H0.texture)_.init(H0,Z.renderState)}if(D0&&D0.includes("camera-access")&&O){J.state.unbindTexture(),N=$.getBinding();for(let H0=0;H0<W0.length;H0++){let a=W0[H0].camera;if(a){let O0=M[a];if(!O0)O0=new $Q,M[a]=O0;let m=N.getCameraImage(a);O0.sourceTexture=m}}}}for(let W0=0;W0<A.length;W0++){let F0=C[W0],D0=A[W0];if(F0!==null&&D0!==void 0)D0.update(F0,l,H||W)}if(e)e(s,l);if(l.detectedPlanes)$.dispatchEvent({type:"planesdetected",data:l});G=null}let I0=new DY;I0.setAnimationLoop(N0),this.setAnimationLoop=function(s){e=s},this.dispose=function(){}}}var lE=new GJ,SY=new JJ;SY.set(-1,0,0,0,1,0,0,0,1);function dE(J,Q){function $(M,F){if(M.matrixAutoUpdate===!0)M.updateMatrix();F.value.copy(M.matrix)}function Z(M,F){if(F.color.getRGB(M.fogColor.value,FZ(J)),F.isFog)M.fogNear.value=F.near,M.fogFar.value=F.far;else if(F.isFogExp2)M.fogDensity.value=F.density}function K(M,F,L,I,A){if(F.isNodeMaterial)F.uniformsNeedUpdate=!1;else if(F.isMeshBasicMaterial)W(M,F);else if(F.isMeshLambertMaterial){if(W(M,F),F.envMap)M.envMapIntensity.value=F.envMapIntensity}else if(F.isMeshToonMaterial)W(M,F),q(M,F);else if(F.isMeshPhongMaterial){if(W(M,F),N(M,F),F.envMap)M.envMapIntensity.value=F.envMapIntensity}else if(F.isMeshStandardMaterial){if(W(M,F),E(M,F),F.isMeshPhysicalMaterial)G(M,F,A)}else if(F.isMeshMatcapMaterial)W(M,F),O(M,F);else if(F.isMeshDepthMaterial)W(M,F);else if(F.isMeshDistanceMaterial)W(M,F),_(M,F);else if(F.isMeshNormalMaterial)W(M,F);else if(F.isLineBasicMaterial){if(Y(M,F),F.isLineDashedMaterial)X(M,F)}else if(F.isPointsMaterial)H(M,F,L,I);else if(F.isSpriteMaterial)U(M,F);else if(F.isShadowMaterial)M.color.value.copy(F.color),M.opacity.value=F.opacity;else if(F.isShaderMaterial)F.uniformsNeedUpdate=!1}function W(M,F){if(M.opacity.value=F.opacity,F.color)M.diffuse.value.copy(F.color);if(F.emissive)M.emissive.value.copy(F.emissive).multiplyScalar(F.emissiveIntensity);if(F.map)M.map.value=F.map,$(F.map,M.mapTransform);if(F.alphaMap)M.alphaMap.value=F.alphaMap,$(F.alphaMap,M.alphaMapTransform);if(F.bumpMap){if(M.bumpMap.value=F.bumpMap,$(F.bumpMap,M.bumpMapTransform),M.bumpScale.value=F.bumpScale,F.side===rJ)M.bumpScale.value*=-1}if(F.normalMap){if(M.normalMap.value=F.normalMap,$(F.normalMap,M.normalMapTransform),M.normalScale.value.copy(F.normalScale),F.side===rJ)M.normalScale.value.negate()}if(F.displacementMap)M.displacementMap.value=F.displacementMap,$(F.displacementMap,M.displacementMapTransform),M.displacementScale.value=F.displacementScale,M.displacementBias.value=F.displacementBias;if(F.emissiveMap)M.emissiveMap.value=F.emissiveMap,$(F.emissiveMap,M.emissiveMapTransform);if(F.specularMap)M.specularMap.value=F.specularMap,$(F.specularMap,M.specularMapTransform);if(F.alphaTest>0)M.alphaTest.value=F.alphaTest;let L=Q.get(F),I=L.envMap,A=L.envMapRotation;if(I){if(M.envMap.value=I,M.envMapRotation.value.setFromMatrix4(lE.makeRotationFromEuler(A)).transpose(),I.isCubeTexture&&I.isRenderTargetTexture===!1)M.envMapRotation.value.premultiply(SY);M.reflectivity.value=F.reflectivity,M.ior.value=F.ior,M.refractionRatio.value=F.refractionRatio}if(F.lightMap)M.lightMap.value=F.lightMap,M.lightMapIntensity.value=F.lightMapIntensity,$(F.lightMap,M.lightMapTransform);if(F.aoMap)M.aoMap.value=F.aoMap,M.aoMapIntensity.value=F.aoMapIntensity,$(F.aoMap,M.aoMapTransform)}function Y(M,F){if(M.diffuse.value.copy(F.color),M.opacity.value=F.opacity,F.map)M.map.value=F.map,$(F.map,M.mapTransform)}function X(M,F){M.dashSize.value=F.dashSize,M.totalSize.value=F.dashSize+F.gapSize,M.scale.value=F.scale}function H(M,F,L,I){if(M.diffuse.value.copy(F.color),M.opacity.value=F.opacity,M.size.value=F.size*L,M.scale.value=I*0.5,F.map)M.map.value=F.map,$(F.map,M.uvTransform);if(F.alphaMap)M.alphaMap.value=F.alphaMap,$(F.alphaMap,M.alphaMapTransform);if(F.alphaTest>0)M.alphaTest.value=F.alphaTest}function U(M,F){if(M.diffuse.value.copy(F.color),M.opacity.value=F.opacity,M.rotation.value=F.rotation,F.map)M.map.value=F.map,$(F.map,M.mapTransform);if(F.alphaMap)M.alphaMap.value=F.alphaMap,$(F.alphaMap,M.alphaMapTransform);if(F.alphaTest>0)M.alphaTest.value=F.alphaTest}function N(M,F){M.specular.value.copy(F.specular),M.shininess.value=Math.max(F.shininess,0.0001)}function q(M,F){if(F.gradientMap)M.gradientMap.value=F.gradientMap}function E(M,F){if(M.metalness.value=F.metalness,F.metalnessMap)M.metalnessMap.value=F.metalnessMap,$(F.metalnessMap,M.metalnessMapTransform);if(M.roughness.value=F.roughness,F.roughnessMap)M.roughnessMap.value=F.roughnessMap,$(F.roughnessMap,M.roughnessMapTransform);if(F.envMap)M.envMapIntensity.value=F.envMapIntensity}function G(M,F,L){if(M.ior.value=F.ior,F.diffuseRoughness>0){if(M.diffuseRoughness.value=F.diffuseRoughness,F.diffuseRoughnessMap)M.diffuseRoughnessMap.value=F.diffuseRoughnessMap,$(F.diffuseRoughnessMap,M.diffuseRoughnessMapTransform)}if(F.sheen>0){if(M.sheenColor.value.copy(F.sheenColor).multiplyScalar(F.sheen),M.sheenRoughness.value=F.sheenRoughness,F.sheenColorMap)M.sheenColorMap.value=F.sheenColorMap,$(F.sheenColorMap,M.sheenColorMapTransform);if(F.sheenRoughnessMap)M.sheenRoughnessMap.value=F.sheenRoughnessMap,$(F.sheenRoughnessMap,M.sheenRoughnessMapTransform)}if(F.clearcoat>0){if(M.clearcoat.value=F.clearcoat,M.clearcoatRoughness.value=F.clearcoatRoughness,F.clearcoatMap)M.clearcoatMap.value=F.clearcoatMap,$(F.clearcoatMap,M.clearcoatMapTransform);if(F.clearcoatRoughnessMap)M.clearcoatRoughnessMap.value=F.clearcoatRoughnessMap,$(F.clearcoatRoughnessMap,M.clearcoatRoughnessMapTransform);if(F.clearcoatNormalMap){if(M.clearcoatNormalMap.value=F.clearcoatNormalMap,$(F.clearcoatNormalMap,M.clearcoatNormalMapTransform),M.clearcoatNormalScale.value.copy(F.clearcoatNormalScale),F.side===rJ)M.clearcoatNormalScale.value.negate()}}if(F.dispersion>0)M.dispersion.value=F.dispersion;if(F.retroreflectivity>0)M.retroreflectivity.value=F.retroreflectivity;if(F.iridescence>0){if(M.iridescence.value=F.iridescence,M.iridescenceIOR.value=F.iridescenceIOR,M.iridescenceThicknessMinimum.value=F.iridescenceThicknessMinimum,M.iridescenceThicknessMaximum.value=F.iridescenceThicknessMaximum,F.iridescenceMap)M.iridescenceMap.value=F.iridescenceMap,$(F.iridescenceMap,M.iridescenceMapTransform);if(F.iridescenceThicknessMap)M.iridescenceThicknessMap.value=F.iridescenceThicknessMap,$(F.iridescenceThicknessMap,M.iridescenceThicknessMapTransform)}if(F.transmission>0){if(M.transmission.value=F.transmission,M.transmissionSamplerMap.value=L.texture,M.transmissionSamplerSize.value.set(L.width,L.height),F.transmissionMap)M.transmissionMap.value=F.transmissionMap,$(F.transmissionMap,M.transmissionMapTransform);if(M.thickness.value=F.thickness,F.thicknessMap)M.thicknessMap.value=F.thicknessMap,$(F.thicknessMap,M.thicknessMapTransform);M.attenuationDistance.value=F.attenuationDistance,M.attenuationColor.value.copy(F.attenuationColor)}if(F.anisotropy>0){if(M.anisotropyVector.value.set(F.anisotropy*Math.cos(F.anisotropyRotation),F.anisotropy*Math.sin(F.anisotropyRotation)),F.anisotropyMap)M.anisotropyMap.value=F.anisotropyMap,$(F.anisotropyMap,M.anisotropyMapTransform)}if(M.specularIntensity.value=F.specularIntensity,M.specularColor.value.copy(F.specularColor),F.specularColorMap)M.specularColorMap.value=F.specularColorMap,$(F.specularColorMap,M.specularColorMapTransform);if(F.specularIntensityMap)M.specularIntensityMap.value=F.specularIntensityMap,$(F.specularIntensityMap,M.specularIntensityMapTransform)}function O(M,F){if(F.matcap)M.matcap.value=F.matcap}function _(M,F){let L=Q.get(F).light;M.referencePosition.value.setFromMatrixPosition(L.matrixWorld),M.nearDistance.value=L.shadow.camera.near,M.farDistance.value=L.shadow.camera.far}return{refreshFogUniforms:Z,refreshMaterialUniforms:K}}function cE(J,Q,$,Z){let K={},W={};function Y(L,I){let A=I.program;Z.uniformBlockBinding(L,A,K[L.id])}function X(L,I){let A=K[L.id];if(A===void 0)O(L),A=H(L),K[L.id]=A,L.addEventListener("dispose",M);let C=I.program;Z.updateUBOMapping(L,C);let w=Q.render.frame;if(W[L.id]!==w)U(L),W[L.id]=w}function H(L){let I=J.createBuffer(),A=L.__size,C=L.usage;return J.bindBuffer(J.UNIFORM_BUFFER,I),J.bufferData(J.UNIFORM_BUFFER,A,C),J.bindBuffer(J.UNIFORM_BUFFER,null),I}function U(L){let I=K[L.id],A=L.uniforms,C=L.__cache;J.bindBuffer(J.UNIFORM_BUFFER,I);for(let w=0,D=A.length;w<D;w++){let R=A[w];if(Array.isArray(R))for(let V=0,S=R.length;V<S;V++)N(R[V],w,V,C);else N(R,w,0,C)}J.bindBuffer(J.UNIFORM_BUFFER,null)}function N(L,I,A,C){if(E(L,I,A,C)===!0){let{__offset:w,value:D}=L;if(Array.isArray(D)){let R=0;for(let V=0;V<D.length;V++){let S=D[V],B=_(S,!0);q(S,L.__data,R),R+=B.storage/Float32Array.BYTES_PER_ELEMENT}}else q(D,L.__data,0);J.bufferSubData(J.UNIFORM_BUFFER,w,L.__data)}}function q(L,I,A){if(typeof L==="number"||typeof L==="boolean")I[A]=L;else if(L.isMatrix3)I[A]=L.elements[0],I[A+1]=L.elements[1],I[A+2]=L.elements[2],I[A+3]=0,I[A+4]=L.elements[3],I[A+5]=L.elements[4],I[A+6]=L.elements[5],I[A+7]=0,I[A+8]=L.elements[6],I[A+9]=L.elements[7],I[A+10]=L.elements[8],I[A+11]=0;else if(ArrayBuffer.isView(L))I.set(L.subarray(0,I.length-A),A);else L.toArray(I,A)}function E(L,I,A,C){let w=L.value,D=I+"_"+A;if(Array.isArray(w)){if(C[D]===void 0)C[D]=[];let R=C[D],V=!1;for(let S=0;S<w.length;S++)if(G(w[S],R,S)===!0)V=!0;return V}return G(w,C,D)}function G(L,I,A){if(I[A]===void 0){if(typeof L==="number"||typeof L==="boolean")I[A]=L;else if(ArrayBuffer.isView(L))I[A]=L.slice();else I[A]=L.clone();return!0}else{let C=I[A];if(typeof L==="number"||typeof L==="boolean"){if(C!==L)return I[A]=L,!0}else if(ArrayBuffer.isView(L))return!0;else if(C.equals(L)===!1)return C.copy(L),!0}return!1}function O(L){let I=L.uniforms,A=0,C=16;for(let D=0,R=I.length;D<R;D++){let V=Array.isArray(I[D])?I[D]:[I[D]];for(let S=0,B=V.length;S<B;S++){let k=V[S],v=Array.isArray(k.value)?k.value:[k.value],z=Array.isArray(I[D])||Array.isArray(k.value),f=A;for(let b=0,Q0=v.length;b<Q0;b++){let c=v[b],e=_(c,z),N0=A%C,I0=N0%e.boundary,s=N0+I0;if(A+=I0,s!==0&&C-s<e.storage)A+=C-s;if(b===0)f=A;A+=e.storage}let h=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new h((A-f)/Float32Array.BYTES_PER_ELEMENT),k.__offset=f}}let w=A%C;if(w>0)A+=C-w;return L.__size=A,L.__cache={},this}function _(L,I){let A={boundary:0,storage:0};if(typeof L==="number"||typeof L==="boolean")A.boundary=4,A.storage=4;else if(L.isVector2)A.boundary=8,A.storage=8;else if(L.isVector3||L.isColor)A.boundary=16,A.storage=12;else if(L.isVector4)A.boundary=16,A.storage=16;else if(L.isMatrix3)A.boundary=16,A.storage=48;else if(L.isMatrix4)A.boundary=16,A.storage=64;else if(L.isTexture)o0("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(L))A.boundary=16,A.storage=L.byteLength;else o0("WebGLRenderer: Unsupported uniform value type.",L);if(I===!0)A.boundary=16,A.storage=Math.ceil(A.storage/16)*16;return A}function M(L){let I=L.target;I.removeEventListener("dispose",M),J.deleteBuffer(K[I.id]),delete K[I.id],delete W[I.id]}function F(){for(let L in K)J.deleteBuffer(K[L]);K={},W={}}return{bind:Y,update:X,dispose:F}}var nE=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),j9=null;function sE(){if(j9===null)j9=new r6(nE,16,16,_8,w9),j9.name="DFG_LUT",j9.minFilter=E9,j9.magFilter=E9,j9.wrapS=y6,j9.wrapT=y6,j9.generateMipmaps=!1,j9.needsUpdate=!0;return j9}class fZ{constructor(J={}){let{canvas:Q=zW(),context:$=null,depth:Z=!0,stencil:K=!1,alpha:W=!1,antialias:Y=!1,premultipliedAlpha:X=!0,preserveDrawingBuffer:H=!1,powerPreference:U="default",failIfMajorPerformanceCaveat:N=!1,reversedDepthBuffer:q=!1,outputBufferType:E=B9}=J;this.isWebGLRenderer=!0;let G;if($!==null){if(typeof WebGLRenderingContext!=="undefined"&&$ instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");G=$.getContextAttributes().alpha}else G=W;let O=E,_=new Set([M$,G$,R$]),M=new Set([B9,W8,y7,I8,D$,O$]),F=new Uint32Array(4),L=new Int32Array(4),I={textures:[],min:[],max:[],resolution:[]},A=null,C=null,w=[],D=[],R=null;this.domElement=Q,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=T9,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let V=this,S=!1,B=null,k=null,v=null,z=null;this._outputColorSpace=d6;let f=0,h=0,b=null,Q0=-1,c=null,e=new CJ,N0=new CJ,I0=null,s=new l0(0),l=0,W0=Q.width,F0=Q.height,D0=1,U0=null,i=null,H0=new CJ(0,0,W0,F0),a=new CJ(0,0,W0,F0),O0=!1,m=new L8,t=new t6,$0=!1,E0=!1,R0=new GJ,_0=new x,T0=new CJ,A0={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},f0=!1;function i0(){return b===null?D0:1}let g=$;function OJ(T,p){return Q.getContext(T,p)}let s0,EJ,G0,t0,y0,m0,DJ,j,P,u,q0,Y0,M0,L0,r,K0,P0,y,Z0,J0,V0,B0,k0;try{let T={alpha:!0,depth:Z,stencil:K,antialias:Y,premultipliedAlpha:X,preserveDrawingBuffer:H,powerPreference:U,failIfMajorPerformanceCaveat:N};if("setAttribute"in Q)Q.setAttribute("data-engine",`three.js r${jK}`);if(Q.addEventListener("webglcontextlost",S0,!1),Q.addEventListener("webglcontextrestored",n0,!1),Q.addEventListener("webglcontextcreationerror",ZJ,!1),g===null){if(g=OJ("webgl2",T),g===null)if(OJ("webgl2"))throw new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw new Error("THREE.WebGLRenderer: Error creating WebGL context.")}c0()}catch(T){throw Q.removeEventListener("webglcontextlost",S0,!1),Q.removeEventListener("webglcontextrestored",n0,!1),Q.removeEventListener("webglcontextcreationerror",ZJ,!1),a0("WebGLRenderer: "+T.message),T}function c0(){if(s0=new K5(g),s0.init(),V0=new pE(g,s0),EJ=new sN(g,s0,J,V0),G0=new xE(g,s0),EJ.reversedDepthBuffer&&q)G0.buffers.depth.setReversed(!0);k=g.createFramebuffer(),v=g.createFramebuffer(),z=g.createFramebuffer(),t0=new X5(g),y0=new AE,m0=new gE(g,s0,G0,y0,EJ,V0,t0),DJ=new Z5(V),j=new UH(g),B0=new cN(g,j),P=new W5(g,j,t0,B0),u=new U5(g,P,j,B0,t0),y=new H5(g,EJ,m0),r=new iN(y0),q0=new _E(V,DJ,s0,EJ,B0,r),Y0=new dE(V,y0),M0=new zE,L0=new jE(s0),P0=new dN(V,DJ,G0,u,G,X),K0=new hE(V,u,EJ),k0=new cE(g,t0,EJ,G0),Z0=new nN(g,s0,t0),J0=new Y5(g,s0,t0),t0.programs=q0.programs,V.capabilities=EJ,V.extensions=s0,V.properties=y0,V.renderLists=M0,V.shadowMap=K0,V.state=G0,V.info=t0}if(O!==B9)R=new E5(O,Q.width,Q.height,Y,Z,K);let u0=new wY(V,g);this.xr=u0,this.getContext=function(){return g},this.getContextAttributes=function(){return g.getContextAttributes()},this.forceContextLoss=function(){let T=s0.get("WEBGL_lose_context");if(T)T.loseContext()},this.forceContextRestore=function(){let T=s0.get("WEBGL_lose_context");if(T)T.restoreContext()},this.getPixelRatio=function(){return D0},this.setPixelRatio=function(T){if(T===void 0)return;D0=T,this.setSize(W0,F0,!1)},this.getSize=function(T){return T.set(W0,F0)},this.setSize=function(T,p,o=!0){if(u0.isPresenting){o0("WebGLRenderer: Can't change size while VR device is presenting.");return}if(W0=T,F0=p,Q.width=Math.floor(T*D0),Q.height=Math.floor(p*D0),o===!0)Q.style.width=T+"px",Q.style.height=p+"px";if(R!==null)R.setSize(Q.width,Q.height);this.setViewport(0,0,T,p)},this.getDrawingBufferSize=function(T){return T.set(W0*D0,F0*D0).floor()},this.setDrawingBufferSize=function(T,p,o){W0=T,F0=p,D0=o,Q.width=Math.floor(T*o),Q.height=Math.floor(p*o),this.setViewport(0,0,T,p)},this.setEffects=function(T){if(O===B9){a0("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let p=0;p<T.length;p++)if(T[p].isOutputPass===!0){o0("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(e)},this.getViewport=function(T){return T.copy(H0)},this.setViewport=function(T,p,o,d){if(T.isVector4)H0.set(T.x,T.y,T.z,T.w);else H0.set(T,p,o,d);G0.viewport(e.copy(H0).multiplyScalar(i0()).round())},this.getScissor=function(T){return T.copy(a)},this.setScissor=function(T,p,o,d){if(T.isVector4)a.set(T.x,T.y,T.z,T.w);else a.set(T,p,o,d);G0.scissor(N0.copy(a).multiplyScalar(i0()).round())},this.getScissorTest=function(){return O0},this.setScissorTest=function(T){G0.setScissorTest(O0=T)},this.setOpaqueSort=function(T){U0=T},this.setTransparentSort=function(T){i=T},this.getClearColor=function(T){return T.copy(P0.getClearColor())},this.setClearColor=function(){P0.setClearColor(...arguments)},this.getClearAlpha=function(){return P0.getClearAlpha()},this.setClearAlpha=function(){P0.setClearAlpha(...arguments)},this.clear=function(T=!0,p=!0,o=!0){let d=0;if(T){let n=!1;if(b!==null){let C0=b.texture.format;n=_.has(C0)}if(n){let C0=b.texture.type,b0=M.has(C0),z0=P0.getClearColor(),v0=P0.getClearAlpha(),g0=z0.r,QJ=z0.g,XJ=z0.b;if(b0)F[0]=g0,F[1]=QJ,F[2]=XJ,F[3]=v0,g.clearBufferuiv(g.COLOR,0,F);else L[0]=g0,L[1]=QJ,L[2]=XJ,L[3]=v0,g.clearBufferiv(g.COLOR,0,L)}else d|=g.COLOR_BUFFER_BIT}if(p)d|=g.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0);if(o)d|=g.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);if(d!==0)g.clear(d)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),B=T},this.dispose=function(){Q.removeEventListener("webglcontextlost",S0,!1),Q.removeEventListener("webglcontextrestored",n0,!1),Q.removeEventListener("webglcontextcreationerror",ZJ,!1),P0.dispose(),M0.dispose(),L0.dispose(),m0.dispose(),y0.dispose(),DJ.dispose(),u.dispose(),P.dispose(),B0.dispose(),k0.dispose(),q0.dispose(),u0.dispose(),u0.removeEventListener("sessionstart",uZ),u0.removeEventListener("sessionend",lZ),E8.stop()};function S0(T){T.preventDefault(),P7("WebGLRenderer: Context Lost."),S=!0}function n0(){P7("WebGLRenderer: Context Restored."),S=!1;let T=t0.autoReset,p=K0.enabled,o=K0.autoUpdate,d=K0.needsUpdate,n=K0.type;c0(),t0.autoReset=T,K0.enabled=p,K0.autoUpdate=o,K0.needsUpdate=d,K0.type=n}function ZJ(T){a0("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function j0(T){let p=T.target;p.removeEventListener("dispose",j0),LJ(p)}function LJ(T){pJ(T),y0.remove(T)}function pJ(T){let p=y0.get(T).programs;if(p!==void 0){if(p.forEach(function(o){q0.releaseProgram(o)}),T.isShaderMaterial)q0.releaseShaderCache(T)}}this.renderBufferDirect=function(T,p,o,d,n,C0){if(p===null)p=A0;let b0=n.isMesh&&n.matrixWorld.determinantAffine()<0,z0=rY(T,p,o,d,n);G0.setMaterial(d,b0);let v0=o.index,g0=1;if(d.wireframe===!0){if(v0=P.getWireframeAttribute(o),v0===void 0)return;g0=2}let QJ=o.drawRange,XJ=o.attributes.position,h0=QJ.start*g0,HJ=(QJ.start+QJ.count)*g0;if(C0!==null)h0=Math.max(h0,C0.start*g0),HJ=Math.min(HJ,(C0.start+C0.count)*g0);if(v0!==null)h0=Math.max(h0,0),HJ=Math.min(HJ,v0.count);else if(XJ!==void 0&&XJ!==null)h0=Math.max(h0,0),HJ=Math.min(HJ,XJ.count);let fJ=HJ-h0;if(fJ<0||fJ===1/0)return;B0.setup(n,d,z0,o,v0);let IJ,VJ=Z0;if(v0!==null)IJ=j.get(v0),VJ=J0,VJ.setIndex(IJ);if(n.isMesh)if(d.wireframe===!0)G0.setLineWidth(d.wireframeLinewidth*i0()),VJ.setMode(g.LINES);else VJ.setMode(g.TRIANGLES);else if(n.isLine){let sJ=d.linewidth;if(sJ===void 0)sJ=1;if(G0.setLineWidth(sJ*i0()),n.isLineSegments)VJ.setMode(g.LINES);else if(n.isLineLoop)VJ.setMode(g.LINE_LOOP);else VJ.setMode(g.LINE_STRIP)}else if(n.isPoints)VJ.setMode(g.POINTS);else if(n.isSprite)VJ.setMode(g.TRIANGLES);if(n.isBatchedMesh)if(!s0.get("WEBGL_multi_draw")){let{_multiDrawStarts:sJ,_multiDrawCounts:x0,_multiDrawCount:eJ}=n,RJ=v0?j.get(v0).bytesPerElement:1,q8=y0.get(d).currentProgram.getUniforms();for(let iJ=0;iJ<eJ;iJ++)q8.setValue(g,"_gl_DrawID",iJ),VJ.render(sJ[iJ]/RJ,x0[iJ])}else VJ.renderMultiDraw(n._multiDrawStarts,n._multiDrawCounts,n._multiDrawCount);else if(n.isInstancedMesh)VJ.renderInstances(h0,fJ,n.count);else if(o.isInstancedBufferGeometry){let sJ=o._maxInstanceCount!==void 0?o._maxInstanceCount:1/0,x0=Math.min(o.instanceCount,sJ);VJ.renderInstances(h0,fJ,x0)}else VJ.render(h0,fJ)};function b9(T,p,o,d){if(B!==null&&T.isNodeMaterial)B.setObject(d,T);if($0===!0)r.setState(T,o,!1);if(T.transparent===!0&&T.side===_J&&T.forceSinglePass===!1)T.side=rJ,T.needsUpdate=!0,E7(T,p,d),T.side=J7,T.needsUpdate=!0,E7(T,p,d),T.side=_J;else E7(T,p,d)}this.compile=function(T,p,o=null){if(o===null)o=T;if(B!==null)B.renderStart(T,p,o);if(C=L0.get(o),C.init(p),D.push(C),o.traverseVisible(function(n){if(n.isLight&&n.layers.test(p.layers)){if(C.pushLight(n),n.castShadow)C.pushShadow(n)}}),T!==o)T.traverseVisible(function(n){if(n.isLight&&n.layers.test(p.layers)){if(C.pushLight(n),n.castShadow)C.pushShadow(n)}});if(C.setupLights(),B!==null)B.updateLights(C.state.lightsArray);if(E0=this.localClippingEnabled,$0=r.init(this.clippingPlanes,E0),$0===!0)r.setGlobalState(this.clippingPlanes,p);if(B!==null)K0.render(C.state.shadowsArray,o,p);let d=new Set;if(T.traverse(function(n){if(!(n.isMesh||n.isPoints||n.isLine||n.isSprite))return;let C0=n.material;if(C0)if(Array.isArray(C0))for(let b0=0;b0<C0.length;b0++){let z0=C0[b0];b9(z0,o,p,n),d.add(z0)}else b9(C0,o,p,n),d.add(C0)}),C=D.pop(),B!==null)B.renderEnd();return d},this.compileAsync=function(T,p,o=null){let d=this.compile(T,p,o);return new Promise((n)=>{function C0(){if(d.forEach(function(b0){let v0=y0.get(b0).currentProgram;if(v0===void 0||v0.isReady())d.delete(b0)}),d.size===0){n(T);return}setTimeout(C0,10)}if(s0.get("KHR_parallel_shader_compile")!==null)C0();else setTimeout(C0,10)})};let zQ=null;function oY(T){if(zQ)zQ(T)}function uZ(){E8.stop()}function lZ(){E8.start()}let E8=new DY;if(E8.setAnimationLoop(oY),typeof self!=="undefined")E8.setContext(self);this.setAnimationLoop=function(T){zQ=T,u0.setAnimationLoop(T),T===null?E8.stop():E8.start()},u0.addEventListener("sessionstart",uZ),u0.addEventListener("sessionend",lZ),this.render=function(T,p){if(p!==void 0&&p.isCamera!==!0){a0("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(B!==null)B.renderStart(T,p);let o=u0.enabled===!0&&u0.isPresenting===!0,d=R!==null&&(b===null||o)&&R.begin(V,b);if(T.matrixWorldAutoUpdate===!0)T.updateMatrixWorld();if(p.parent===null&&p.matrixWorldAutoUpdate===!0)p.updateMatrixWorld();if(u0.enabled===!0&&u0.isPresenting===!0&&(R===null||R.isCompositing()===!1)){if(u0.cameraAutoUpdate===!0)u0.updateCamera(p);p=u0.getCamera()}if(T.isScene===!0)T.onBeforeRender(V,T,p,b);if(C=L0.get(T,D.length),C.init(p),C.state.textureUnits=m0.getTextureUnits(),D.push(C),R0.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse),p.isArrayCamera)t.setFromArrayCamera(p);else m.setFromProjectionMatrix(R0,$Z,p.reversedDepth);if(E0=this.localClippingEnabled,$0=r.init(this.clippingPlanes,E0),A=M0.get(T,w.length),A.init(),w.push(A),this.info.render.frame++,u0.enabled===!0&&u0.isPresenting===!0){let b0=V.xr.getDepthSensingMesh();if(b0!==null)CQ(b0,p,-1/0,V.sortObjects)}if(CQ(T,p,0,V.sortObjects),A.finish(),B!==null)B.updateLights(C.state.lightsArray);if(V.sortObjects===!0)A.sort(U0,i);if(f0=u0.enabled===!1||u0.isPresenting===!1||u0.hasDepthSensing()===!1,f0)P0.addToRenderList(A,T);if(this.info.autoReset===!0)this.info.reset();if($0===!0)r.beginShadows();let n=C.state.shadowsArray;if(K0.render(n,T,p),$0===!0)r.endShadows();if((d&&R.hasRenderPass())===!1){let{opaque:b0,transmissive:z0}=A;if(C.setupLights(),p.isArrayCamera){let v0=p.cameras;if(z0.length>0)for(let g0=0,QJ=v0.length;g0<QJ;g0++){let XJ=v0[g0];cZ(b0,z0,T,XJ)}if(f0)P0.render(T);for(let g0=0,QJ=v0.length;g0<QJ;g0++){let XJ=v0[g0];dZ(A,T,XJ,XJ.viewport)}}else{if(z0.length>0)cZ(b0,z0,T,p);if(f0)P0.render(T);dZ(A,T,p)}}if(b!==null&&h===0)m0.updateMultisampleRenderTarget(b),m0.updateRenderTargetMipmap(b);if(d)R.end(V);if(T.isScene===!0)T.onAfterRender(V,T,p);if(B0.resetDefaultState(),Q0=-1,c=null,D.pop(),D.length>0){if(C=D[D.length-1],m0.setTextureUnits(C.state.textureUnits),$0===!0)r.setGlobalState(V.clippingPlanes,C.state.camera)}else C=null;if(w.pop(),w.length>0)A=w[w.length-1];else A=null;if(B!==null)B.renderEnd()};function CQ(T,p,o,d){if(T.visible===!1)return;if(T.layers.test(p.layers)){if(T.isGroup)o=T.renderOrder;else if(T.isLOD){if(T.autoUpdate===!0)T.update(p)}else if(T.isLight){if(C.pushLight(T),T.castShadow)C.pushShadow(T)}else if(T.isSprite){let b0=p.isArrayCamera?t:m;if(!T.frustumCulled||T.intersectsFrustum(b0)){if(d)T0.setFromMatrixPosition(T.matrixWorld).applyMatrix4(R0);let z0=u.update(T),v0=T.material;if(v0.visible)A.push(T,z0,v0,o,T0.z,null,p)}}else if(T.isMesh||T.isLine||T.isPoints){let b0=p.isArrayCamera?t:m;if(!T.frustumCulled||T.intersectsFrustum(b0)){let z0=u.update(T),v0=T.material;if(d){if(T.boundingSphere!==void 0){if(T.boundingSphere===null)T.computeBoundingSphere();T0.copy(T.boundingSphere.center)}else{if(z0.boundingSphere===null)z0.computeBoundingSphere();T0.copy(z0.boundingSphere.center)}T0.applyMatrix4(T.matrixWorld).applyMatrix4(R0)}if(Array.isArray(v0)){let g0=z0.groups;for(let QJ=0,XJ=g0.length;QJ<XJ;QJ++){let h0=g0[QJ],HJ=v0[h0.materialIndex];if(HJ&&HJ.visible)A.push(T,z0,HJ,o,T0.z,h0,p)}}else if(v0.visible)A.push(T,z0,v0,o,T0.z,null,p)}}}let C0=T.children;for(let b0=0,z0=C0.length;b0<z0;b0++)CQ(C0[b0],p,o,d)}function dZ(T,p,o,d){let{opaque:n,transmissive:C0,transparent:b0}=T;if(C.setupLightsView(o),$0===!0)r.setGlobalState(V.clippingPlanes,o);if(d)G0.viewport(e.copy(d));if(n.length>0)Q6(n,p,o);if(C0.length>0)Q6(C0,p,o);if(b0.length>0)Q6(b0,p,o);G0.buffers.depth.setTest(!0),G0.buffers.depth.setMask(!0),G0.buffers.color.setMask(!0),G0.setPolygonOffset(!1)}function cZ(T,p,o,d){if((o.isScene===!0?o.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[d.id]===void 0){let h0=s0.has("EXT_color_buffer_half_float")||s0.has("EXT_color_buffer_float");C.state.transmissionRenderTarget[d.id]=new q9(1,1,{generateMipmaps:!0,type:h0?w9:B9,minFilter:K8,samples:Math.max(4,EJ.samples),stencilBuffer:K,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:UJ.workingColorSpace})}let C0=C.state.transmissionRenderTarget[d.id],b0=d.viewport||e;C0.setSize(b0.z*V.transmissionResolutionScale,b0.w*V.transmissionResolutionScale);let z0=V.getRenderTarget(),v0=V.getActiveCubeFace(),g0=V.getActiveMipmapLevel();if(V.setRenderTarget(C0),V.getClearColor(s),l=V.getClearAlpha(),l<1)V.setClearColor(16777215,0.5);if(V.clear(),f0)P0.render(o);let QJ=V.toneMapping;V.toneMapping=T9;let XJ=d.viewport;if(d.viewport!==void 0)d.viewport=void 0;if(C.setupLightsView(d),$0===!0)r.setGlobalState(V.clippingPlanes,d);if(Q6(T,o,d),m0.updateMultisampleRenderTarget(C0),m0.updateRenderTargetMipmap(C0),s0.has("WEBGL_multisampled_render_to_texture")===!1){let h0=!1;for(let HJ=0,fJ=p.length;HJ<fJ;HJ++){let IJ=p[HJ],{object:VJ,geometry:sJ,material:x0,group:eJ}=IJ;if(x0.side===_J&&VJ.layers.test(d.layers)){let RJ=x0.side;x0.side=rJ,x0.needsUpdate=!0,nZ(VJ,o,d,sJ,x0,eJ),x0.side=RJ,x0.needsUpdate=!0,h0=!0}}if(h0===!0)m0.updateMultisampleRenderTarget(C0),m0.updateRenderTargetMipmap(C0)}if(V.setRenderTarget(z0,v0,g0),V.setClearColor(s,l),XJ!==void 0)d.viewport=XJ;V.toneMapping=QJ}function Q6(T,p,o){let d=p.isScene===!0?p.overrideMaterial:null;for(let n=0,C0=T.length;n<C0;n++){let b0=T[n],{object:z0,geometry:v0,group:g0}=b0,QJ=b0.material;if(QJ.allowOverride===!0&&d!==null)QJ=d;if(z0.layers.test(o.layers))nZ(z0,p,o,v0,QJ,g0)}}function nZ(T,p,o,d,n,C0){if(B!==null&&n.isNodeMaterial)B.setObject(T,n);if(T.onBeforeRender(V,p,o,d,n,C0),T.modelViewMatrix.multiplyMatrices(o.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),n.onBeforeRender(V,p,o,d,T,C0),n.transparent===!0&&n.side===_J&&n.forceSinglePass===!1)n.side=rJ,n.needsUpdate=!0,V.renderBufferDirect(o,p,d,n,T,C0),n.side=J7,n.needsUpdate=!0,V.renderBufferDirect(o,p,d,n,T,C0),n.side=_J;else V.renderBufferDirect(o,p,d,n,T,C0);T.onAfterRender(V,p,o,d,n,C0)}function sZ(T){let p=0;for(let o of T)if(o.texture!==null)p++;return p}function E7(T,p,o){if(p.isScene!==!0)p=A0;let d=y0.get(T),n=C.state.lights,C0=C.state.shadowsArray,b0=n.state.version,z0=q0.getParameters(T,n.state,C0,p,o,C.state.lightProbeGridArray),v0=q0.getProgramCacheKey(z0),g0=d.programs;d.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?p.environment:null,d.fog=p.fog;let QJ=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;if(d.envMap=DJ.get(T.envMap||d.environment,QJ),d.envMapRotation=d.environment!==null&&T.envMap===null?p.environmentRotation:T.envMapRotation,g0===void 0)T.addEventListener("dispose",j0),g0=new Map,d.programs=g0,d.programVariants=new Map;let XJ=g0.get(v0);if(XJ!==void 0){if(d.currentProgram===XJ&&d.lightsStateVersion===b0)return oZ(T,z0),XJ}else{if(z0.uniforms=q0.getUniforms(T),B!==null&&T.isNodeMaterial)B.build(T,o,z0);T.onBeforeCompile(z0,V),XJ=q0.acquireProgram(z0,v0),g0.set(v0,XJ),d.uniforms=z0.uniforms}let h0=d.uniforms;if(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)h0.clippingPlanes=r.uniform;if(oZ(T,z0),d.needsLights=eY(T),d.lightsStateVersion=b0,d.needsLights)h0.ambientLightColor.value=n.state.ambient,h0.lightProbe.value=n.state.probe,h0.sunLights.value=n.state.sun,h0.sunLightShadows.value=n.state.sunShadow,h0.directionalLights.value=n.state.directional,h0.directionalLightShadows.value=n.state.directionalShadow,h0.spotLights.value=n.state.spot,h0.spotLightShadows.value=n.state.spotShadow,h0.rectAreaLights.value=n.state.rectArea,h0.ltc_1.value=n.state.rectAreaLTC1,h0.ltc_2.value=n.state.rectAreaLTC2,h0.pointLights.value=n.state.point,h0.pointLightShadows.value=n.state.pointShadow,h0.hemisphereLights.value=n.state.hemi,h0.sunShadowMatrix.value=n.state.sunShadowMatrix,h0.sunShadowCascade.value=n.state.sunShadowCascade,h0.directionalShadowMatrix.value=n.state.directionalShadowMatrix,h0.spotLightMatrix.value=n.state.spotLightMatrix,h0.spotLightMap.value=n.state.spotLightMap,h0.pointShadowMatrix.value=n.state.pointShadowMatrix;return d.numLightProbeGrids=sZ(C.state.lightProbeGridArray),d.currentProgram=XJ,d.uniformsList=null,XJ}function aY(T,p,o,d,n){let C0=y0.get(T),b0=C0.currentProgram.id+","+d+","+n,z0=C0.programVariants.get(b0);if(z0===void 0)z0=E7(T,p,o),C0.programVariants.set(b0,z0);else C0.currentProgram=z0,C0.uniformsList=null,C0.outputColorSpace=d,C0.toneMapping=n;return z0}function iZ(T){if(T.uniformsList===null){let p=T.currentProgram.getUniforms();T.uniformsList=i7.seqWithValue(p.seq,T.uniforms)}return T.uniformsList}function oZ(T,p){let o=y0.get(T);o.outputColorSpace=p.outputColorSpace,o.batching=p.batching,o.batchingColor=p.batchingColor,o.instancing=p.instancing,o.instancingColor=p.instancingColor,o.instancingMorph=p.instancingMorph,o.skinning=p.skinning,o.morphTargets=p.morphTargets,o.morphNormals=p.morphNormals,o.morphColors=p.morphColors,o.morphTargetsCount=p.morphTargetsCount,o.numClippingPlanes=p.numClippingPlanes,o.numIntersection=p.numClipIntersection,o.vertexAlphas=p.vertexAlphas,o.vertexTangents=p.vertexTangents,o.toneMapping=p.toneMapping}function rY(T,p,o,d,n){if(p.isScene!==!0)p=A0;m0.resetTextureUnits();let C0=p.fog,b0=d.isMeshStandardMaterial||d.isMeshLambertMaterial||d.isMeshPhongMaterial?p.environment:null,z0=b===null?V.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:UJ.workingColorSpace,v0=d.isMeshStandardMaterial||d.isMeshLambertMaterial&&!d.envMap||d.isMeshPhongMaterial&&!d.envMap,g0=DJ.get(d.envMap||b0,v0),QJ=d.vertexColors===!0&&!!o.attributes.color&&o.attributes.color.itemSize===4,XJ=!!o.attributes.tangent&&(!!d.normalMap||d.anisotropy>0),h0=!!o.morphAttributes.position,HJ=!!o.morphAttributes.normal,fJ=!!o.morphAttributes.color,IJ=T9;if(d.toneMapped){if(b===null||b.isXRRenderTarget===!0)IJ=V.toneMapping}let VJ=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,sJ=VJ!==void 0?VJ.length:0,x0=y0.get(d),eJ=C.state.lights;if($0===!0){if(E0===!0||T!==c){let PJ=T===c&&d.id===Q0;r.setState(d,T,PJ)}}let RJ=!1,q8=!1;if(d.version===x0.__version){if(x0.needsLights&&x0.lightsStateVersion!==eJ.state.version)RJ=!0;else if(n.isBatchedMesh&&x0.batching===!1)RJ=!0;else if(!n.isBatchedMesh&&x0.batching===!0)RJ=!0;else if(n.isBatchedMesh&&x0.batchingColor===!0&&n._colorsTexture===null)RJ=!0;else if(n.isBatchedMesh&&x0.batchingColor===!1&&n._colorsTexture!==null)RJ=!0;else if(n.isInstancedMesh&&x0.instancing===!1)RJ=!0;else if(!n.isInstancedMesh&&x0.instancing===!0)RJ=!0;else if(n.isSkinnedMesh&&x0.skinning===!1)RJ=!0;else if(!n.isSkinnedMesh&&x0.skinning===!0)RJ=!0;else if(n.isInstancedMesh&&x0.instancingColor===!0&&n.instanceColor===null)RJ=!0;else if(n.isInstancedMesh&&x0.instancingColor===!1&&n.instanceColor!==null)RJ=!0;else if(n.isInstancedMesh&&x0.instancingMorph===!0&&n.morphTexture===null)RJ=!0;else if(n.isInstancedMesh&&x0.instancingMorph===!1&&n.morphTexture!==null)RJ=!0;else if(x0.envMap!==g0)RJ=!0;else if(d.fog===!0&&x0.fog!==C0)RJ=!0;else if(x0.numClippingPlanes!==void 0&&(x0.numClippingPlanes!==r.numPlanes||x0.numIntersection!==r.numIntersection))RJ=!0;else if(x0.vertexAlphas!==QJ)RJ=!0;else if(x0.vertexTangents!==XJ)RJ=!0;else if(x0.morphTargets!==h0)RJ=!0;else if(x0.morphNormals!==HJ)RJ=!0;else if(x0.morphColors!==fJ)RJ=!0;else if(x0.morphTargetsCount!==sJ)RJ=!0;else if(x0.numLightProbeGrids!==sZ(C.state.lightProbeGridArray))RJ=!0;else if(x0.outputColorSpace!==z0||x0.toneMapping!==IJ)q8=!0}else RJ=!0,x0.__version=d.version;let iJ=x0.currentProgram;if(RJ===!0||q8===!0){if(iJ=q8===!0?aY(d,p,n,z0,IJ):E7(d,p,n),B&&d.isNodeMaterial)B.onUpdateProgram(d,iJ,x0)}let $6=!1,r9=!1,F8=!1,qJ=iJ.getUniforms(),lJ=x0.uniforms;if(G0.useProgram(iJ.program))$6=!0,r9=!0,F8=!0;if(d.id!==Q0)Q0=d.id,r9=!0;if($6||c!==T){if(G0.buffers.depth.getReversed()&&T.reversedDepth!==!0)T._reversedDepth=!0,T.updateProjectionMatrix();qJ.setValue(g,"projectionMatrix",T.projectionMatrix),qJ.setValue(g,"viewMatrix",T.matrixWorldInverse);let mJ=qJ.map.cameraPosition;if(mJ!==void 0)mJ.setValue(g,_0.setFromMatrixPosition(T.matrixWorld));if(EJ.logarithmicDepthBuffer)qJ.setValue(g,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2));if(d.isMeshPhongMaterial||d.isMeshToonMaterial||d.isMeshLambertMaterial||d.isMeshBasicMaterial||d.isMeshStandardMaterial||d.isShaderMaterial)qJ.setValue(g,"isOrthographic",T.isOrthographicCamera===!0);if(c!==T)c=T,r9=!0,F8=!0}if(x0.needsLights){if(eJ.state.sunShadowMap.length>0)qJ.setValue(g,"sunShadowMap",eJ.state.sunShadowMap,m0);if(eJ.state.directionalShadowMap.length>0)qJ.setValue(g,"directionalShadowMap",eJ.state.directionalShadowMap,m0);if(eJ.state.spotShadowMap.length>0)qJ.setValue(g,"spotShadowMap",eJ.state.spotShadowMap,m0);if(eJ.state.pointShadowMap.length>0)qJ.setValue(g,"pointShadowMap",eJ.state.pointShadowMap,m0)}if(n.isSkinnedMesh){qJ.setOptional(g,n,"bindMatrix"),qJ.setOptional(g,n,"bindMatrixInverse");let PJ=n.skeleton;if(PJ){if(PJ.boneTexture===null)PJ.computeBoneTexture();qJ.setValue(g,"boneTexture",PJ.boneTexture,m0)}}if(n.isBatchedMesh){if(qJ.setOptional(g,n,"batchingTexture"),qJ.setValue(g,"batchingTexture",n._matricesTexture,m0),qJ.setOptional(g,n,"batchingIdTexture"),qJ.setValue(g,"batchingIdTexture",n._indirectTexture,m0),qJ.setOptional(g,n,"batchingColorTexture"),n._colorsTexture!==null)qJ.setValue(g,"batchingColorTexture",n._colorsTexture,m0)}let R9=o.morphAttributes;if(R9.position!==void 0||R9.normal!==void 0||R9.color!==void 0)y.update(n,o,iJ);if(r9||x0.receiveShadow!==n.receiveShadow)x0.receiveShadow=n.receiveShadow,qJ.setValue(g,"receiveShadow",n.receiveShadow);if((d.isMeshStandardMaterial||d.isMeshLambertMaterial||d.isMeshPhongMaterial)&&d.envMap===null&&p.environment!==null)lJ.envMapIntensity.value=p.environmentIntensity;if(lJ.dfgLUT!==void 0)lJ.dfgLUT.value=sE();if(r9){if(qJ.setValue(g,"toneMappingExposure",V.toneMappingExposure),x0.needsLights)tY(lJ,F8);if(C0&&d.fog===!0)Y0.refreshFogUniforms(lJ,C0);if(Y0.refreshMaterialUniforms(lJ,d,D0,F0,C.state.transmissionRenderTarget[T.id]),x0.needsLights&&x0.numLightProbeGrids>0){let PJ=I,mJ=0;for(let y9 of C.state.lightProbeGridArray){if(y9.texture===null)continue;PJ.textures[mJ]=y9.texture,PJ.min[mJ]=y9.boundingBox.min,PJ.max[mJ]=y9.boundingBox.max,PJ.resolution[mJ]=y9.resolution,mJ++}for(let y9 in PJ)PJ[y9].length=mJ;lJ.probesSH.value=PJ.textures,lJ.probesMin.value=PJ.min,lJ.probesMax.value=PJ.max,lJ.probesResolution.value=PJ.resolution}i7.upload(g,iZ(x0),lJ,m0)}if(d.isShaderMaterial&&d.uniformsNeedUpdate===!0)i7.upload(g,iZ(x0),lJ,m0),d.uniformsNeedUpdate=!1;if(d.isSpriteMaterial)qJ.setValue(g,"center",n.center);if(qJ.setValue(g,"modelViewMatrix",n.modelViewMatrix),qJ.setValue(g,"normalMatrix",n.normalMatrix),qJ.setValue(g,"modelMatrix",n.matrixWorld),d.uniformsGroups!==void 0){let PJ=d.uniformsGroups;for(let mJ=0,y9=PJ.length;mJ<y9;mJ++){let rZ=PJ[mJ];k0.update(rZ,iJ),k0.bind(rZ,iJ)}}return iJ}function tY(T,p){T.ambientLightColor.needsUpdate=p,T.lightProbe.needsUpdate=p,T.sunLights.needsUpdate=p,T.sunLightShadows.needsUpdate=p,T.directionalLights.needsUpdate=p,T.directionalLightShadows.needsUpdate=p,T.pointLights.needsUpdate=p,T.pointLightShadows.needsUpdate=p,T.spotLights.needsUpdate=p,T.spotLightShadows.needsUpdate=p,T.rectAreaLights.needsUpdate=p,T.hemisphereLights.needsUpdate=p}function eY(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return f},this.getActiveMipmapLevel=function(){return h},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(T,p,o){let d=y0.get(T);if(d.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,d.__autoAllocateDepthBuffer===!1)d.__useRenderToTexture=!1;y0.get(T.texture).__webglTexture=p,y0.get(T.depthTexture).__webglTexture=d.__autoAllocateDepthBuffer?void 0:o,d.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,p){let o=y0.get(T);o.__webglFramebuffer=p,o.__useDefaultFramebuffer=p===void 0},this.setRenderTarget=function(T,p=0,o=0){b=T,f=p,h=o;let d=null,n=!1,C0=!1;if(T){let z0=y0.get(T);if(z0.__useDefaultFramebuffer!==void 0){G0.bindFramebuffer(g.FRAMEBUFFER,z0.__webglFramebuffer),e.copy(T.viewport),N0.copy(T.scissor),I0=T.scissorTest,G0.viewport(e),G0.scissor(N0),G0.setScissorTest(I0),Q0=-1;return}else if(z0.__webglFramebuffer===void 0)m0.setupRenderTarget(T);else if(z0.__hasExternalTextures)m0.rebindTextures(T,y0.get(T.texture).__webglTexture,y0.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let QJ=T.depthTexture;if(z0.__boundDepthTexture!==QJ){if(QJ!==null&&y0.has(QJ)&&(T.width!==QJ.image.width||T.height!==QJ.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");m0.setupDepthRenderbuffer(T)}}let v0=T.texture;if(v0.isData3DTexture||v0.isDataArrayTexture||v0.isCompressedArrayTexture)C0=!0;let g0=y0.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget){if(Array.isArray(g0[p]))d=g0[p][o];else d=g0[p];n=!0}else if(T.samples>0&&m0.useMultisampledRTT(T)===!1)d=y0.get(T).__webglMultisampledFramebuffer;else if(Array.isArray(g0))d=g0[o];else d=g0;e.copy(T.viewport),N0.copy(T.scissor),I0=T.scissorTest}else e.copy(H0).multiplyScalar(D0).floor(),N0.copy(a).multiplyScalar(D0).floor(),I0=O0;if(o!==0)d=k;if(G0.bindFramebuffer(g.FRAMEBUFFER,d))G0.drawBuffers(T,d);if(G0.viewport(e),G0.scissor(N0),G0.setScissorTest(I0),n){let z0=y0.get(T.texture);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_CUBE_MAP_POSITIVE_X+p,z0.__webglTexture,o)}else if(C0){let z0=p;for(let v0=0;v0<T.textures.length;v0++){let g0=y0.get(T.textures[v0]);g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+v0,g0.__webglTexture,o,z0)}}else if(T!==null&&o!==0){let z0=y0.get(T.texture);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,z0.__webglTexture,o)}Q0=-1};function aZ(T){let p=y0.get(T);if(p.__readFormat!==T.format||p.__readType!==T.type)p.__readFormat=T.format,p.__readType=T.type,p.__formatReadable=EJ.textureFormatReadable(T.format),p.__typeReadable=EJ.textureTypeReadable(T.type);return p}if(this.readRenderTargetPixels=function(T,p,o,d,n,C0,b0,z0=0){if(!(T&&T.isWebGLRenderTarget)){a0("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let v0=y0.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&b0!==void 0){if(v0=v0[b0],Array.isArray(v0))v0=v0[0]}if(v0){G0.bindFramebuffer(g.FRAMEBUFFER,v0);try{let g0=T.textures[z0],QJ=g0.format,XJ=g0.type;if(T.textures.length>1)g.readBuffer(g.COLOR_ATTACHMENT0+z0);let h0=aZ(g0);if(h0.__formatReadable===!1){a0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(h0.__typeReadable===!1){a0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(p>=0&&p<=T.width-d&&(o>=0&&o<=T.height-n))g.readPixels(p,o,d,n,V0.convert(QJ),V0.convert(XJ),C0)}finally{let g0=b!==null?y0.get(b).__webglFramebuffer:null;G0.bindFramebuffer(g.FRAMEBUFFER,g0)}}},this.readRenderTargetPixelsAsync=async function(T,p,o,d,n,C0,b0,z0=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let v0=y0.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&b0!==void 0){if(v0=v0[b0],Array.isArray(v0))v0=v0[0]}if(v0)if(p>=0&&p<=T.width-d&&(o>=0&&o<=T.height-n)){G0.bindFramebuffer(g.FRAMEBUFFER,v0);let g0=T.textures[z0],QJ=g0.format,XJ=g0.type;if(T.textures.length>1)g.readBuffer(g.COLOR_ATTACHMENT0+z0);let h0=aZ(g0);if(h0.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(h0.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let HJ=g.createBuffer();g.bindBuffer(g.PIXEL_PACK_BUFFER,HJ),g.bufferData(g.PIXEL_PACK_BUFFER,C0.byteLength,g.STREAM_READ),g.readPixels(p,o,d,n,V0.convert(QJ),V0.convert(XJ),0),g.bindBuffer(g.PIXEL_PACK_BUFFER,null);let fJ=b!==null?y0.get(b).__webglFramebuffer:null;G0.bindFramebuffer(g.FRAMEBUFFER,fJ);let IJ=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);return g.flush(),await kW(g,IJ,4),g.bindBuffer(g.PIXEL_PACK_BUFFER,HJ),g.getBufferSubData(g.PIXEL_PACK_BUFFER,0,C0),g.bindBuffer(g.PIXEL_PACK_BUFFER,null),g.deleteBuffer(HJ),g.deleteSync(IJ),C0}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,p=null,o=0){let d=Math.pow(2,-o),n=Math.floor(T.image.width*d),C0=Math.floor(T.image.height*d),b0=p!==null?p.x:0,z0=p!==null?p.y:0;m0.setTexture2D(T,0),g.copyTexSubImage2D(g.TEXTURE_2D,o,0,0,b0,z0,n,C0),G0.unbindTexture()},this.copyTextureToTexture=function(T,p,o=null,d=null,n=0,C0=0){let b0,z0,v0,g0,QJ,XJ,h0,HJ,fJ,IJ=T.isCompressedTexture?T.mipmaps[C0]:T.image;if(o!==null)b0=o.max.x-o.min.x,z0=o.max.y-o.min.y,v0=o.isBox3?o.max.z-o.min.z:1,g0=o.min.x,QJ=o.min.y,XJ=o.isBox3?o.min.z:0;else{let qJ=Math.pow(2,-n);if(b0=Math.floor(IJ.width*qJ),z0=Math.floor(IJ.height*qJ),T.isDataArrayTexture)v0=IJ.depth;else if(T.isData3DTexture)v0=Math.floor(IJ.depth*qJ);else v0=1;g0=0,QJ=0,XJ=0}if(d!==null)h0=d.x,HJ=d.y,fJ=d.z;else h0=0,HJ=0,fJ=0;let VJ=V0.convert(p.format),sJ=V0.convert(p.type),x0;if(p.isData3DTexture)m0.setTexture3D(p,0),x0=g.TEXTURE_3D;else if(p.isDataArrayTexture||p.isCompressedArrayTexture)m0.setTexture2DArray(p,0),x0=g.TEXTURE_2D_ARRAY;else m0.setTexture2D(p,0),x0=g.TEXTURE_2D;G0.activeTexture(g.TEXTURE0),G0.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,p.flipY),G0.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,p.premultiplyAlpha),G0.pixelStorei(g.UNPACK_ALIGNMENT,p.unpackAlignment);let eJ=G0.getParameter(g.UNPACK_ROW_LENGTH),RJ=G0.getParameter(g.UNPACK_IMAGE_HEIGHT),q8=G0.getParameter(g.UNPACK_SKIP_PIXELS),iJ=G0.getParameter(g.UNPACK_SKIP_ROWS),$6=G0.getParameter(g.UNPACK_SKIP_IMAGES);G0.pixelStorei(g.UNPACK_ROW_LENGTH,IJ.width),G0.pixelStorei(g.UNPACK_IMAGE_HEIGHT,IJ.height),G0.pixelStorei(g.UNPACK_SKIP_PIXELS,g0),G0.pixelStorei(g.UNPACK_SKIP_ROWS,QJ),G0.pixelStorei(g.UNPACK_SKIP_IMAGES,XJ);let r9=T.isDataArrayTexture||T.isData3DTexture,F8=p.isDataArrayTexture||p.isData3DTexture;if(T.isDepthTexture){let qJ=y0.get(T),lJ=y0.get(p),R9=y0.get(qJ.__renderTarget),PJ=y0.get(lJ.__renderTarget);G0.bindFramebuffer(g.READ_FRAMEBUFFER,R9.__webglFramebuffer),G0.bindFramebuffer(g.DRAW_FRAMEBUFFER,PJ.__webglFramebuffer);for(let mJ=0;mJ<v0;mJ++){if(r9)g.framebufferTextureLayer(g.READ_FRAMEBUFFER,g.COLOR_ATTACHMENT0,y0.get(T).__webglTexture,n,XJ+mJ),g.framebufferTextureLayer(g.DRAW_FRAMEBUFFER,g.COLOR_ATTACHMENT0,y0.get(p).__webglTexture,C0,fJ+mJ);g.blitFramebuffer(g0,QJ,g0+b0,QJ+z0,h0,HJ,h0+b0,HJ+z0,g.DEPTH_BUFFER_BIT,g.NEAREST)}G0.bindFramebuffer(g.READ_FRAMEBUFFER,null),G0.bindFramebuffer(g.DRAW_FRAMEBUFFER,null)}else if(n!==0||T.isRenderTargetTexture||y0.has(T)){let qJ=y0.get(T),lJ=y0.get(p);G0.bindFramebuffer(g.READ_FRAMEBUFFER,v),G0.bindFramebuffer(g.DRAW_FRAMEBUFFER,z);for(let R9=0;R9<v0;R9++){if(r9)g.framebufferTextureLayer(g.READ_FRAMEBUFFER,g.COLOR_ATTACHMENT0,qJ.__webglTexture,n,XJ+R9);else g.framebufferTexture2D(g.READ_FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,qJ.__webglTexture,n);if(F8)g.framebufferTextureLayer(g.DRAW_FRAMEBUFFER,g.COLOR_ATTACHMENT0,lJ.__webglTexture,C0,fJ+R9);else g.framebufferTexture2D(g.DRAW_FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,lJ.__webglTexture,C0);if(n!==0)g.blitFramebuffer(g0,QJ,g0+b0,QJ+z0,h0,HJ,h0+b0,HJ+z0,g.COLOR_BUFFER_BIT,g.NEAREST);else if(F8)g.copyTexSubImage3D(x0,C0,h0,HJ,fJ+R9,g0,QJ,b0,z0);else g.copyTexSubImage2D(x0,C0,h0,HJ,g0,QJ,b0,z0)}G0.bindFramebuffer(g.READ_FRAMEBUFFER,null),G0.bindFramebuffer(g.DRAW_FRAMEBUFFER,null)}else if(F8)if(T.isDataTexture||T.isData3DTexture)g.texSubImage3D(x0,C0,h0,HJ,fJ,b0,z0,v0,VJ,sJ,IJ.data);else if(p.isCompressedArrayTexture)g.compressedTexSubImage3D(x0,C0,h0,HJ,fJ,b0,z0,v0,VJ,IJ.data);else g.texSubImage3D(x0,C0,h0,HJ,fJ,b0,z0,v0,VJ,sJ,IJ);else if(T.isDataTexture)g.texSubImage2D(g.TEXTURE_2D,C0,h0,HJ,b0,z0,VJ,sJ,IJ.data);else if(T.isCompressedTexture)g.compressedTexSubImage2D(g.TEXTURE_2D,C0,h0,HJ,IJ.width,IJ.height,VJ,IJ.data);else g.texSubImage2D(g.TEXTURE_2D,C0,h0,HJ,b0,z0,VJ,sJ,IJ);if(G0.pixelStorei(g.UNPACK_ROW_LENGTH,eJ),G0.pixelStorei(g.UNPACK_IMAGE_HEIGHT,RJ),G0.pixelStorei(g.UNPACK_SKIP_PIXELS,q8),G0.pixelStorei(g.UNPACK_SKIP_ROWS,iJ),G0.pixelStorei(g.UNPACK_SKIP_IMAGES,$6),C0===0&&p.generateMipmaps===!0&&p.mipmapsAutoUpdate===!0)g.generateMipmap(x0);G0.unbindTexture()},this.initRenderTarget=function(T){if(y0.get(T).__webglFramebuffer===void 0)m0.setupRenderTarget(T)},this.initTexture=function(T){if(T.isCubeTexture)m0.setTextureCube(T,0);else if(T.isData3DTexture)m0.setTexture3D(T,0);else if(T.isDataArrayTexture||T.isCompressedArrayTexture)m0.setTexture2DArray(T,0);else m0.setTexture2D(T,0);G0.unbindTexture()},this.resetState=function(){f=0,h=0,b=null,G0.reset(),B0.reset()},typeof __THREE_DEVTOOLS__!=="undefined")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $Z}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(J){this._outputColorSpace=J;let Q=this.getContext();Q.drawingBufferColorSpace=UJ._getDrawingBufferColorSpace(J),Q.unpackColorSpace=UJ._getUnpackColorSpace()}}class bZ extends K7{constructor(){super();this.name="RoomEnvironment",this.position.y=-3.5;let J=new r0;J.deleteAttribute("uv");let Q=new D9({side:rJ}),$=new D9,Z=new DQ(16777215,900,28,2);Z.position.set(0.418,16.199,0.3),this.add(Z);let K=new AJ(J,Q);K.position.set(-0.757,13.219,0.717),K.scale.set(31.713,28.305,28.591),this.add(K);let W=new W7(J,$,6),Y=new jJ;Y.position.set(-10.906,2.009,1.846),Y.rotation.set(0,-0.195,0),Y.scale.set(2.328,7.905,4.651),Y.updateMatrix(),W.setMatrixAt(0,Y.matrix),Y.position.set(-5.607,-0.754,-0.758),Y.rotation.set(0,0.994,0),Y.scale.set(1.97,1.534,3.955),Y.updateMatrix(),W.setMatrixAt(1,Y.matrix),Y.position.set(6.167,0.857,7.803),Y.rotation.set(0,0.561,0),Y.scale.set(3.927,6.285,3.687),Y.updateMatrix(),W.setMatrixAt(2,Y.matrix),Y.position.set(-2.017,0.018,6.124),Y.rotation.set(0,0.333,0),Y.scale.set(2.002,4.566,2.064),Y.updateMatrix(),W.setMatrixAt(3,Y.matrix),Y.position.set(2.291,-0.756,-2.621),Y.rotation.set(0,-0.286,0),Y.scale.set(1.546,1.552,1.496),Y.updateMatrix(),W.setMatrixAt(4,Y.matrix),Y.position.set(-2.193,-0.369,-5.547),Y.rotation.set(0,0.516,0),Y.scale.set(3.875,3.487,2.986),Y.updateMatrix(),W.setMatrixAt(5,Y.matrix),this.add(W);let X=new AJ(J,U7(50));X.position.set(-16.116,14.37,8.208),X.scale.set(0.1,2.428,2.739),this.add(X);let H=new AJ(J,U7(50));H.position.set(-16.109,18.021,-8.207),H.scale.set(0.1,2.425,2.751),this.add(H);let U=new AJ(J,U7(17));U.position.set(14.904,12.198,-1.832),U.scale.set(0.15,4.265,6.331),this.add(U);let N=new AJ(J,U7(43));N.position.set(-0.462,8.89,14.52),N.scale.set(4.38,5.441,0.088),this.add(N);let q=new AJ(J,U7(20));q.position.set(3.235,11.486,-12.541),q.scale.set(2.5,2,0.1),this.add(q);let E=new AJ(J,U7(100));E.position.set(0,20,0),E.scale.set(1,0.1,1),this.add(E)}dispose(){let J=new Set;this.traverse((Q)=>{if(Q.isMesh)J.add(Q.geometry),J.add(Q.material)});for(let Q of J)Q.dispose()}}function U7(J){return new UQ({color:0,emissive:16777215,emissiveIntensity:J})}var iE={0:"00 20 24 04 00",1:"03 14 10",2:"04 24 22 00 20",3:"04 24 20 00|22 02",4:"04 02 22|24 20",5:"24 04 02 22 20 00",6:"24 04 00 20 22 02",7:"04 24 10",8:"00 20 24 04 00|02 22",9:"22 02 04 24 20 00",A:"00 03 14 23 20|02 22",B:"00 04 14 23 12 21 10 00|02 12",C:"24 04 00 20",D:"00 04 14 23 21 10 00",E:"24 04 00 20|02 12",F:"24 04 00|02 12",G:"24 04 00 20 22 12",H:"04 00|24 20|02 22",I:"04 24|14 10|00 20",J:"24 21 10 01",K:"04 00|24 02 20",L:"04 00 20",M:"00 04 12 24 20",N:"00 04 20 24",O:"00 20 24 04 00",P:"00 04 24 22 02",Q:"00 20 24 04 00|11 20",R:"00 04 24 22 02 20",S:"24 04 02 22 20 00",T:"04 24|14 10",U:"04 00 20 24",V:"04 10 24",W:"04 00 12 20 24",X:"00 24|04 20",Y:"04 12 24|12 10",Z:"04 24 00 20"};function oE(J,Q=""){return(J==="number"?/\d/.exec(Q)?.[0]:/[A-Za-z]/.exec(Q.normalize("NFD"))?.[0]?.toUpperCase())??(J==="number"?"1":"A")}function jY(J,Q,$){let{add:Z,standard:K,glossy:W}=Q,Y=iE[oE(J.shape,J.text)].split("|").map((L)=>L.split(" ").map((I)=>[Number(I[0])*0.58,(2-Number(I[1]))*0.48])),X=Y.flat().map((L)=>L[0]),H=(Math.min(...X)+Math.max(...X))/2;for(let L of Y)L.forEach((I,A)=>{L[A]=[I[0]-H,I[1]]});let U=K(wJ("sponge",J.tiers[0]?.sponge??"vanilla"),0.9),N=J.tiers[0]?.fillings[0],q=W(N?wJ("filling",N):d0(wJ("color",J.color),0.2),0.5),E=0.34,G=(L,I,A)=>{for(let C of Y)C.forEach(([w,D],R)=>{Z(new p0(E/2,E/2,I,24),A,$).position.set(w,L,D);let V=C[R+1];if(!V)return;let S=new r0(E,I,Math.hypot(V[0]-w,V[1]-D)),B=Z(S,A,$);B.position.set((w+V[0])/2,L,(D+V[1])/2),B.rotation.y=Math.atan2(V[0]-w,V[1]-D)})},O=[];for(let L of Y){for(let I=0;I<L.length-1;I++){let[A,C]=L[I],[w,D]=L[I+1],R=Math.max(1,Math.round(Math.hypot(w-A,D-C)/0.19));for(let V=0;V<R;V++)O.push([A+(w-A)*V/R,C+(D-C)*V/R])}O.push([...L[L.length-1]])}let _=(L,I)=>{let A=[[0,0],[0.085,0.005],[0.09,0.03],[0.06,0.045],[0.066,0.065],[0.032,0.085],[0,0.12]].map(([C,w])=>new X0(C,w));for(let[C,w]of O)Z(new TJ(A,9),I,$).position.set(C,L,w)};G(0.07,0.13,U),_(0.135,q),G(0.29,0.13,U);let M=K(d0(wJ("color",J.color),0.15),0.75);_(0.355,M);let F=O[Math.floor(O.length/2)];return{at:(L,I)=>{let[A,C]=O[Math.floor(L*O.length)%O.length];return[A+(I-0.5)*0.08,0.44,C+(I-0.5)*0.08]},skip:()=>!1,middle:[F[0],0.44,F[1]],radius:0.8}}function f9(J,Q,$,Z){let K=document.createElement("canvas");K.width=J,K.height=Q,$(K.getContext("2d"),J,Q);let W=new JQ(K);if(Z)W.colorSpace=d6;return W.wrapS=f7,W.anisotropy=4,W}var yZ=(J,Q,$,Z,K,W)=>{J.fillStyle=W,J.beginPath(),J.ellipse(Q,$,Z,K,0,0,Math.PI*2),J.fill()};function fY(J,Q,$,Z,K,W,Y){J.fillStyle=K,J.fillRect(0,Q,Z,$-Q);let X=Z*($-Q)/70;for(let H=0;H<X;H++){let U=Y()*Z,N=Q+Y()*($-Q),q=0.6+Y()**3*4;if(Y()<0.6)yZ(J,U,N,q,q*0.7,d0(K,-0.2-Y()*0.15));else yZ(J,U,N-1,q*0.8,q*0.5,d0(K,0.2+Y()*0.2))}if(W==="carrot"){J.strokeStyle="#B5521C",J.lineWidth=2;for(let H=0;H<X/25;H++){let U=Y()*Z,N=Q+Y()*($-Q);J.beginPath(),J.moveTo(U,N),J.lineTo(U+Y()*10-5,N+Y()*5-2),J.stroke()}}}function bY(J,Q,$,Z,K,W=""){let Y=wJ("sponge",Z.sponge),X=(H)=>$*(1-H);if(fY(J,0,$,Q,Y,Z.sponge,K),W)for(let H=0;H<5;H+=2){let U=X(o9[H+1]),N=(X(o9[H])-U)*0.6,q=J.createLinearGradient(0,U,0,U+N);q.addColorStop(0,W),q.addColorStop(1,`${W}00`),J.fillStyle=q,J.fillRect(0,U,Q,N)}for(let H=0;H<5;H++){let U=o9[H],N=o9[H+1];if(!(H%2)){J.fillStyle=d0(Y,-0.28),J.globalAlpha=0.5,J.fillRect(0,X(U+0.02),Q,$*0.02),J.globalAlpha=1;continue}let q=Z.fillings.length?Z.fillings[(H>>1)%Z.fillings.length]:"",E=q?wJ("filling",q):d0(Y,-0.1),G=(O,_)=>Math.sin(O/Q*21+_*30)*$*0.006+Math.sin(O/Q*57+_*17)*$*0.004;J.fillStyle=E,J.beginPath();for(let O=0;O<=Q;O+=8)J.lineTo(O,X(N)+G(O,N));for(let O=Q;O>=0;O-=8)J.lineTo(O,X(U)+G(O,U));J.fill(),J.strokeStyle=d0(E,0.35),J.lineWidth=2,J.beginPath();for(let O=0;O<=Q;O+=8)J.lineTo(O,X(N)+G(O,N)+3);if(J.stroke(),q==="strawberry")for(let O=0;O<Q/40;O++)yZ(J,K()*Q,X(U+(N-U)*(0.3+K()*0.4)),5+K()*6,3+K()*3,"#9E2238")}}function BQ(J,Q,$,Z,K=""){return f9(512,384,(W,Y,X)=>{bY(W,Y,X,J,xJ(Z),K),W.fillStyle=Q,W.fillRect(0,0,Y,X*($?0.02:0.055)),W.fillRect(Y*($?0.985:0.945),0,Y,X)},!0)}function yY(J,Q,$,Z=0.3){return f9(1536,384,(K,W,Y)=>{let X=xJ($);bY(K,W,Y,J,X),K.fillStyle=Q,K.globalAlpha=Z,K.fillRect(0,0,W,Y),K.strokeStyle=Q,K.lineCap="round";for(let H=0;H<260;H++){let U=X()*W,N=X()*Y,q=40+X()*180;K.globalAlpha=0.1+X()*0.25,K.lineWidth=5+X()*26;for(let E of[0,-W])K.beginPath(),K.moveTo(U+E,N),K.quadraticCurveTo(U+E+q/2,N+X()*10-5,U+E+q,N),K.stroke()}K.globalAlpha=1},!0)}function IQ(J,Q){let $=f9(512,512,(Z,K,W)=>fY(Z,0,W,K,wJ("sponge",J),J,xJ(Q)),!0);return $.wrapT=f7,$}var vY=new Map;function _Q(J){if(J!=="whipped"&&J!=="buttercream")return null;let Q=vY.get(J);if(!Q)vY.set(J,Q=aE(J));return Q}function aE(J){return f9(1024,256,(Q,$,Z)=>{let K=xJ(5);if(Q.fillStyle="#808080",Q.fillRect(0,0,$,Z),Q.lineCap="round",J==="whipped"){for(let W=1;W<10;W++)for(let[Y,X,H]of[[0,"#b4b4b4",12],[11,"#585858",8]]){Q.strokeStyle=X,Q.lineWidth=H,Q.beginPath();for(let U=0;U<=$;U+=8)Q.lineTo(U,W*Z/10+Y+Math.sin(U/$*Math.PI*2*5+W*2)*4);Q.stroke()}return}for(let W=0;W<150;W++){let Y=K()*$,X=K()*Z,H=60+K()*220,U=K()*36-18,N=128+Math.round(K()*90-45);Q.strokeStyle=`rgb(${N},${N},${N})`,Q.lineWidth=6+K()*18;for(let q of[0,-$])Q.beginPath(),Q.moveTo(Y+q,X),Q.quadraticCurveTo(Y+q+H/2,X+U,Y+q+H,X),Q.stroke()}},!1)}function a7(J){return f9(128,128,(Q,$)=>{let Z=Q.createRadialGradient($/2,$/2,0,$/2,$/2,$/2);for(let[K,W]of J)Z.addColorStop(K,W);Q.fillStyle=Z,Q.fillRect(0,0,$,$)},!0)}function hY(){return f9(64,256,(J,Q,$)=>{J.fillStyle="#FBF3E3",J.fillRect(0,0,Q,$),J.strokeStyle="#C29A45",J.lineWidth=12;for(let Z=-Q;Z<$+Q;Z+=44)J.beginPath(),J.moveTo(0,Z+Q*0.6),J.lineTo(Q,Z),J.stroke()},!0)}var xY=["strawberries","flowers","sprinkles","candle","generic"];function r7(J,Q,$,Z,K,W="#FFF9EE",Y="#5A2A4A"){let X=$.split(/\s+/),H=[""];for(let G of X){let O=H[H.length-1];if(O&&(O+" "+G).length>14&&H.length<3)H.push(G);else H[H.length-1]=O?`${O} ${G}`:G}let U=K*(0.28+H.length*0.2),N=J.own(f9(512,Math.round(512*U/K),(G,O,_)=>{G.fillStyle=W,G.fillRect(0,0,O,_),G.strokeStyle="#C9A14A",G.lineWidth=14,G.strokeRect(14,14,O-28,_-28),G.fillStyle=Y,G.textAlign="center",G.textBaseline="middle";let M=Math.min(78,(O-70)/Math.max(...H.map((F)=>F.length||1))*1.8,(_-40)/H.length*0.8);G.font=`700 ${M}px sans-serif`,H.forEach((F,L)=>G.fillText(F,O/2,_/2+(L-(H.length-1)/2)*M*1.15,O-60))},!0)),q=J.own(new D9({map:N,roughness:0.8,side:_J}));return J.add(new K9(K,U),q,Q).position.set(Z[0],Z[1]+U/2,Z[2]),U}function a9(J,Q,$,Z,K=""){let[W,Y=""]=J.split(":"),X=xJ(W.length*977+W.charCodeAt(0)),{add:H,standard:U,glossy:N}=$,q=Math.min(1.6,Math.max(0.45,Q.radius*Q.radius)),E=(R,V,S,B=!0)=>{let k=Math.round(R*q);for(let v=0;v<k;v++){let[z,f,h]=Q.at((v*0.618+X()*0.05)%1,Math.sqrt((v+0.5)/k)*0.94+X()*0.04);if(Q.skip(z,h))continue;let b=V();if(b.position.set(z,f+S,h),B)b.rotation.set((X()-0.5)*0.9,X()*Math.PI*2,(X()-0.5)*0.9)}},G=(R,V)=>H(R,V,Z),O=(R,V,S,B,k,v=Z)=>{let z=H(R,V,v);return z.position.set(S,B,k),z},_=(R,V,S)=>{let B=$.group();return B.position.set(R,V,S),Z.add(B),B},[M,F,L]=Q.middle,I=(R,V,S=0.72)=>{for(let B=0;B<R;B++){let[k,v,z]=Q.at((B+0.5)/R,S);if(!Q.skip(k,z))V(k,v,z,B)}},A=(R,V,S,B,k,v=Z)=>O(new $J(R,16,12),V,S,B,k,v),C=(R)=>{let V=new S9;for(let S=0;S<10;S++){let B=S*Math.PI/5+Math.PI/2,k=S%2?R*0.42:R;if(S)V.lineTo(Math.cos(B)*k,Math.sin(B)*k);else V.moveTo(Math.cos(B)*k,Math.sin(B)*k)}return new C8(V,{depth:0.02,bevelEnabled:!1})},w=()=>{let R=new S9;return R.moveTo(0,-0.07),R.bezierCurveTo(-0.11,0,-0.06,0.09,0,0.035),R.bezierCurveTo(0.06,0.09,0.11,0,0,-0.07),new C8(R,{depth:0.025,bevelEnabled:!1})},D=(R,V,S,B)=>O(new p0(0.006,0.006,B,6),U("#C9A26B",0.8),R,V+B/2,S);if(W==="fruit"){let R=(V)=>N(V,0.3);if(Y==="grape"||Y==="blueberry"){let V=R(Y==="grape"?"#6E2E7A":"#33407E"),S=Y==="grape"?0.052:0.04;I(9,(B,k,v)=>{for(let z=0;z<4;z++)A(S,V,B+Math.cos(z*2)*S,k+S+(z>2?S:0),v+Math.sin(z*2)*S)})}else if(Y==="cherry"){let V=R("#A30F2D"),S=U("#5E7D33",0.7);I(10,(B,k,v,z)=>{A(0.06,V,B,k+0.055,v),O(new p0(0.005,0.005,0.12,5),S,B+0.02,k+0.16,v).rotation.z=-0.4+z%2*0.2})}else if(Y==="raspberry"||Y==="blackberry"){let V=R(Y==="raspberry"?"#C2204E":"#2B1430");I(10,(S,B,k)=>{for(let v=0;v<11;v++){let z=v*2.4,f=v/11*0.08;A(0.022,V,S+Math.cos(z)*(0.04-f*0.25),B+0.02+f,k+Math.sin(z)*(0.04-f*0.25))}})}else if(Y==="kiwi"||Y==="lemon"||Y==="orange"){let[V,S,B]=Y==="kiwi"?["#7A5A2E","#86B63C","#F3F0CF"]:Y==="lemon"?["#C9D13A","#F2EE8A","#FFFDE0"]:["#E8730C","#FBA531","#FFE6B8"];I(9,(k,v,z,f)=>{let h=_(k,v,z);O(new p0(0.11,0.11,0.03,22),U(V,0.7),0,0.025,0,h),O(new p0(0.095,0.095,0.036,22),N(S,0.4),0,0.027,0,h),O(new p0(0.028,0.028,0.04,12),U(B,0.6),0,0.028,0,h),h.rotation.set((f%2-0.5)*0.35,f,(f%3-1)*0.2)})}else if(Y==="mango"){let V=N("#F6A11E",0.45);I(14,(S,B,k,v)=>O(new r0(0.1,0.08,0.1),V,S,B+0.04,k).rotation.set(v*0.4,v,v*0.2),0.7)}else if(Y==="pineapple"){let V=N("#F4CF3A",0.45);I(12,(S,B,k,v)=>{O(new p0(0.1,0.1,0.05,3),V,S,B+0.03,k).rotation.set(0,v*1.3,v%2*0.25)})}else if(Y==="peach"){let V=N("#F59A4A",0.4);I(10,(S,B,k,v)=>{O(new FJ(0.08,0.036,8,18,Math.PI*0.9),V,S,B+0.03,k).rotation.set(-Math.PI/2+0.5,0,v*0.9)})}else if(Y==="fig")I(8,(V,S,B,k)=>{let v=_(V,S,B);O(new $J(0.09,18,12,0,Math.PI*2,Math.PI/2,Math.PI/2),N("#5A2350",0.45),0,0.085,0,v),O(new Z9(0.088,20),U("#D9607A",0.6,{side:_J}),0,0.086,0,v).rotation.x=-Math.PI/2,O(new Z9(0.042,16),U("#F3D9A8",0.6,{side:_J}),0,0.088,0,v).rotation.x=-Math.PI/2,v.rotation.set((k%2-0.5)*0.4,k,0)});else if(Y==="physalis"){let V=N("#F59E14",0.3),S=U("#D9BE7A",0.8);I(9,(B,k,v)=>{A(0.055,V,B,k+0.055,v);for(let z=0;z<3;z++){let f=A(0.06,S,B+Math.cos(z*2.1)*0.06,k+0.09,v+Math.sin(z*2.1)*0.06);f.scale.set(0.5,1.1,0.12),f.rotation.set(Math.sin(z*2.1)*0.6,-z*2.1,-Math.cos(z*2.1)*0.6)}})}}else if(W==="candy"){let R=N("#4A2413",0.35),V=N("#F6ECD4",0.35),S=U("#D9A960",0.7);if(Y==="mm"){let B=["#E02E2E","#F5D033","#2F9E44","#2D6FD6","#F08A2C","#6B3A22"].map((k)=>N(k,0.2));E(70,()=>{let k=G(new $J(0.045,12,8),B[Math.floor(X()*6)]);return k.scale.y=0.45,k},0.022)}else if(Y==="chocolates")E(26,()=>G(new r0(0.09,0.045,0.09),X()<0.5?R:N("#7A4A28",0.35)),0.03);else if(Y==="bombom"||Y==="truffle"||Y==="brigadeiro"||Y==="beijinho"){let B=Y==="beijinho"?V:Y==="truffle"?U("#5A3320",1):R,k=Y==="beijinho"?U("#FFFFFF",0.8):Y==="brigadeiro"?U("#2E170D",0.5):U("#8A5A38",0.8);I(10,(v,z,f)=>{if(A(0.085,B,v,z+0.08,f),Y==="bombom")O(new FJ(0.04,0.007,6,16),U("#E2B752",0.3,{metalness:0.8}),v,z+0.16,f).rotation.x=Math.PI/2;else for(let h=0;h<14;h++){let b=h*2.4,Q0=0.2+h/14*0.75,c=Math.sqrt(1-Q0*Q0);A(0.012,k,v+Math.cos(b)*c*0.086,z+0.08+Q0*0.086,f+Math.sin(b)*c*0.086)}})}else if(Y==="ferrero"){let B=U("#D9AE4A",0.35,{metalness:0.85}),k=U("#6B3A22",0.8);I(10,(v,z,f)=>{O(new p0(0.075,0.05,0.04,16),k,v,z+0.02,f),O(new z8(0.085,1),B,v,z+0.1,f)})}else if(Y==="kinder")I(9,(B,k,v,z)=>{let f=_(B,k,v);O(new r0(0.2,0.06,0.09),R,0,0.03,0,f),O(new r0(0.2,0.035,0.09),V,0,0.077,0,f),f.rotation.y=z*0.9});else if(Y==="kitkat"){let B=N("#6B3A1E",0.4);for(let k=0;k<26;k++){let v=Q.side?.(k/26,0.5);if(v)O(new r0(0.085,0.42,0.05),B,v[0],v[1],v[2]).rotation.y=Math.atan2(v[0],v[2])}I(6,(k,v,z,f)=>O(new r0(0.2,0.05,0.07),B,k,v+0.03,z).rotation.y=f,0.5)}else if(Y==="oreo"){let B=U("#1E1410",0.7);I(9,(k,v,z,f)=>{let h=_(k,v+0.1,z);for(let[b,Q0,c]of[[-0.028,B,0.035],[0,V,0.022],[0.028,B,0.035]])O(new p0(0.1,0.1,c,24),Q0,0,b,0,h);h.rotation.set(1.1,f*0.7,0)})}else if(Y==="bis"||Y==="wafer"){let B=Y==="bis"?R:S;I(10,(k,v,z,f)=>O(new r0(0.07,0.24,0.05),B,k,v+0.11,z).rotation.set(f%2*0.25,f,0.2),0.6)}else if(Y==="macaron"){let B=["#F3A7B8","#BFE3C0","#F6DE8E","#C9B6E6"];I(8,(k,v,z,f)=>{let h=_(k,v+0.09,z),b=U(B[f%4],0.6);for(let Q0 of[-0.032,0.032]){let c=A(0.095,b,0,Q0,0,h);c.scale.y=0.42}O(new p0(0.08,0.08,0.022,20),V,0,0,0,h),h.rotation.set(0.9,f*0.8,0)})}else if(Y==="meringue"){let B=U("#FBE6BE",0.75);I(11,(k,v,z)=>O(new TJ([[0,0],[0.085,0.005],[0.09,0.035],[0.05,0.08],[0.02,0.12],[0,0.16]].map(([f,h])=>new X0(f,h)),9),B,k,v,z))}else if(Y==="marshmallow")I(16,(B,k,v,z)=>O(new p0(0.052,0.052,0.085,16),U(z%2?"#FFFDF8":"#F7BBCB",0.8),B,k+0.045,v).rotation.set(z%3*0.5,z,0.3),0.65);else if(Y==="lollipop"){let B=["#E4465B","#3D8FD6","#F2913D","#58B368"];I(7,(k,v,z,f)=>{D(k,v,z,0.3+f%3*0.08);let h=O(new p0(0.085,0.085,0.035,24),N(B[f%4],0.25),k,v+0.34+f%3*0.08,z);h.rotation.x=Math.PI/2},0.45)}else if(Y==="cookie"||Y==="biscuit"){let B=U(Y==="cookie"?"#C08A4A":"#E3B56A",0.85);I(9,(k,v,z,f)=>{let h=_(k,v+0.1,z);if(Y==="cookie"){O(new p0(0.11,0.11,0.035,16),B,0,0,0,h);for(let b=0;b<6;b++)A(0.018,R,Math.cos(b*1.4)*0.06,0.022,Math.sin(b*1.4)*0.06,h)}else O(w(),B,0,0,0,h).rotation.x=-Math.PI/2;h.rotation.set(Y==="cookie"?0.9:1.2,f,0)})}else if(Y==="donut"){let B=["#F28AB2","#6B3A22","#F6ECD4","#8FD0E8"];I(7,(k,v,z,f)=>{let h=_(k,v+0.05,z);O(new FJ(0.085,0.045,12,24),U("#D99A4E",0.7),0,0,0,h).rotation.x=Math.PI/2,O(new FJ(0.085,0.04,10,24),N(B[f%4],0.3),0,0.016,0,h).rotation.x=Math.PI/2,h.rotation.z=f%2*0.25})}else if(Y==="basket")I(8,(B,k,v)=>{O(new p0(0.11,0.075,0.1,14,1,!0),U("#5A2F1A",0.5,{side:_J}),B,k+0.05,v);for(let z=0;z<3;z++)A(0.038,N("#C01F3A",0.35),B+Math.cos(z*2.1)*0.035,k+0.09,v+Math.sin(z*2.1)*0.035)});else if(Y==="plaques")I(9,(B,k,v,z)=>O(new r0(0.15,0.24,0.018),z%2?R:V,B,k+0.11,v).rotation.set((X()-0.5)*0.5,z*1.9,(X()-0.5)*0.4),0.6);else if(Y==="arabesque")I(10,(B,k,v,z)=>{D(B,k,v,0.06),O(new FJ(0.09,0.014,8,24,Math.PI*1.6),R,B,k+0.14,v).rotation.set(0,-z*0.63,z)},0.7);else if(Y==="lace"){let B=U("#FFFFFF",0.7);I(28,(k,v,z,f)=>O(new FJ(0.055,0.008,6,16),B,k,v+0.045+f%2*0.03,z).rotation.y=-f*Math.PI/14,0.98)}else if(Y==="threads")E(34,()=>{let B=G(new FJ(0.08+X()*0.1,0.006,5,20,Math.PI*(0.6+X())),R);return B.rotation.x=Math.PI/2,B.rotation.z=X()*6,B},0.03,!1)}else if(W==="crumble"){let R=[U("#C99A5B",0.9),U("#A8743C",0.9)];E(240,()=>G(new z8(0.018+X()*0.016,0),R[X()<0.5?0:1]),0.018)}else if(W==="pearls"){let R=Y==="gold"?U("#E2B752",0.25,{metalness:0.9}):Y==="silver"?U("#D9DDE3",0.2,{metalness:0.9}):Y==="crisp"?U("#C08A4A",0.3,{metalness:0.5}):N("#FDF9F2",0.15);if(Y==="crisp")E(90,()=>G(new $J(0.022+X()*0.012,10,8),R),0.02);else I(36,(V,S,B)=>A(0.034,R,V,S+0.032,B),0.95),E(26,()=>G(new $J(0.026,10,8),R),0.026)}else if(W==="dust"){let V=(Y==="gold"?["#E2B752","#F4DC94"]:Y==="silver"?["#D9DDE3","#FFFFFF"]:Y==="glitter"?["#E2B752","#E4317F","#3D8FD6","#FFFFFF"]:Y==="pearl"?["#FBF3FA","#E8F0FB"]:["#E4317F","#2F5BC4","#F5D033","#2F9E44"]).map((S)=>U(S,Y==="paint"?0.6:0.2,{metalness:Y==="paint"?0:0.8}));E(260,()=>{let S=G(new Z9(0.008+X()*(Y==="paint"?0.04:0.016),6),V[Math.floor(X()*V.length)]);return S.rotation.x=-Math.PI/2,S},0.009,!1)}else if(W==="side"){let R=Y==="granulado"?[U("#3A1F12",0.6),U("#5A3320",0.6)]:[U("#4A2413",0.5),U("#6B3A22",0.5)];for(let V=0;V<420;V++){let S=Q.side?.(X(),0.04+X()*0.92);if(!S)continue;let B=Y==="granulado"?G(new vJ(0.009,0.036,3,6),R[V%2]):G(new FJ(0.03,0.008,5,8,Math.PI*1.3),R[V%2]);B.position.set(...S),B.rotation.set(X()*3,Math.atan2(S[0],S[2]),X()*3)}}else if(W==="leaves"){let R=U(Y==="sugar"?"#BFD8A8":"#4F8A45",Y==="sugar"?0.5:0.75);I(16,(V,S,B,k)=>{let v=A(0.08,R,V,S+0.025,B);v.scale.set(1.4,0.16,0.65),v.rotation.set(k%2*0.3,-k*0.45,0.15)})}else if(W==="orn"){let R=N("#D6457F",0.4),V=U("#E2B752",0.3,{metalness:0.8});if(Y==="bows"||Y==="ribbons"){let S=(B,k,v,z)=>{let f=_(B,k,v);for(let h of[-1,1])O(new FJ(0.06,0.022,8,20),R,h*0.058,0.05,0,f).rotation.z=h*0.5,O(new r0(0.03,0.13,0.012),R,h*0.035,-0.02,0,f).rotation.z=h*0.55;A(0.028,R,0,0.042,0,f),f.rotation.y=z};if(Y==="bows")I(7,(B,k,v,z)=>S(B,k,v,z*0.9),0.7);else{for(let k=0;k<70;k++){let v=Q.side?.(k/70,0.3);if(v)O(new r0(0.1,0.085,0.012),R,...v).rotation.y=Math.atan2(v[0],v[2])}let B=Q.side?.(0.25,0.3);if(B)S(B[0]*1.02,B[1],B[2]*1.02,0)}}else if(Y==="butterflies"){let S=["#F28AB2","#8FB8F0","#F5D033","#B99AE0"];I(7,(B,k,v,z)=>{let f=_(B,k+0.12+z%3*0.09,v),h=U(S[z%4],0.5,{side:_J});for(let b of[-1,1]){let Q0=O(new Z9(0.075,18),h,b*0.055,0.025,0,f);Q0.rotation.y=b*0.6,Q0.scale.set(1,0.85,1),O(new Z9(0.048,16),h,b*0.042,-0.045,0,f).rotation.y=b*0.6}O(new vJ(0.01,0.09,3,6),U("#3A2418",0.7),0,0,0,f),f.rotation.y=(z%3-1)*0.5,D(B,k,v,0.1+z%3*0.09)},0.6)}else if(Y==="stars")I(9,(S,B,k,v)=>{D(S,B,k,0.1+v%3*0.1),O(C(0.09),V,S,B+0.18+v%3*0.1,k).rotation.y=(v%3-1)*0.4},0.6);else if(Y==="hearts"){let S=N("#C9204A",0.3);I(10,(B,k,v,z)=>{D(B,k,v,0.06+z%3*0.07),O(w(),z%2?S:R,B,k+0.13+z%3*0.07,v).rotation.y=(z%3-1)*0.4},0.65)}else if(Y==="rainbow"){["#E4465B","#F2913D","#F5D033","#58B368","#3D8FD6","#8E5BC0"].forEach((S,B)=>O(new FJ(0.42-B*0.045,0.024,8,40,Math.PI),U(S,0.5),M,F+0.01,L));for(let S of[-1,1])for(let[B,k]of[[-0.06,0.06],[0.03,0.09],[0.11,0.055]])A(k,U("#FBFDFF",0.9),M+S*0.34+B,F+k*0.6,L)}}else if(W==="topper"){let R=U("#C9A14A",0.3,{metalness:0.8}),V=(S,B,k,v,z)=>{D(M-B*0.32,F,L,k),D(M+B*0.32,F,L,k),r7($,Z,S,[M,F+k-0.02,L+0.012],B,v,z)};if(Y==="wedding")return a9("couple",Q,$,Z);if(Y==="name")V(K||"Seu nome",1.15,0.26);else if(Y==="birthday")V(K||"Parabéns!",1.15,0.3,"#FCE8EF","#B0245C");else if(Y==="plaque")V(K||"Feliz dia!",1.05,0.18);else if(Y==="age"){D(M,F,L,0.1);let S=r7($,Z,(K.match(/\d{1,3}/)||["7"])[0],[M,F+0.1,L],0.5,"#F6C9D6","#8E1F4E");A(0.04,U("#FFB43A",0.4,{emissive:new l0("#FF9A1F"),emissiveIntensity:1.4}),M,F+0.17+S,L).scale.set(1,1.7,1)}else if(Y==="figure")[["#3D8FD6",-0.2],["#E4465B",0.02],["#58B368",0.22]].forEach(([S,B])=>{let k=_(M+B,F,L);O(new vJ(0.065,0.09,6,14),U(S,0.6),0,0.11,0,k),A(0.07,U("#F0C29C",0.7),0,0.27,0,k);for(let v of[-1,1])A(0.011,U("#20140C",0.4),v*0.028,0.28,0.064,k);O(new $J(0.075,16,8,0,Math.PI*2,0,Math.PI/2.3),R,0,0.285,-0.008,k)})}else if(W==="theme"){let R=(V)=>U(V,0.7);if(Y==="baby"){let V=N("#BFE0F2",0.2),S=R("#E9B57A");O(new p0(0.07,0.07,0.22,20),V,M-0.14,F+0.11,L),O(new p0(0.052,0.072,0.045,20),R("#F4B6C8"),M-0.14,F+0.24,L),A(0.035,S,M-0.14,F+0.29,L).scale.y=1.4;for(let B of[0.05,0.2])O(new vJ(0.045,0.07,4,12),R("#F6C9D6"),M+B,F+0.045,L).rotation.x=Math.PI/2,O(new p0(0.048,0.048,0.08,14),R("#F6C9D6"),M+B,F+0.09,L-0.035)}else if(Y==="reveal"){D(M,F,L,0.24),r7($,Z,"Menino ou menina?",[M,F+0.22,L+0.01],0.95,"#FFF9EE","#5A2A4A");for(let[V,S]of[[-1,"#F28AB2"],[1,"#6FB4EA"]])D(M+V*0.46,F,L,0.34),A(0.085,N(S,0.25),M+V*0.46,F+0.42,L).scale.y=1.2}else if(Y==="baptism"){let V=R("#FFFDF8"),S=U("#C9A14A",0.3,{metalness:0.8});O(new r0(0.05,0.4,0.035),S,M-0.1,F+0.2,L),O(new r0(0.22,0.05,0.035),S,M-0.1,F+0.28,L);let B=_(M+0.2,F+0.16,L);A(0.08,V,0,0,0,B).scale.set(1.4,0.8,0.8),A(0.045,V,0.1,0.06,0,B);for(let k of[-1,1]){let v=A(0.085,V,-0.02,0.05,k*0.07,B);v.scale.set(1,0.15,0.9),v.rotation.x=k*-0.7}O(new p0(0,0.018,0.05,6),R("#F2913D"),0.155,0.055,0,B).rotation.z=-Math.PI/2}else if(Y==="month"){D(M-0.1,F,L,0.12),r7($,Z,(K.match(/\d{1,2}/)||["1"])[0]+" mês",[M-0.1,F+0.1,L],0.62,"#E8F4FB","#2F5BC4");for(let[V,S]of[[0.24,"#F5D033"],[0.38,"#F28AB2"]])D(M+V,F,L,0.28),A(0.075,N(S,0.25),M+V,F+0.35,L).scale.y=1.2}else if(Y==="wedding")return a9("couple",Q,$,Z);else if(Y==="birthday")return a9("topper:birthday",Q,$,Z,K)}else if(W==="text")D(M-0.2,F,L+0.12,0.1),D(M+0.2,F,L+0.12,0.1),r7($,Z,K,[M,F+0.08,L+0.132],1.15);else if(W==="knife"){let R=U("#D5D9DF",0.2,{metalness:0.9}),V=N("#8E3F63",0.4);for(let[S,B]of[[-1,0.07],[1,0.16]]){let k=_(S*(Q.radius+0.24),-0.04,0.35);O(new r0(B,0.014,0.44),R,0,0,-0.12,k),O(new vJ(0.032,0.28,4,10),V,0,0.012,0.25,k).rotation.x=Math.PI/2,k.rotation.y=-S*0.5}}else if(W==="gift"){let R=_(Q.radius+0.3,-0.04,0.1),V=N("#8E3F63",0.4);O(new r0(0.34,0.3,0.34),U("#EAD8C0",0.8),0,0.15,0,R),O(new r0(0.35,0.31,0.06),V,0,0.152,0,R),O(new r0(0.06,0.31,0.35),V,0,0.152,0,R);for(let S of[-1,1])O(new FJ(0.055,0.018,8,20),V,S*0.05,0.33,0,R).rotation.z=S*0.5;R.rotation.y=0.35}else if(W==="sprinkles"){let R=["#C9808B","#C29A45","#FFF8EC","#7E9468","#8E3B4A"].map((V)=>U(V,0.45));E(150,()=>{let V=G(new vJ(0.01,0.04,3,6),R[Math.floor(X()*R.length)]);return V.rotation.z=Math.PI/2,V},0.02)}else if(W==="strawberries"){let R=N("#C01F3A",0.35),V=U("#4F7B3A",0.7),S=[[0,0],[0.04,0.014],[0.085,0.065],[0.11,0.13],[0.1,0.18],[0.055,0.215],[0,0.21]].map(([B,k])=>new X0(B,k));for(let B=0;B<7;B++){let[k,v,z]=Q.at(B/7+0.03,0.7);if(Q.skip(k,z))continue;O(new TJ(S,22),R,k,v,z),O(new p0(0.05,0.01,0.022,7),V,k,v+0.218,z)}}else if(W==="flowers"){let R=(Y==="sunflower"?["#F5C21B","#F0A81A"]:Y==="lavender"?["#A98BD6","#C9B6E6"]:["#F6B9C4","#FFF4E4"]).map((B)=>U(B,0.7)),V=U(Y==="sunflower"?"#5A3315":"#C29A45",0.5),S=U("#738C5E",0.75);[[0,0.55],[0.36,0.7],[0.66,0.5]].forEach(([B,k],v)=>{let[z,f,h]=Q.at(B,k);if(Q.skip(z,h))return;for(let b=0;b<6;b++){let Q0=b*Math.PI/3;O(new $J(0.07,14,10),R[v%2],z+Math.cos(Q0)*0.075,f+0.03,h+Math.sin(Q0)*0.075).scale.set(1,0.4,1)}O(new $J(Y==="sunflower"?0.065:0.04,12,8),V,z,f+0.055,h),O(new $J(0.07,10,8),S,z+0.14,f+0.012,h+0.06).scale.set(1.4,0.18,0.7)})}else if(W==="candle"){let R=U("#F4D6DC",0.5),V=U("#FFB43A",0.4,{emissive:new l0("#FF9A1F"),emissiveIntensity:1.4});for(let S of[-0.14,0,0.14])O(new p0(0.022,0.026,0.32,14),R,M+S,F+0.16,L),O(new $J(0.028,12,10),V,M+S,F+0.37,L).scale.set(1,1.7,1)}else if(W==="generic"){let R=U("#D9B565",0.22,{metalness:0.9});for(let V=0;V<24;V++){let[S,B,k]=Q.at(V/24,0.92);if(!Q.skip(S,k))O(new $J(0.035,14,10),R,S,B+0.03,k)}}else if(W==="granulado"){let R=[U("#3A1F12",0.55),U("#5A3320",0.55)];E(230,()=>{let V=G(new vJ(0.011,0.045,3,6),R[X()<0.5?0:1]);return V.rotation.z=Math.PI/2,V},0.02)}else if(W==="chips"){let R=N("#2E1608",0.45);E(46,()=>G(new TJ([[0,0],[0.04,0],[0.026,0.028],[0,0.05]].map(([V,S])=>new X0(V,S)),12),R),0.004,!1)}else if(W==="shavings"){let R=U("#4A2413",0.5);E(48,()=>G(new FJ(0.04+X()*0.02,0.009,6,12,Math.PI*(1+X()*0.6)),R),0.025)}else if(W==="coconut"){let R=[U("#FFFDF6",0.8),U("#F4EBD6",0.8)];E(240,()=>G(new r0(0.012+X()*0.014,0.005,0.05+X()*0.04),R[X()<0.6?0:1]),0.022)}else if(W==="raisins"){let R=[N("#3B1420",0.5),N("#5A2A16",0.5)];E(34,()=>{let V=G(new $J(0.042,10,8),R[X()<0.5?0:1]);return V.scale.set(1.25,0.7,0.85),V},0.02)}else if(W==="nuts"){let R=[U("#A8733F",0.7),U("#C08A4E",0.7)];E(30,()=>{let V=G(new z8(0.058,0),R[X()<0.5?0:1]);return V.scale.set(1.2,0.65,0.9),V},0.025)}else if(W==="fruits"){let R=N("#86B63C",0.4),V=U("#F3F0CF",0.6),S=N("#EF8A17",0.4),B=N("#3B3A78",0.35),k=N("#C8213C",0.35);for(let v=0;v<14;v++){let[z,f,h]=Q.at(v/14,v%2?0.52:0.78);if(Q.skip(z,h))continue;let b=_(z,f,h);if(v%4===0)O(new p0(0.11,0.11,0.035,20),R,0,0.03,0,b),O(new p0(0.038,0.038,0.04,14),V,0,0.032,0,b),b.rotation.set((X()-0.5)*0.5,0,(X()-0.5)*0.5);else if(v%4===1)O(new FJ(0.07,0.034,8,16,Math.PI),S,0,0.02,0,b).rotation.x=-0.35,b.rotation.y=X()*6;else if(v%4===2)for(let Q0=0;Q0<3;Q0++)O(new $J(0.042,14,10),B,Math.cos(Q0*2.1)*0.045,0.035,Math.sin(Q0*2.1)*0.045,b);else O(new $J(0.075,18,12),k,0,0.055,0,b).scale.set(1,0.85,1)}}else if(W==="cream"){let R=U("#FFFCF4",0.65),V=[[0,0],[0.085,0.005],[0.09,0.03],[0.06,0.045],[0.068,0.065],[0.036,0.082],[0.04,0.1],[0,0.135]].map(([S,B])=>new X0(S,B));for(let S=0;S<9;S++){let[B,k,v]=Q.at(S/9,0.78);if(!Q.skip(B,v))O(new TJ(V,9),R,B,k,v)}}else if(W==="card"){let[R,V,S]=Q.at(0.08,0.45),B=_(R,V,S);O(new r0(0.34,0.23,0.014),U("#FFF9EE",0.6),0,0.32,0,B),O(new r0(0.27,0.016,0.006),U("#B8793A",0.4),0,0.36,0.012,B),O(new r0(0.2,0.016,0.006),U("#B8793A",0.4),0,0.31,0.012,B),O(new p0(0.006,0.006,0.22,6),U("#B8793A",0.5),0,0.11,0,B),B.rotation.y=-0.25}else if(W==="gold"){let R=U("#E2B752",0.28,{metalness:0.85});E(70,()=>G(new K9(0.035+X()*0.05,0.03+X()*0.035),R),0.014)}else if(W==="couple"){let R=U("#E8B891",0.7),V=U("#2B2430",0.6),S=U("#FFFDF8",0.5),B=U("#4A2A18",0.8),k=(v,z)=>{let f=_(M+v,F,L);O(new TJ((z?[[0,0],[0.13,0],[0.09,0.12],[0.04,0.24],[0.05,0.33],[0,0.34]]:[[0,0],[0.055,0],[0.05,0.2],[0.07,0.31],[0,0.34]]).map(([h,b])=>new X0(h,b)),24),z?S:V,0,0,0,f),O(new $J(0.055,18,14),R,0,0.39,0,f),O(new $J(0.06,18,10,0,Math.PI*2,0,Math.PI/2),B,0,0.395,-0.008,f)};k(-0.085,!1),k(0.085,!0)}else if(W==="columns"){let R=U("#FAF6EE",0.45);for(let V of[40,140,220,320]){let S=V*Math.PI/180,B=Math.sin(S)*Q.radius*1.14,k=Math.cos(S)*Q.radius*1.14;O(new p0(0.042,0.048,0.52,16),R,B,0.28,k),O(new p0(0.07,0.07,0.035,16),R,B,0.02,k),O(new p0(0.07,0.07,0.035,16),R,B,0.55,k)}}else if(W==="bear"){let R=U("#B47B46",0.9),V=U("#E9CDA4",0.9),S=U("#2A1A10",0.5),B=_(M,F,L),k=(v,z,f,h,b)=>O(new $J(v,18,14),z,f,h,b,B);k(0.13,R,0,0.12,0),k(0.105,R,0,0.31,0.01),k(0.048,V,0,0.285,0.1);for(let v of[-1,1])k(0.042,R,v*0.075,0.4,0),k(0.05,R,v*0.12,0.14,0.05),k(0.058,R,v*0.085,0.04,0.09),k(0.011,S,v*0.038,0.33,0.103);k(0.015,S,0,0.3,0.148)}else if(W==="animals"){let R=U("#C9A26B",0.8),V=U("#20140C",0.4);[["#E8A33D","#9A5A1C"],["#9FA9B8","#C7CEDA"],["#F1C24F","#9A6A24"]].forEach(([S,B],k)=>{let v=(k-1)*0.8,z=M+Math.sin(v)*Q.radius*0.45,f=L+Math.cos(v)*Q.radius*0.1,h=_(z,F,f);O(new p0(0.008,0.008,0.3,6),R,0,0.15,0,h);let b=U(S,0.7),Q0=U(B,0.7);if(k===0)O(new FJ(0.1,0.038,10,24),Q0,0,0.36,-0.01,h);O(new $J(0.095,18,14),b,0,0.36,0,h);for(let c of[-1,1])O(new $J(k===1?0.07:0.032,14,10),k===1?Q0:b,c*(k===1?0.11:0.065),k===1?0.37:0.445,-0.02,h),O(new $J(0.012,8,6),V,c*0.035,0.38,0.09,h);if(k===1)O(new vJ(0.022,0.08,4,8),b,0,0.3,0.1,h).rotation.x=-0.5;if(k===2)for(let c of[-1,1])O(new p0(0.009,0.009,0.07,6),Q0,c*0.035,0.47,0,h)})}else if(W==="stars"){let R=U("#FBFDFF",0.9),V=U("#F2C14E",0.35,{metalness:0.5}),S=U("#C9A26B",0.8),B=new S9;for(let k=0;k<10;k++){let v=k*Math.PI/5+Math.PI/2,z=k%2?0.045:0.11;if(k)B.lineTo(Math.cos(v)*z,Math.sin(v)*z);else B.moveTo(Math.cos(v)*z,Math.sin(v)*z)}for(let[k,v]of[[-0.4,0.42],[0.05,0.62],[0.42,0.36]])O(new p0(0.006,0.006,v,6),S,M+k*Q.radius,F+v/2,L),O(new C8(B,{depth:0.025,bevelEnabled:!1}),V,M+k*Q.radius,F+v+0.08,L);for(let[k,v]of[[-0.3,0.3],[0.35,0.18]]){let z=_(M+k*Q.radius,F,L+v*Q.radius);for(let[f,h]of[[-0.08,0.065],[0,0.1],[0.09,0.072]])O(new $J(h,16,12),R,f,h*0.75,0,z)}}}function AQ(J,Q,$,Z,K){let W=xJ(23),Y=Z.map((H)=>Q.standard(H,1)),X=Math.round(K*Math.min(1.8,Math.max(0.5,J.radius*J.radius)));for(let H=0;H<X;H++){let[U,N,q]=J.at(W(),Math.sqrt(W()));if(J.skip(U,q))continue;Q.add(new p0(0.006+W()*0.014,0.006+W()*0.014,0.004,6),Y[H%Y.length],$).position.set(U,N+0.006+W()*0.006,q)}}function pY(J,Q,$){let{add:Z,standard:K,glossy:W}=Q,Y=xJ(41),X=(U,N=22,q=0,E=Math.PI*2)=>new TJ(U.map(([G,O])=>new X0(G,O)),N,q,E),H=J.length<=1?[[0,0]]:[[0,0]];for(let U=0;U<7;U++)H.push([Math.sin(U*Math.PI*2/7)*0.45,Math.cos(U*Math.PI*2/7)*0.45]);for(let U=0;U<16;U++)H.push([Math.sin(U*Math.PI/8+0.2)*0.92,Math.cos(U*Math.PI/8+0.2)*0.92]);H.slice(0,Math.max(J.length,1)).forEach(([U,N],q)=>{let{form:E,color:G}=J[q%J.length],O=Q.group();O.position.set(U,0,N),O.rotation.y=Math.atan2(U,N)+(Y()-0.5)*0.8,$.add(O);let _=K(G,0.72),M=K(d0(G,-0.3),0.7),F=K(d0(G,0.45),0.8),L=(C,w,D=0,R=0,V=0)=>{let S=Z(C,w,O);return S.position.set(D,R,V),S},I=(C,w,D=0,R=C,V=0)=>L(new $J(C,18,14),w,D,R,V),A=(C,w)=>{for(let D=0;D<16;D++){let R=D*2.4,V=D/16,S=Math.sqrt(1-V*V);I(0.012,M,Math.cos(R)*S*C,w+V*C,Math.sin(R)*S*C)}};switch(E){case"drop":L(X([[0,0],[0.1,0.015],[0.135,0.07],[0.12,0.13],[0.075,0.19],[0.03,0.25],[0,0.265]]),_),A(0.12,0.08);break;case"ball":I(0.115,_),A(0.115,0.115);break;case"oval":I(0.1,_).scale.set(1.35,0.85,0.95);break;case"roll":L(new vJ(0.07,0.15,6,14),_,0,0.07).rotation.z=Math.PI/2;break;case"kibbe":L(X([[0,-0.15],[0.055,-0.09],[0.085,0],[0.055,0.09],[0,0.15]]),_,0,0.085).rotation.z=Math.PI/2;break;case"half":L(X([[0,0],[0.16,0],[0.16,0.025],[0.1,0.075],[0,0.095]],20,-Math.PI/2,Math.PI),_,0,0.005,-0.05);for(let C=0;C<=8;C++)I(0.018,M,Math.sin(-Math.PI/2+C*Math.PI/8)*0.155,0.015,Math.cos(-Math.PI/2+C*Math.PI/8)*0.155-0.05);break;case"flat":L(new r0(0.26,0.055,0.17),_,0,0.03);for(let C=-5;C<=5;C++)I(0.014,M,C*0.024,0.032,0.085),I(0.014,M,C*0.024,0.032,-0.085);break;case"churro":for(let C of[-0.045,0.045])L(new p0(0.035,0.035,0.28,7),_,0,0.04,C).rotation.z=Math.PI/2;break;case"pie":L(new p0(0.12,0.09,0.09,16),_,0,0.045),I(0.11,M,0,0.09).scale.y=0.28;break;case"open":L(new p0(0.14,0.14,0.05,20),_,0,0.025),L(new p0(0.085,0.085,0.02,20),K("#7A2E18",0.7),0,0.058);break;case"sausage":L(new p0(0.075,0.075,0.2,16),_,0,0.075).rotation.z=Math.PI/2,L(new vJ(0.032,0.25,4,10),K("#B8402A",0.5),0,0.075).rotation.z=Math.PI/2;break;case"bun":I(0.125,_,0,0.07).scale.y=0.7,I(0.035,W(d0(G,-0.25),0.4),0,0.165);break;case"pizza":L(new p0(0.14,0.14,0.035,24),K("#E2B46A",0.7),0,0.018),L(new p0(0.118,0.118,0.02,24),_,0,0.042);for(let C=0;C<6;C++)L(new p0(0.026,0.026,0.014,12),C%2?K("#F6E3A0",0.6):K("#4F7B3A",0.7),Math.cos(C*1.05)*0.07,0.058,Math.sin(C*1.05)*0.07);break;case"burger":I(0.12,_,0,0.02).scale.y=0.35,L(new p0(0.125,0.125,0.035,18),K("#5A2E18",0.8),0,0.08),L(new p0(0.135,0.135,0.012,10),K("#5E9A3A",0.7),0,0.105),L(new $J(0.12,20,10,0,Math.PI*2,0,Math.PI/2),_,0,0.11).scale.y=0.75;break;case"hotdog":for(let C of[-0.04,0.04])L(new vJ(0.05,0.2,5,12),_,0,0.05,C).rotation.z=Math.PI/2;L(new vJ(0.032,0.27,4,10),K("#B8402A",0.45),0,0.095).rotation.z=Math.PI/2;break;case"stick":for(let C of[-0.05,0,0.05])L(new p0(0.022,0.022,0.3,8),_,0,0.025,C).rotation.z=Math.PI/2;break;case"square":L(new r0(0.21,0.09,0.21),_,0,0.045),L(new r0(0.15,0.02,0.15),F,0,0.098);for(let[C,w]of[[-0.04,-0.04],[0.04,0.04],[-0.04,0.04],[0.04,-0.04]])I(0.014,M,C,0.11,w);break;case"crescent":{let C=L(new FJ(0.11,0.05,10,24,Math.PI*1.15),_,0,0.05);C.rotation.x=-Math.PI/2;for(let w of[0,Math.PI*1.15])I(0.035,_,Math.cos(w)*0.11,0.05,-Math.sin(w)*0.11);break}case"ring":{L(new FJ(0.09,0.04,10,24),_,0,0.09).rotation.x=Math.PI/2,L(new p0(0.09,0.09,0.09,20),_,0,0.045),I(0.05,K("#E9A8A0",0.6),0,0.1);break}case"boat":{L(new $J(0.12,18,10,0,Math.PI*2,Math.PI/2,Math.PI/2),K(G,0.7,{side:2}),0,0.08).scale.set(1.4,0.7,0.7),I(0.08,K("#F1E2B0",0.6),0,0.07).scale.set(1.5,0.5,0.65);break}case"cup":L(new p0(0.11,0.09,0.1,20),W(G,0.25),0,0.05),L(new p0(0.095,0.095,0.012,20),K("#D99A3A",0.7),0,0.102);break;case"skewer":L(new p0(0.007,0.007,0.36,6),K("#D9B47A",0.8),0,0.04).rotation.z=Math.PI/2;for(let C=-1;C<=1;C++)L(new r0(0.065,0.065,0.065),C?_:K("#5E9A3A",0.6),C*0.075,0.045).rotation.x=0.4;break;case"sandwich":for(let[C,w]of[[0.02,F],[0.055,K("#5E9A3A",0.7)],[0.075,K("#D9786A",0.7)],[0.11,F]])L(new p0(0.14,0.14,C===0.02||C===0.11?0.04:0.022,3),w,0,C);break;case"shrimp":{let C=L(new FJ(0.085,0.045,10,20,Math.PI*1.35),_,0,0.05);C.rotation.x=-Math.PI/2,L(new p0(0,0.045,0.08,5),K("#E4603A",0.6),-0.04,0.05,0.085).rotation.x=Math.PI/2;break}default:{L(X([[0,0.004],[0.1,0.004],[0.14,0.09]],18),K(q%2?"#F6ECDD":"#B98D46",0.7,{side:2})),I(0.115,W(G,0.5),0,0.115);let C=K(d0(G,G<"#8"?0.25:-0.22),0.5);for(let w=0;w<18;w++){let D=w*2.4,R=0.2+w/18*0.78,V=Math.sqrt(1-R*R);I(0.011,C,Math.cos(D)*V*0.116,0.115+R*0.116,Math.sin(D)*V*0.116)}}}})}var gY={savory:["drop:#D08A2E","ball:#E3A93F","kibbe:#6E3A18","half:#D99A3A","pie:#D9A04A","roll:#B9732A","sausage:#C98A3E","flat:#E6B04A"],sweets:["sweet:#3E2016","sweet:#F3E3BF","sweet:#F7F3E6","sweet:#B5823F","sweet:#C0304A"]},mY=(J)=>Array.from({length:20},(Q,$)=>{let[Z,K]=gY[J][$%gY[J].length].split(":");return{form:Z,color:K}});var cJ=Math.PI*2,t7=/^(candle|couple|card|stars|animals|bear|columns|text|theme|topper|orn:(butterflies|stars|hearts|rainbow)|candy:lollipop)/;function hZ(J,Q,$){let Z=new SJ,K=[],W=(w)=>{return K.push(w),w},Y=(w,D=0.7,R={})=>{let V=W(new D9({color:new l0(w),roughness:D,side:_J}));return Object.assign(V,R),V},X=(w,D=0.25)=>W(new _9({color:new l0(w),roughness:D,clearcoat:0.7,clearcoatRoughness:0.2,side:_J})),H=(w,D,R=0,V=0,S=0,B=Z)=>{let k=new AJ(W(w),D);return k.position.set(R,V,S),k.castShadow=k.receiveShadow=!0,B.add(k),k},U=(w,D=0,R=cJ,V=96)=>new TJ(w.map(([S,B])=>new X0(S,B)),V,D,R),N=(w)=>{H(U([[0,-0.09],[w-0.02,-0.09],[w,-0.05],[w-0.03,0],[0,0]]),X("#FBF7F0",0.3));let D=H(new FJ(w-0.02,0.009,8,128),Y("#CDA55A",0.28,{metalness:1}),0,-0.035);D.rotation.x=Math.PI/2},q=xJ(11),E=Q.tiers[0]??{sponge:"generic",fillings:[]},G=[],O=1,_=1.2,M=-0.12,F={add:(w,D,R)=>H(w,D,0,0,0,R),standard:Y,glossy:X,group:()=>new SJ,own:W},L=[...Q.decorations,...Q.theme?[`theme:${Q.theme}`]:[],...Q.text&&!Q.decorations.some((w)=>w.startsWith("topper"))?["text"]:[]],I=(w)=>{for(let D of new Set(L))a9(D,w,F,Z,Q.text)};if(J==="glyph")_=1.3,N(_),I(jY(Q,F,Z)),O=L.some((w)=>t7.test(w))?1.3:0.6;else if(J==="traditional"){let w=E.fillings.length?wJ("filling",E.fillings[0]):"",D=Q.shape&&Q.shape!=="generic"?Q.shape:w?"round":"ring",R=0.62,V=1,S=0.27,B=$==="cut";_=1.22;let k=wJ("sponge",E.sponge),v=Y(d0(k,-0.1),0.85),z=wJ("color",Q.color),f=Q.frosting,h=["ganache","chocolate","goiabada","milk","lemon"].includes(f),b=["whipped","buttercream","fondant"].includes(f),Q0=f==="powdered-sugar"||f==="cinnamon",c=_Q(f),e=b?Y(z,f==="fondant"?0.94:f==="buttercream"?0.5:0.75,c?{bumpMap:c,bumpScale:2.5}:{}):X(z,f==="ganache"?0.3:0.4),N0=b||!w?[[0,0.62,b?e:v]]:[[0,0.26039999999999996,v],[0.26039999999999996,0.0992,X(w,0.45)],[0.3596,0.26039999999999996,v]];N(_);let I0;if(D==="ring"){let s=B?0.62:0,l=B?cJ-1.24:cJ;if(H(U([[0.27,0],[0.94,0],[1,0.08],[0.98,0.4092],[0.87,0.5828],[0.635,0.62],[0.38,0.5704],[0.27,0.3596],[0.27,0]],s,l),b?e:v),w&&!b)H(U([[0.97,0.248],[1.012,0.26039999999999996],[1.012,0.33480000000000004],[0.97,0.3472]],s,l),X(w,0.45));if(B){let F0=W(IQ(E.sponge,5));for(let D0 of[s,s+l]){let i=H(new K9(0.69,0.558),Y("#ffffff",0.9,{map:F0}),Math.sin(D0)*0.635,0.2914,Math.cos(D0)*0.635);if(i.rotation.y=D0-Math.PI/2,w)H(new r0(0.71,0.0992,0.016),Y(w,0.5),i.position.x,0.31,i.position.z).rotation.y=i.rotation.y}}if(h){H(U([[0.9299999999999999,0.5146],[0.87,0.5921],[0.635,0.632],[0.38,0.5797],[0.28200000000000003,0.434]].map(([F0,D0])=>[F0,D0+0.014]),s,l),e);for(let F0=s+0.15;F0<s+l-0.1;F0+=0.22+q()*0.2){let D0=0.07+q()*0.22;H(new vJ(0.038+q()*0.02,D0,4,10),e,Math.sin(F0)*0.955,0.5146-D0/2,Math.cos(F0)*0.955)}}I0={at(F0,D0){let U0=F0*cJ,H0=0.36+0.47*D0,a=(H0-0.635)/0.365;return[Math.sin(U0)*H0,0.62-0.07*a*a+0.012,Math.cos(U0)*H0]},skip:(F0,D0)=>B&&Math.abs(Math.atan2(F0,D0))<0.66,side:(F0,D0)=>{let U0=F0*cJ;return B&&Math.abs(Math.atan2(Math.sin(U0),Math.cos(U0)))<0.66?null:[Math.sin(U0)*1.01,0.62*D0,Math.cos(U0)*1.01]},middle:[0,0.62,-0.635],radius:1}}else{let s=e7(D,1),l=B?Y9:0,W0=B?W9+cJ:cJ;for(let[F0,D0,U0]of N0)H(PQ(s,D0,l,W0,F0+D0>=0.619?0.05:0.001),U0,0,F0),H(N7(s,F0+D0,l,W0,F0+D0>=0.619?0.05:0),U0);if(B){let F0={sponge:E.sponge,fillings:E.fillings},D0=Y("#ffffff",0.88,{map:W(BQ(F0,b||h?z:d0(k,-0.1),!1,9,Q.syrup))});H(J6(s,W9,0.62),D0),H(J6(s,Y9,0.62),D0)}if(h)H(N7(s,0.626,l,W0,0.045),e),H(xZ({r:1,h:0.62,y:0,plan:s},l,W0,xJ(31)),e);I0={at(F0,D0){let[U0,i]=s(F0*cJ);return[U0*D0*0.9,0.626,i*D0*0.9]},side(F0,D0){let U0=F0*cJ,[i,H0]=s(U0),a=(Math.atan2(H0,i)+cJ)%cJ;return B&&a>W9-0.06&&a<Y9+0.06?null:[i*1.01,0.62*D0,H0*1.01]},skip(F0,D0){let U0=(Math.atan2(D0,F0)+cJ)%cJ;return B&&U0>W9-0.06&&U0<Y9+0.06},middle:[0,0.62,B?-0.3:0],radius:D==="rectangle"?0.75:0.95}}if(f==="whipped"){let s=Y(d0(z,0.35),0.8),l=[[0,0],[0.1,0.005],[0.105,0.035],[0.07,0.052],[0.078,0.078],[0.04,0.098],[0.045,0.12],[0,0.155]];for(let W0=0;W0<16;W0++){let[F0,D0,U0]=I0.at(W0/16,D==="ring"?0.72:0.97);if(!I0.skip(F0,U0))H(U(l,0,cJ,9),s,F0,D0-0.02,U0)}}if(f==="fondant"||f==="whipped"){let s=Y(f==="fondant"?"#E9C9B4":d0(z,0.3),0.45),l=D==="ring"?(W0)=>[Math.sin(W0)*1,Math.cos(W0)*1]:e7(D,1);for(let W0=0;W0<90;W0++){let[F0,D0]=l(W0/90*cJ);if(!I0.skip(F0,D0))H(new $J(0.035,12,8),s,F0,0.035,D0)}}if(Q0)AQ(I0,F,Z,f==="cinnamon"?["#8A4B22","#A8672F","#E9D3AE"]:["#FFFFFF","#FBF7EE"],1100);I(I0),O=0.62+(L.some((s)=>t7.test(s))?0.8:0.14)}else if(J==="pot"){_=0.9;let w=0.56,D=1.2,R=Q.pack==="plastic",V=Q.layers?.length?Q.layers.slice(0,8):Array.from({length:6},(h,b)=>b%2?`filling:${E.fillings[(b>>1)%(E.fillings.length||1)]??"generic"}`:`sponge:${E.sponge}`),S=D/Math.max(6,V.length),B=$==="layers"?0.14:0,k=(h)=>R?w-0.15+0.15*Math.min(1,h/D):w;V.forEach((h,b)=>{let[Q0,c]=h.split(":"),e=Q0==="filling"?X(wJ("filling",c),0.45):Y(wJ("sponge",c),0.95),N0=S*(b+0.5)+0.03,I0=H(new p0(k(N0+S/2)-0.035,k(N0-S/2)-0.035,S-0.004,48),e,0,N0);G.push({object:I0,from:N0,to:N0+B*b})});let v=$==="layers"?B*(V.length-1):0,z=S*V.length+0.03;if($!=="layers"){let h=W(new _9({color:"#EAF4F6",roughness:0.05,transparent:!0,opacity:R?0.16:0.22,side:_J,depthWrite:!1,clearcoat:1})),b=R?[[0,0],[w-0.17,0],[w-0.15,0.03],[w,D+0.08]]:[[0,0],[w-0.05,0],[w,0.06],[w,D+0.02],[w-0.07,D+0.12],[w-0.07,D+0.2]];if(H(U(b),h).castShadow=!1,H(new FJ(R?w:w-0.07,R?0.018:0.028,10,72),h,0,R?D+0.08:D+0.2).rotation.x=Math.PI/2,Q.pack==="lid"){let Q0=H(new p0(w-0.04,w-0.04,0.09,48),X("#C9A24E",0.3),0.7,0.05,0.45);Q0.rotation.y=0.4}}let f={at:(h,b)=>[Math.cos(h*cJ)*b*(w-0.12),z+v,Math.sin(h*cJ)*b*(w-0.12)],skip:()=>!1,middle:[0,z+v,0],radius:w};for(let h of new Set(L)){if(h!=="cream"){a9(h,f,F,Z,Q.text);continue}let b=X("#FFFCF4",0.55);for(let Q0=0;Q0<4;Q0++)H(new FJ(0.34-Q0*0.09,0.085-Q0*0.01,14,48),b,0,z+0.06+Q0*0.085+v).rotation.x=Math.PI/2}O=Math.max(D+0.45,z+v+(L.some((h)=>t7.test(h))?0.9:0.45))}else if(J==="savory"||J==="sweets")_=1.3,O=J==="savory"?0.65:0.55,N(_),pY(Q.tray?.length?Q.tray:mY(J),F,Z);else{_=1.05,O=1.15;let w=Y("#EAD8C0",0.8),D=X("#8E3F63",0.4);H(new r0(1.4,0.62,1.4),w,0,0.31),H(new r0(1.48,0.16,1.48),w,0,0.66),H(new r0(1.5,0.81,0.2),D,0,0.345),H(new r0(0.2,0.81,1.5),D,0,0.345);for(let R of[-1,1])H(new FJ(0.16,0.05,12,40),D,R*0.15,0.86).rotation.set(0,0,R*-0.6);H(new $J(0.08,16,12),D,0,0.8)}let A=W(a7([[0,"rgba(74,44,28,.34)"],[0.55,"rgba(74,44,28,.12)"],[1,"rgba(74,44,28,0)"]])),C=new AJ(W(new Z9(_*1.15,64)),W(new H8({map:A,transparent:!0,depthWrite:!1})));return C.rotation.x=-Math.PI/2,C.position.set(0.06,-0.1,0),Z.add(C),{group:Z,height:O,radius:_,bottom:M,spread(w){for(let D of G)D.object.position.y=D.from+(D.to-D.from)*w},dispose(){for(let w of K)w.dispose()}}}var NJ=1024,YJ=256,A9=(J,Q,$,Z,K,W,Y=0)=>{J.fillStyle=W;for(let X of[0,-NJ,NJ])J.beginPath(),J.ellipse(Q+X,$,Z,K,Y,0,Math.PI*2),J.fill()},nJ=(J,Q,$,Z)=>{J.strokeStyle=$,J.lineWidth=Z,J.lineCap="round",J.beginPath(),Q.forEach(([K,W],Y)=>Y?J.lineTo(K,W):J.moveTo(K,W)),J.stroke()},rE={ombre(J,Q){let $=J.createLinearGradient(0,0,0,YJ);$.addColorStop(0,d0(Q,0.75)),$.addColorStop(0.5,Q),$.addColorStop(1,d0(Q,-0.35)),J.fillStyle=$,J.fillRect(0,0,NJ,YJ)},"ombre-side"(J,Q){let $=J.createLinearGradient(0,0,NJ,0);[[0,d0(Q,-0.3)],[0.25,Q],[0.5,d0(Q,0.7)],[0.75,Q],[1,d0(Q,-0.3)]].forEach(([Z,K])=>$.addColorStop(Z,K)),J.fillStyle=$,J.fillRect(0,0,NJ,YJ)},marble(J,Q,$){for(let Z=0;Z<40;Z++)A9(J,$()*NJ,$()*YJ,30+$()*80,10+$()*30,`${d0(Q,$()<0.5?-0.2:0.5)}55`,$()-0.5);for(let Z=0;Z<16;Z++){let K=$()*NJ,W=$()*YJ,Y=[[K,W]];for(let X=0;X<9;X++)Y.push([K+=12+$()*26,W+=$()*46-23]);nJ(J,Y,Z%4?d0(Q,-0.45):"#C9A14A",1+$()*3)}},watercolor(J,Q,$){let Z=[d0(Q,-0.3),"#E7A6B8","#9CC4E4","#F2D08A","#B9D8A6"];for(let K=0;K<46;K++){let W=$()*NJ,Y=$()*YJ,X=26+$()*70;for(let H=3;H>0;H--)A9(J,W,Y,X*H/3,X*H/4,`${Z[K%Z.length]}2E`)}},brush(J,Q,$){let Z=[d0(Q,-0.4),d0(Q,0.65),"#C9A14A"];for(let K=0;K<46;K++){let W=$()*NJ,Y=$()*YJ;for(let X=0;X<4;X++)nJ(J,[[W,Y+X*5],[W+60+$()*50,Y-14+X*5]],`${Z[K%3]}CC`,4)}},painting(J,Q,$){for(let Z=0;Z<14;Z++){let K=Z*NJ/14+$()*30,W=YJ*0.35+$()*YJ*0.45,Y=["#C2516B","#E08A3C","#8E5BC0"][Z%3];nJ(J,[[K,YJ],[K+6,W+30],[K,W]],"#4F7B3A",4),A9(J,K+18,W+40,18,7,"#6E9A52",-0.6);for(let X=0;X<6;X++)A9(J,K+Math.cos(X)*15,W+Math.sin(X)*15,11,11,Y);A9(J,K,W,8,8,"#F2C14E")}},airbrush(J,Q,$){let Z=[d0(Q,-0.45),"#E4317F","#2F5BC4"];for(let K=0;K<26;K++){let W=$()*NJ,Y=$()<0.5?0:YJ,X=J.createRadialGradient(W,Y,0,W,Y,130);X.addColorStop(0,`${Z[K%3]}88`),X.addColorStop(1,`${Z[K%3]}00`),J.fillStyle=X,J.fillRect(W-130,Y-130,260,260)}},transfer(J){for(let Q=0;Q<NJ;Q+=56)for(let $=20;$<YJ;$+=56){let Z=Q+($%112?28:0);for(let K=0;K<5;K++)A9(J,Z+Math.cos(K*1.26)*12,$+Math.sin(K*1.26)*12,7,7,"#5A2F1A");A9(J,Z,$,6,6,"#C9A14A")}},mirror(J,Q,$){for(let Z=0;Z<34;Z++)A9(J,$()*NJ,$()*YJ,40+$()*120,6+$()*20,`${d0(Q,$()<0.5?-0.3:0.65)}88`,($()-0.5)*0.8)},rainbow(J){["#E4465B","#F2913D","#F5D033","#58B368","#3D8FD6","#8E5BC0"].forEach((Q,$)=>{J.fillStyle=Q,J.fillRect(0,$*YJ/6,NJ,YJ/6+1)})},reveal(J){for(let[Q,$]of[[0,"#F3B6CB"],[NJ/4,"#A9CCEB"],[NJ/2,"#F3B6CB"],[NJ*3/4,"#A9CCEB"]])J.fillStyle=$,J.fillRect(Q,0,NJ/4+1,YJ)},craquele(J,Q,$){for(let Z=0;Z<130;Z++){let K=$()*NJ,W=$()*YJ,Y=[[K,W]];for(let X=0;X<4;X++)Y.push([K+=$()*56-28,W+=$()*44-22]);nJ(J,Y,d0(Q,-0.45),2)}},wood(J,Q,$){J.fillStyle="#A06A3E",J.fillRect(0,0,NJ,YJ);for(let Z=0;Z<NJ;Z+=9)nJ(J,Array.from({length:9},(K,W)=>[Z+Math.sin(W*0.9+Z)*4,W*YJ/8]),$()<0.5?"#6E4324":"#BB8556",2+$()*3);for(let Z=0;Z<NJ;Z+=128)nJ(J,[[Z,0],[Z,YJ]],"#4A2A14",5)},basket(J,Q){for(let $=0,Z=0;$<YJ;$+=36,Z++)for(let K=Z%2*40-80;K<NJ;K+=80)J.fillStyle=d0(Q,-0.08),J.fillRect(K,$+4,60,28),nJ(J,[[K,$+6],[K+60,$+6]],d0(Q,0.5),4),nJ(J,[[K,$+31],[K+60,$+31]],d0(Q,-0.4),5);for(let $=0;$<NJ;$+=40)nJ(J,[[$,0],[$,YJ]],d0(Q,-0.25),7)},lace(J){for(let Q=0;Q<NJ;Q+=64)for(let $ of[YJ*0.3,YJ*0.72]){J.strokeStyle="#FFFFFF",J.lineWidth=4;for(let Z of[26,14])J.beginPath(),J.arc(Q+32,$,Z,0,Math.PI*2),J.stroke();for(let Z=0;Z<8;Z++)A9(J,Q+32+Math.cos(Z*0.785)*34,$+Math.sin(Z*0.785)*34,5,5,"#FFFFFF")}for(let Q of[YJ*0.06,YJ*0.51,YJ*0.95])nJ(J,[[0,Q],[NJ,Q]],"#FFFFFF",4)},geometric(J,Q,$){let Z=[Q,d0(Q,-0.3),d0(Q,0.55),"#C9A14A"];for(let K=0;K<NJ;K+=64)for(let W=0;W<YJ;W+=64)for(let Y of[!0,!1])J.fillStyle=Z[Math.floor($()*($()<0.12?4:3))],J.beginPath(),J.moveTo(K,W),J.lineTo(K+64,W+64),J.lineTo(Y?K+64:K,Y?W:W+64),J.fill()},comb(J,Q){for(let $=8;$<YJ;$+=20)nJ(J,[[0,$],[NJ,$]],d0(Q,-0.22),7),nJ(J,[[0,$+8],[NJ,$+8]],d0(Q,0.45),4)},waves(J,Q){for(let $=10;$<YJ;$+=44){let Z=(K)=>Array.from({length:130},(W,Y)=>[Y*8,$+K+Math.sin(Y*0.25)*12]);nJ(J,Z(0),d0(Q,-0.25),11),nJ(J,Z(13),d0(Q,0.5),8)}},fabric(J,Q){for(let $=0;$<NJ;$+=16)nJ(J,[[$,0],[$,YJ]],`${d0(Q,-0.3)}88`,3);for(let $=0;$<YJ;$+=16)nJ(J,[[0,$],[NJ,$]],`${d0(Q,0.55)}AA`,3)},grainy(J,Q,$){for(let Z=0;Z<2600;Z++)A9(J,$()*NJ,$()*YJ,3,3,d0(Q,$()<0.5?-0.3:0.5))},spatula(J,Q,$){for(let Z=0;Z<90;Z++){let K=$()*NJ,W=$()*YJ,Y=50+$()*130;nJ(J,[[K,W],[K+Y/2,W-18],[K+Y,W-6]],`${d0(Q,$()<0.5?-0.18:0.5)}B0`,6+$()*14)}},rustic(J,Q,$){for(let Z=0;Z<70;Z++)A9(J,$()*NJ,$()*YJ,18+$()*44,8+$()*18,`${d0(Q,$()<0.5?-0.2:0.55)}99`,$()*3)}};function uY(J,Q){let $=rE[J],Z=$?f9(NJ,YJ,(K)=>{K.fillStyle=Q,K.fillRect(0,0,NJ,YJ),$(K,Q,xJ(J.length*131))},!0):null;if(J==="mirror")return{map:Z,rough:0.03,clear:1};if(J==="metallic")return{map:Z,rough:0.22,metal:0.45,clear:1};if(J==="pearl")return{map:Z,rough:0.18,metal:0.45,clear:0.8};if(J==="velvet")return{map:Z,rough:1};return{map:Z}}function lY(J,Q,$,Z,K,W){let Y=(D,R=0.7,V=0)=>K.own(new _9({color:new l0(D),roughness:R,metalness:V,side:_J})),X=Y(d0($,0.7),0.75),H=Y("#F2CD6B",0.3,0.5),U=Y("#E6EAF0",0.25,0.5),N=xJ(J.length*71),{from:q,to:E,r:G,h:O}=Q,_=E-q,M=(D)=>Array.from({length:Math.max(1,Math.floor(_*G/D))},(R,V)=>q+D/G*(V+0.5)),F=(D,R,V,S)=>{let B=K.add(D,R,W);if(B.position.copy(V),S)B.rotation.copy(S);return B},L=(D)=>new $9(0,Math.PI/2-D,0),I=(D,R,V)=>K.add(new u7(new m7(D),Math.max(8,D.length*4),R,8),V,W),A=new TJ([[0,0],[0.05,0.012],[0.052,0.035],[0.03,0.065],[0,0.1]].map(([D,R])=>new X0(D,R)),10),C=(D,R)=>{for(let V of M(0.085))F(A.clone(),X,Q.at(V,R,D),L(V)).rotateZ(Math.PI/2.4)},w=(D)=>{for(let R of M(0.34)){let V=0.15/G;if(R-V>=q&&R+V<=E)I([0,0.25,0.5,0.75,1].map((S)=>Q.at(R-V+S*V*2,0.016,D-Math.sin(S*Math.PI)*0.09)),0.018,X)}};if(J==="rosettes")for(let[D,R]of[[0,O*0.28],[1,O*0.72]])for(let V of M(0.19)){let S=Q.at(V+D*0.09/G,0.012,R);for(let[B,k]of[[0.07,0.022],[0.038,0.02],[0.012,0.016]])F(new FJ(B,k,8,20),X,S,L(V))}else if(J==="ruffles")for(let D=0;D<4;D++){let R=O*(0.14+D*0.23),V=Math.floor(_*G/0.05);I(Array.from({length:V+1},(S,B)=>Q.at(q+_*B/V,0.012+B%2*0.03,R+B%2*0.035)),0.022,X)}else if(J==="shells")C(0.03,0.03),C(O*0.5,0.02),C(O-0.03,0.012);else if(J==="scales"){let D=new Z9(0.085,20,Math.PI,Math.PI),R=[Y($,0.6),Y(d0($,-0.14),0.6),Y(d0($,0.35),0.6)];for(let V=0;V<6;V++)for(let S of M(0.15))F(D.clone(),R[V%3],Q.at(S+V%2*0.075/G,0.012+V*0.002,O-V*O/6.4),L(S));D.dispose()}else if(J==="lambeth")C(0.03,0.03),C(O-0.02,0.014),w(O*0.82),w(O*0.5);else if(J==="borders"){let D=new $J(0.038,12,8);for(let R of[0.035,O-0.03])for(let V of M(0.08))F(D.clone(),X,Q.at(V,0.014,R));D.dispose(),w(O*0.72)}else if(J==="floral"){let D=[Y("#F3B6C4",0.7),Y("#FFF4E4",0.7)],R=Y("#E2B752",0.4,0.5),V=new $J(0.034,10,8);for(let[S,B]of M(0.26).entries()){let k=O*(S%2?0.66:0.34);for(let v=0;v<5;v++){let z=v*Math.PI*0.4;F(V.clone(),D[S%2],Q.at(B+Math.cos(z)*0.045/G,0.012,k+Math.sin(z)*0.045),L(B)).scale.set(1,1,0.35)}F(new $J(0.022,8,6),R,Q.at(B,0.03,k))}V.dispose()}else if(J==="gold-leaf"||J==="silver-leaf"){let D=J==="gold-leaf"?H:U;for(let R=0;R<90;R++){let V=q+N()*_,S=O*(0.05+N()*0.9);F(new K9(0.04+N()*0.1,0.025+N()*0.06),D,Q.at(V,0.008+N()*0.006,S),L(V)).rotateZ(N()*3)}}else if(J==="fault-line"){let D=Y(Z,0.5),R=Math.floor(_*G/0.04),V=(v)=>Array.from({length:R+1},(z,f)=>Q.at(q+_*f/R,0.02,O*(0.5+v*0.15)+(N()-0.5)*0.06)),S=V(-1),B=V(1);I(S,0.016,H),I(B,0.016,H);let k=new $J(0.04,8,6);for(let v=0;v<R*4;v++){let z=q+N()*_;F(k.clone(),v%7?D:H,Q.at(z,-0.012,O*(0.38+N()*0.24))).scale.setScalar(0.7+N()*0.5)}k.dispose()}A.dispose()}var gJ=Math.PI*2,P9=0.045;function N8(J,Q,$,Z){let[K,W]=J(Q),Y=1-$/Math.hypot(K,W);return[K*Y,Z,W*Y]}function sY(J,Q){let $=[],Z=[],K=[],W=J[0].length;J.forEach((X,H)=>X.forEach((U,N)=>{$.push(...U),Z.push(...Q(H,N))}));for(let X=0;X<J.length-1;X++)for(let H=0;H<W-1;H++){let U=X*W+H,N=U+1,q=U+W,E=q+1;K.push(U,N,q,N,E,q)}let Y=new kJ;return Y.setAttribute("position",new e0($,3)),Y.setAttribute("uv",new e0(Z,2)),Y.setIndex(K),Y.computeVertexNormals(),Y}var pZ=(J,Q,$)=>Array.from({length:$+1},(Z,K)=>Q-(Q-J)*K/$);function PQ(J,Q,$,Z,K=P9){let W=[[0,0],[Q*0.33,0],[Q*0.66,0],[Q-K,0]];for(let X=1;X<=5;X++){let H=X/5*Math.PI/2;W.push([Q-K+K*Math.sin(H),K*(1-Math.cos(H))])}let Y=pZ($,Z,180);return sY(W.map(([X,H])=>Y.map((U)=>N8(J,U,H,X))),(X,H)=>[H/180,W[X][0]/Q])}function N7(J,Q,$,Z,K){let W=[0,Q,0],Y=[0.5,0.5],X=[];pZ($,Z,160).forEach((N,q)=>{let E=N8(J,N,K,Q);if(W.push(...E),Y.push(0.5+E[0]/3,0.5-E[2]/3),q)X.push(0,q,q+1)});let U=new kJ;return U.setAttribute("position",new e0(W,3)),U.setAttribute("uv",new e0(Y,2)),U.setIndex(X),U.computeVertexNormals(),U}function J6(J,Q,$){let Z=[[0,0],[1,0],[1,$-P9]],[K,W]=J(Q),Y=Math.hypot(K,W);for(let q=1;q<=5;q++){let E=q/5*Math.PI/2;Z.push([1-P9*(1-Math.cos(E))/Y,$-P9+P9*Math.sin(E)])}Z.push([0,$]);let X=[],H=[],U=[];Z.forEach(([q,E],G)=>{if(X.push(K*q,E,W*q),H.push(q,E/$),G>1)U.push(0,G-1,G)});let N=new kJ;return N.setAttribute("position",new e0(X,3)),N.setAttribute("uv",new e0(H,2)),N.setIndex(U),N.computeVertexNormals(),N}function xZ(J,Q,$,Z){let W=pZ(Q,$,560),Y=[0];for(let N=1;N<=560;N++){let q=J.plan(W[N-1]),E=J.plan(W[N]);Y.push(Y[N-1]+Math.hypot(E[0]-q[0],E[1]-q[1]))}let X=[];for(let N=0.06+Z()*0.1;N<Y[560]-0.05;N+=0.13+Z()*0.15)X.push([N,0.028+Z()*0.024,J.h*(0.1+Z()**1.5*0.5)]);let H=Y.map((N)=>{let q=0.045+0.012*Math.sin(N*23);for(let[E,G,O]of X){let _=Math.abs(N-E)/G;if(_<1)q=Math.max(q,O*(1-_**4))}return q}),U=14;return sY(Array.from({length:U+1},(N,q)=>W.map((E,G)=>{if(q<5){let M=(4-q)/4*Math.PI/2;return N8(J.plan,E,P9*(1-Math.cos(M))-0.006,J.h-P9+P9*Math.sin(M)+0.006)}let O=(q-4)/(U-4),_=0.006+0.02*Math.sqrt(Math.max(0,1-O**6))*Math.min(1,H[G]*6);return N8(J.plan,E,q===U?0:-_,J.h-P9-H[G]*O)})),(N,q)=>[q/560,1-N/U])}function iY(J,Q){let $=tE(J,Q),Z=J.scale??1;if(Z===1)return $;let K=new SJ;return $.group.scale.setScalar(Z),K.add($.group),{...$,group:K,bottom:($.bottom??-1.08)*Math.max(1,Z),height:$.height*Math.max(1.04,Z),radius:$.radius*1.06}}function tE(J,Q){let $=J.family??"cake";if(J.shape==="number"||J.shape==="letter")return hZ("glyph",J,Q);if($!=="cake"&&$!=="wedding"&&$!=="mini")return hZ($,J,Q);let Z=new SJ,K=[],W=(i)=>{return K.push(i),i},Y=new Map,X=(i,H0)=>{if(!Y.has(i))Y.set(i,W(H0()));return Y.get(i)},H=(i,H0=0.7,a={})=>{let O0=W(new D9({color:new l0(i),roughness:H0,side:_J}));return Object.assign(O0,a),O0},U=(i,H0,a={})=>{let O0=W(new _9({color:new l0(i),roughness:H0,side:_J,sheen:0.5,sheenRoughness:0.6,sheenColor:new l0("#FFF6EA")}));return Object.assign(O0,a),O0},N=(i,H0=0.22,a=0.8)=>W(new _9({color:new l0(i),roughness:H0,clearcoat:a,clearcoatRoughness:0.18,side:_J})),q=(i,H0,a=Z,O0=!0)=>{let m=new AJ(W(i),H0);return m.castShadow=O0,m.receiveShadow=!0,a.add(m),m},E={add:(i,H0,a)=>q(i,H0,a),standard:H,glossy:(i,H0=0.3)=>N(i,H0),group:()=>new SJ,own:W},G=wJ("color",J.color),O=cY(J.color),_=_Q(J.frosting),M=["ganache","chocolate","goiabada","milk","lemon"].includes(J.frosting),F=J.frosting==="powdered-sugar"||J.frosting==="cinnamon",L=F?wJ("sponge",J.tiers[0]?.sponge??"generic"):"",I=F?H(d0(L,-0.1),0.85):M?N(G,J.frosting==="ganache"?0.22:0.3):J.frosting==="fondant"?H(G,0.92):U(G,J.frosting==="buttercream"?0.55:J.frosting==="whipped"?0.82:0.68,_?{bumpMap:_,bumpScale:J.frosting==="whipped"?0.9:1.4}:{}),A=J.finish!=="smooth"?J.finish:J.frosting==="mirror"?"mirror":J.sheen==="rainbow"?"rainbow":J.theme==="reveal"?"reveal":"smooth",C=F?void 0:uY(A,G),w=J.sheen==="metal"?0.5:J.sheen==="pearl"?0.4:0,D=C&&(C.map||C.rough!==void 0||w)?W(new _9({color:new l0(C.map?"#ffffff":G),map:C.map?W(C.map):null,roughness:C.rough??(w?0.3:0.6),metalness:C.metal??w,clearcoat:C.clear??(M?0.7:0)})):I,V=["marble","watercolor","wood","mirror","metallic","pearl","velvet","rustic","spatula","grainy","airbrush","craquele","smooth"].includes(A)?D:I,S=J.finish==="sharp"?0.008:J.finish==="rounded"?0.12:P9,B=N(O,0.36,0.3),k=J.tiers.length,v=k?gZ[k-1][0]/100+0.3:1.46;if($==="mini")N0(v);else F0(v);let z=0,f=J.tiers.map((i,H0)=>{let a=gZ[k-1][H0]/100,O0=nY[k-1][H0]/100,m={r:a,h:O0,y:z,plan:e7(J.shape,a)};return z+=O0,m}),h=[],b=Q==="cut",Q0=b?Y9:0,c=b?W9+gJ:gJ;if(Q==="layers"){let i=0,H0=k>2?0.09:0.13;if(f.forEach((a,O0)=>{let m=J.tiers[O0],t=X(`sponge-${m.sponge}`,()=>IQ(m.sponge,3)),$0=o9.slice(1).map((_0,T0)=>{let A0=m.fillings[(T0>>1)%(m.fillings.length||1)];if(!(T0%2))return{h:(_0-o9[T0])*a.h,material:H("#ffffff",0.9,{map:t}),soaked:!0};let f0=A0?wJ("filling",A0):d0(wJ("sponge",m.sponge),-0.12);return{h:(_0-o9[T0])*a.h,material:N(f0,0.4)}});$0.push({h:0.07,material:J.finish==="drip"?B:V});let E0=a.y,R0=J.syrup?$0.flatMap((_0)=>("soaked"in _0)?[_0,{h:0.014,material:N(J.syrup,0.12)}]:[_0]):$0;for(let _0 of R0){let T0=new SJ,A0=Math.min(P9,_0.h*0.45);q(PQ(a.plan,_0.h,0,gJ,A0),_0.material,T0),q(N7(a.plan,_0.h,0,gJ,A0),_0.material,T0),q(N7(a.plan,0,0,gJ,0),_0.material,T0),T0.position.y=E0,Z.add(T0),h.push({object:T0,from:E0,to:E0+i}),E0+=_0.h,i+=H0}}),f.length){let a=f[f.length-1],O0=new SJ;D0([{...a,y:a.y+0.07}],O0),Z.add(O0),h.push({object:O0,from:0,to:i-H0})}z+=i}else if(f.forEach((i,H0)=>{let a=new SJ;a.position.y=i.y,Z.add(a);let O0=J.tiers[H0],m=J.finish==="naked"||J.finish==="semi-naked",t=J.finish==="naked"?0.05:0.42,$0=m?H("#ffffff",0.85,{map:X(`naked-${H0}`,()=>yY(O0,G,40+H0,t))}):D;if(q(PQ(i.plan,i.h,Q0,c,S),$0,a),q(N7(i.plan,i.h,Q0,c,S),J.finish==="drip"?B:J.finish==="naked"?H(d0(wJ("sponge",O0.sponge),-0.05),0.9):V,a),b){let E0=H("#ffffff",0.88,{map:X(`cut-${H0}`,()=>BQ(O0,J.finish==="drip"?O:G,m,60+H0,J.syrup))});q(J6(i.plan,W9,i.h),E0,a),q(J6(i.plan,Y9,i.h),E0,a)}if(J.finish==="drip")q(xZ(i,Q0,c,xJ(31+H0)),B,a);if(lY(J.finish,{at:(E0,R0,_0)=>new x(...N8(i.plan,E0,-R0,_0)),from:b?Y9:0,to:b?W9+gJ:gJ,r:i.r,h:i.h},G,wJ("filling",O0.fillings[0]??"generic"),{add:(E0,R0,_0)=>q(E0,R0,_0),own:W},a),A==="smooth"&&(J.frosting==="whipped"||J.frosting==="buttercream"))l(i,a);if(A==="smooth"&&(J.frosting==="whipped"||J.frosting==="meringue")&&H0===f.length-1&&!J.decorations.length&&!J.text&&!J.theme)s(i,a)}),f.length)D0(f,Z);if($==="wedding"&&f.length&&Q!=="layers")e();function e(){let i=H("#F3EBDD",0.18,{metalness:0.55});for(let O0 of f){let m=[],t=b?Y9:0,$0=b?W9+gJ:gJ-0.001,E0=Math.round(($0-t)*O0.r/0.058);for(let R0=0;R0<=E0;R0++)m.push(new x(...N8(O0.plan,t+($0-t)*R0/E0,-0.022,O0.y+0.028)));W0(new $J(0.028,14,10),i,m.map((R0)=>({p:R0})),Z)}let H0=H("#CDA55A",0.25,{metalness:1}),a=f[f.length-1];for(let[O0,m]of[[-0.085,0.5],[0.085,-0.5]]){let t=q(new FJ(0.16,0.022,16,72),H0);t.position.set(O0,a.y+a.h+0.17,b?-a.r*0.25:0),t.rotation.y=m}}function N0(i){let H0=H("#C9A27A",0.85),a=i*1.95;q(new r0(a,0.08,a),H0).position.y=-0.04;for(let[m,t,$0,E0]of[[0,-a/2,a,0.05],[-a/2,0,0.05,a],[a/2,0,0.05,a]])q(new r0($0,0.22,E0),H0).position.set(m,0.03,t);let O0=q(new r0(a,a*0.5,0.05),H0);if(O0.position.set(0,a*0.23,-a/2-0.1),O0.rotation.x=-0.22,J.pack==="kit"){let m=q(new r0(0.42,0.28,0.015),H("#FFF9EE",0.8));m.position.set(a*0.34,0.16,a/2+0.06),m.rotation.set(-0.25,-0.2,0.08),q(new $J(0.05,14,10),N("#C9204A",0.3)).position.set(a*0.34,0.17,a/2+0.09)}if(J.pack==="bow"||J.pack==="kit"){let m=N("#8E3F63",0.4);q(new r0(a+0.03,0.09,0.03),m).position.set(0,0.02,a/2);for(let t of[-1,1]){let $0=q(new FJ(0.13,0.035,10,32),m);$0.position.set(t*0.13,0.06,a/2+0.04),$0.rotation.z=t*-0.5}}}function I0(i,H0){let a=H0?Math.min(0.9,H0.r/i.r+0.06):0;return{at(O0,m){let t=O0*gJ,[$0,E0]=i.plan(t),R0=a+(0.9-a)*m;return[$0*R0,i.y+i.h,E0*R0]},skip(O0,m){let t=(Math.atan2(m,O0)+gJ)%gJ;return b&&t>W9-0.06&&t<Y9+0.06},side(O0,m){let t=O0*gJ;return b&&t>W9-0.06&&t<Y9+0.06?null:N8(i.plan,t,-0.012,i.y+i.h*m)},middle:[0,i.y+i.h,b?-i.r*0.3:0],radius:i.r}}function s(i,H0){let a=U(d0(G,0.25),0.8),O0=[[0,0],[0.07,0.004],[0.074,0.025],[0.05,0.038],[0.056,0.056],[0.03,0.07],[0.032,0.086],[0,0.11]].map(([$0,E0])=>new X0($0,E0)),m=I0(i),t=Math.round(i.r*14);for(let $0=0;$0<t;$0++){let[E0,R0,_0]=m.at($0/t,0.93);if(!m.skip(E0,_0))q(new TJ(O0,9),a,H0).position.set(E0,R0,_0)}}function l(i,H0){let a=[],O0=b?Y9:0,m=b?W9+gJ:gJ-0.001,t=Math.round((m-O0)*i.r/0.068);for(let $0=0;$0<=t;$0++)a.push(new x(...N8(i.plan,O0+(m-O0)*$0/t,-0.01,0.03)));W0(new $J(0.036,14,10),H(d0(G,0.1),0.6),a.map(($0)=>({p:$0})),H0)}function W0(i,H0,a,O0){if(!a.length)return;let m=new W7(W(i),H0,a.length),t=new GJ,$0=new I9;a.forEach(({p:E0,r:R0,s:_0=1,c:T0},A0)=>{if(t.compose(E0,$0.setFromEuler(R0||new $9),new x(_0,_0,_0)),m.setMatrixAt(A0,t),T0)m.setColorAt(A0,new l0(T0))}),m.castShadow=!0,m.receiveShadow=!0,W(m),O0.add(m)}function F0(i){let H0=N("#FBF7F0",0.3),a=H("#CDA55A",0.28,{metalness:1}),O0=(m)=>new TJ(m.map(([t,$0])=>new X0(t,$0)),96);q(O0([[0,-0.09],[i-0.02,-0.09],[i,-0.065],[i,-0.015],[i-0.025,0],[0,0]]),H0),q(O0([[i*0.5,-0.8],[i*0.49,-0.775],[i*0.26,-0.7],[0.24,-0.54],[0.17,-0.34],[0.22,-0.09]]),H0);for(let[m,t,$0]of[[i-0.06,0.001,0.006],[i,-0.04,0.012],[i*0.5,-0.795,0.014]]){let E0=q(new FJ(m,$0,8,128),a,Z,!1);E0.rotation.x=Math.PI/2,E0.position.y=t}}function D0(i,H0){let a=new Set(J.decorations),O0=i[i.length-1],m=xJ(7),t=(A0,f0,i0,g=0)=>{let[OJ,s0]=A0.plan(f0*Math.PI/180);return new x(OJ*i0,A0.y+A0.h+g,s0*i0)},$0=(A0)=>{let f0=(A0%360+360)%360*Math.PI/180;return b&&f0>W9-0.1&&f0<Y9+0.1},E0=Math.min(1.12,Math.max(0.86,O0.r/0.9)),R0=a.has("flowers"),_0=H0;if(F){let A0=J.frosting==="cinnamon"?["#8A4B22","#A8672F","#E9D3AE"]:["#FFFFFF","#FBF7EE"];i.forEach((f0,i0)=>AQ(I0(f0,i[i0+1]),E,_0,A0,900))}let T0=[...a,...J.theme?[`theme:${J.theme}`]:[],...J.text&&!J.decorations.some((A0)=>A0.startsWith("topper"))?["text"]:[]];for(let A0 of T0){if(xY.includes(A0))continue;if(A0.startsWith("side:")||A0==="orn:ribbons")i.forEach((f0)=>a9(A0,I0(f0),E,_0,J.text));else a9(A0,I0(O0),E,_0,J.text)}if(a.has("sprinkles")){let A0=["#C9808B","#C29A45","#FFF8EC","#7E9468","#8E3B4A"],f0=[];i.forEach((i0,g)=>{let OJ=i[g+1],s0=OJ?OJ.r/i0.r+0.08:0;for(let EJ=0;EJ<(OJ?110:190);EJ++){let G0=m()*360,t0=s0+Math.sqrt(m())*(0.92-s0),y0=m()*gJ;if(!$0(G0))f0.push({p:t(i0,G0,t0,0.012),r:new $9(Math.PI/2,0,y0),c:A0[EJ%A0.length]})}}),W0(new vJ(0.009,0.036,3,6),H("#ffffff",0.45),f0,H0)}if(a.has("generic")){let A0=[];for(let f0=0;f0<360;f0+=12){if($0(f0)||R0&&f0>135&&f0<200)continue;let i0=f0%24?0.65:1;A0.push({p:t(O0,f0,0.86,0.035*i0),s:i0})}W0(new $J(0.038,20,14),H("#D9B565",0.22,{metalness:0.9}),A0,H0)}if(a.has("strawberries")){let A0=N("#C01F3A",0.35),f0=H("#4F7B3A",0.7),i0=new TJ([[0,0],[0.035,0.012],[0.075,0.055],[0.102,0.115],[0.108,0.16],[0.09,0.2],[0.05,0.222],[0,0.214]].map(([EJ,G0])=>new X0(EJ,G0)),28),g=new $J(0.006,6,4),OJ=H("#F0CB74",0.5),s0=new Y7(dY(0.085,0.032));for(let EJ=0;EJ<10;EJ++){let G0=EJ*36+12;if($0(G0)||R0&&G0>120&&G0<235)continue;let t0=new SJ;q(i0,A0,t0);let y0=[];for(let m0=0;m0<34;m0++){let DJ=0.2+m0/34*0.68,j=m0*2.4,P=DJ*0.214,u=P<0.115?0.035+(P-0.012)*0.65:0.108-Math.max(0,P-0.16)*0.5;y0.push({p:new x(Math.cos(j)*u,P,Math.sin(j)*u)})}W0(g,OJ,y0,t0);for(let m0=0;m0<6;m0++){let DJ=q(s0,f0,t0);DJ.rotation.set(-Math.PI/2+0.25,0,m0*gJ/6,"YXZ"),DJ.position.y=0.22}q(new p0(0.008,0.012,0.06,6),f0,t0).position.set(0.006,0.245,0),t0.position.copy(t(O0,G0,a.has("generic")?0.6:0.68,-0.012)),t0.rotation.set((m()-0.5)*0.35,m()*gJ,(m()-0.5)*0.35),t0.scale.setScalar(E0*(0.9+m()*0.2)),H0.add(t0)}}if(R0){let A0=["#F8C9D0","#F2AEBB"],f0=["#FFFBF2","#FBEBD0"],i0=eE(),g=new Y7(dY(0.27,0.085),12),OJ=H("#738C5E",0.75),s0=H("#C29A45",0.4,{metalness:0.6}),EJ=(t0)=>{let y0=new SJ,m0=t0.map((j)=>H(j,0.72,{emissive:new l0(j).multiplyScalar(0.14)}));[[8,1.02,0.32,0],[7,0.88,0.72,1],[6,0.7,1.05,0],[5,0.52,1.3,1],[3,0.38,1.45,0]].forEach(([j,P,u,q0],Y0)=>{for(let M0=0;M0<j;M0++){let L0=new SJ;L0.rotation.y=M0*gJ/j+Y0*0.5;let r=q(i0,m0[q0],L0);r.rotation.x=-u,r.scale.setScalar(P),r.position.y=Y0*0.012,y0.add(L0)}});let DJ=[];for(let j=0;j<11;j++)DJ.push({p:new x(Math.cos(j*2.4)*j*0.0026,0.088,Math.sin(j*2.4)*j*0.0026)});return W0(new $J(0.011,8,6),s0,DJ,y0),y0},G0=(t0,y0,m0,DJ)=>{let j=new SJ;j.position.copy(t0),j.rotation.y=m0,j.scale.setScalar(y0);for(let u of DJ?[0.2,2.5,4.3]:[0.4,3.4]){let q0=q(g,OJ,j);q0.rotation.set(-Math.PI/2+0.08,0,u,"YXZ"),q0.position.y=0.014}let P=EJ(DJ?A0:f0);if(P.position.y=0.055,P.rotation.x=0.6,P.scale.setScalar(DJ?1.15:0.8),j.add(P),DJ)for(let[u,q0,Y0,M0]of[[-0.17,0.05,0.66,f0],[0.15,0.09,0.6,A0]]){let L0=EJ(M0);L0.position.set(u,0.032,q0),L0.rotation.set(0.55,0,-u*2),L0.scale.setScalar(Y0),j.add(L0)}H0.add(j)};if(G0(t(O0,b?188:158,0.55),E0*1.55,0.3,!0),G0(t(O0,318,0.6),E0*1.25,2.1,!1),i.length>1){let t0=i[0];G0(t(t0,24,(1+i[1].r/t0.r)/2),E0*1.25,1.1,!0)}}if(a.has("candle")){let A0=new SJ;A0.position.set(0,O0.y+O0.h,b?-O0.r*0.22:0);let f0=H("#ffffff",0.5,{map:X("candle",hY)});q(new p0(0.028,0.034,0.46,24),f0,A0).position.y=0.23,q(new p0(0.004,0.004,0.045,6),H("#3A2418",1),A0).position.y=0.48;let i0=new TJ([[0,0],[0.026,0.018],[0.034,0.042],[0.022,0.08],[0.006,0.118],[0,0.13]].map(([OJ,s0])=>new X0(OJ,s0)),24);q(i0,W(new H8({color:"#FFB43A",toneMapped:!1})),A0,!1).position.y=0.495;let g=new a6(W(new g7({map:X("glow",()=>a7([[0,"rgba(255,214,130,.75)"],[1,"rgba(255,214,130,0)"]])),depthWrite:!1,toneMapped:!1})));g.position.y=0.55,g.scale.setScalar(0.42),A0.add(g),H0.add(A0)}}let U0=new AJ(W(new K9(v*2.1,v*2.1)),W(new H8({map:X("table",()=>a7([[0,"rgba(74,44,28,.34)"],[0.55,"rgba(74,44,28,.12)"],[1,"rgba(74,44,28,0)"]])),transparent:!0,depthWrite:!1})));return U0.rotation.x=-Math.PI/2,U0.position.set(0.08,$==="mini"?-0.09:-0.81,0),Z.add(U0),{group:Z,bottom:$==="mini"?-0.15:void 0,height:(k?z:0.1)+([...J.decorations,J.text?"text":"",J.theme?"theme":""].some((i)=>t7.test(i))?0.66:$==="wedding"?0.42:0.26),radius:$==="mini"?v*1.22:v,spread(i){for(let H0 of h)H0.object.position.y=H0.from+(H0.to-H0.from)*i},dispose(){for(let i of K)i.dispose()}}}function dY(J,Q){let $=new S9;return $.moveTo(0,0),$.quadraticCurveTo(J*0.45,Q,J,0),$.quadraticCurveTo(J*0.45,-Q,0,0),$}function eE(){let J=new Z9(1,24),Q=J.getAttribute("position");for(let $=0;$<Q.count;$++){let Z=Q.getX($),W=(Q.getY($)+1)/2,Y=Z*0.07*(0.35+W*0.8);Q.setXYZ($,Y,W**2*0.045+Y*Y*4,W*0.125)}return J.computeVertexNormals(),J}var mZ=0.27,Jq=0.08,Qq=1.2,$q=0.75,Zq=2.2;function FO(J,Q){let $=new fZ({canvas:J,antialias:!0,alpha:!0,powerPreference:"low-power"}),Z=(navigator.hardwareConcurrency||4)<=4;$.setPixelRatio(Math.min(devicePixelRatio||1,Z?1.5:2)),$.toneMapping=j7,$.shadowMap.enabled=!0,$.shadowMap.type=v6,$.shadowMap.autoUpdate=!1;let K=new K7,W=new bZ,Y=new X7($),X=Y.fromScene(W,0.04);K.environment=X.texture,K.environmentIntensity=0.6;let H=new d7("#FFF3E2",1.9);H.position.set(-3,5.5,3.5),H.castShadow=!0,H.shadow.mapSize.setScalar(Z?1024:2048),H.shadow.bias=-0.0004,H.shadow.normalBias=0.02,H.shadow.radius=4,Object.assign(H.shadow.camera,{left:-2.4,right:2.4,top:4.2,bottom:-1.8,near:1,far:14});let U=new d7("#EAF0FF",0.35);U.position.set(4,2.5,2),K.add(H,U,new EQ("#FFF8EF","#B79C86",0.35));let N=new Q9(26,1,0.1,60),q=matchMedia("(prefers-reduced-motion: reduce)"),E,G=0,O=mZ,_=1,M=!1,F="whole",L="",I,A=0,C=0,w=0,D=!1;function R(){let l=J.parentElement?.parentElement?.querySelector(":scope > .views");if(M||!l||!l.offsetHeight)return 0;return Math.max(0,J.getBoundingClientRect().bottom-l.getBoundingClientRect().top)}function V(){if(!E)return;let{clientWidth:l,clientHeight:W0}=J;if(!l||!W0)return;let F0=E.bottom??-1.08,D0=E.height,U0=(F0+D0)/2,i=Math.min(0.4,R()/W0),H0=Math.tan(N.fov*Math.PI/360)*(1-i)*0.94,a=H0/(1-i)*N.aspect,O0=Math.cos(O),m=Math.sin(O),t=0;for(let E0=0;E0<16;E0++){let R0=E0/16*Math.PI*2,_0=Math.cos(R0)*E.radius,T0=Math.sin(R0)*E.radius;for(let A0 of[F0-U0,D0-U0]){let f0=A0*O0-T0*m,i0=A0*m+T0*O0;t=Math.max(t,i0+Math.abs(_0)/a,i0+Math.abs(f0)/H0)}}let $0=t/_;if(N.position.set(Math.sin(G)*O0*$0,U0+m*$0,Math.cos(G)*O0*$0),N.lookAt(0,U0,0),i)N.setViewOffset(l,W0,0,i*W0/2,l,W0);else N.clearViewOffset()}function S(l){if(A=0,D)return;if(I){let W0=Math.min(1,(l-I.start)/I.length);if(I.step(1-(1-Math.max(0,W0))**3),$.shadowMap.needsUpdate=!0,w&&l-w>90)C++;if(w=l,W0>=1)I=void 0,w=0;if(C>25)return Q.fail()}if(V(),$.render(K,N),J.dataset.frames=String(Number(J.dataset.frames||0)+1),I)B()}let B=()=>{if(!A&&!D)A=requestAnimationFrame(S)};function k(l,W0){if(q.matches)W0(1),I=void 0;else I={start:performance.now(),length:l,step:W0};$.shadowMap.needsUpdate=!0,B()}function v(){let{clientWidth:l,clientHeight:W0}=J;if(!l||!W0)return;$.setSize(l,W0,!1),N.aspect=l/W0,N.updateProjectionMatrix(),B()}let z=new Map,f=0,h=()=>{let[l,W0]=[...z.values()];return Math.hypot(l.x-W0.x,l.y-W0.y)},b=(l)=>{if(!z.size)f=0;z.set(l.pointerId,{x:l.clientX,y:l.clientY}),J.setPointerCapture(l.pointerId)},Q0=(l)=>{let W0=z.get(l.pointerId);if(!W0)return;let F0=z.size===2?h():0,D0=l.clientX-W0.x,U0=l.clientY-W0.y;if(z.set(l.pointerId,{x:l.clientX,y:l.clientY}),f+=Math.abs(D0)+Math.abs(U0),z.size===2){if(M&&F0)s.zoom(h()/F0);return}if(G-=D0*0.01,M||l.pointerType==="mouse")O=Math.min(Qq,Math.max(Jq,O+U0*0.006));B()},c=(l)=>{if(z.delete(l.pointerId)&&l.type==="pointerup"&&f<8&&!z.size)Q.tap()},e=(l)=>{if(!M)return;l.preventDefault(),s.zoom(Math.exp(-l.deltaY*0.0015))},N0=(l)=>{l.preventDefault(),Q.fail()};J.addEventListener("pointerdown",b),J.addEventListener("pointermove",Q0),J.addEventListener("pointerup",c),J.addEventListener("pointercancel",c),J.addEventListener("wheel",e,{passive:!1}),J.addEventListener("webglcontextlost",N0);let I0=new ResizeObserver(v);I0.observe(J);let s={update(l,W0){let F0=JSON.stringify([l,W0]);if(F0===L)return;let D0=!E,U0=W0!==F,i=E&&JSON.parse(L)[0].tiers.length!==l.tiers.length;if(L=F0,F=W0,E)K.remove(E.group),E.dispose();E=iY(l,W0),K.add(E.group);let H0=E;if(W0==="layers")k(U0?700:1,(a)=>H0.spread(U0?a:1));else if(D0||i)k(450,(a)=>{H0.group.position.y=(1-a)*0.18,H0.group.scale.setScalar(0.96+0.04*a)});else I=void 0,$.shadowMap.needsUpdate=!0,B();if(U0&&W0==="cut")G=0},resize:v,rotate(l){let W0=G;k(280,(F0)=>{G=W0+l*F0})},zoom(l){_=Math.min(Zq,Math.max($q,_*l)),B()},reset(){G=0,O=mZ,_=1,B()},setFull(l){if(M=l,J.classList.toggle("full",l),!l)O=mZ,_=1;v()},dispose(){D=!0,cancelAnimationFrame(A),I0.disconnect(),J.removeEventListener("pointerdown",b),J.removeEventListener("pointermove",Q0),J.removeEventListener("pointerup",c),J.removeEventListener("pointercancel",c),J.removeEventListener("wheel",e),J.removeEventListener("webglcontextlost",N0),E?.dispose(),X.dispose(),Y.dispose(),W.dispose(),$.dispose(),$.forceContextLoss()}};return v(),s}export{FO as createViewer};
