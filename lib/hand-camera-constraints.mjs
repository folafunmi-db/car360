/** Facing modes work on phones even before camera names are available. */
export function handCameraConstraints(choice='user'){
 const source=choice==='user'||choice==='environment'?{facingMode:{ideal:choice}}:{deviceId:{exact:choice}};
 return {video:{...source,width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false};
}
