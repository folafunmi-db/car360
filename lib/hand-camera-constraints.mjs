/** Distinguish phones from tablets and desktop browsers; viewport width is not a device signal. */
export function isPhoneCameraDevice(userAgent=''){
 return /iPhone|iPod/i.test(userAgent)||(/Android/i.test(userAgent)&&/Mobile/i.test(userAgent));
}
/** Facing modes work on phones even before camera names are available. */
export function handCameraConstraints(choice='user'){
 const source=choice==='user'||choice==='environment'?{facingMode:{ideal:choice}}:choice?{deviceId:{exact:choice}}:{};
 return {video:{...source,width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false};
}
