'use client';
import {useId} from 'react';
import {X} from 'lucide-react';
import {useI18n} from './i18n';
export type GestureExampleId='rotate'|'zoom'|'explode'|'select'|'pause'|'resume';
/** Curved hand silhouettes with a separated thumb, four fingers and palm creases. */
function HandDiagram({pose}:{pose:'pinch'|'point'|'open'|'fist'}){
 const id=useId().replace(/:/g,'');
 const outline={
  open:'M-17 42 -20 24 C-23 16-29 11-34 5 L-43-6 Q-48-12-42-16 Q-37-19-32-12 L-23-2 -26-43 Q-27-51-20-52 Q-13-53-12-43 L-9-17 -10-52 Q-10-61-3-61 Q4-61 4-52 L6-17 8-46 Q9-54 16-53 Q22-52 21-44 L20-12 27-32 Q30-40 36-36 Q42-33 38-25 L31 5 Q30 19 19 28 L17 42 Z',
  point:'M-17 42 -20 24 Q-28 18-32 8 Q-39-1-33-6 Q-28-10-22-2 L-23-42 Q-24-53-17-54 Q-10-54-10-43 L-9-13 Q-5-23 3-16 Q9-23 16-14 Q24-20 29-9 Q34-5 31 7 L28 18 Q25 25 17 29 L16 42 Z',
  fist:'M-17 42 -20 25 Q-30 18-32 7 Q-37-4-28-9 L-26-16 Q-28-26-19-27 Q-10-29-5-22 Q-1-31 7-27 Q15-29 19-21 Q27-25 31-14 L32 6 Q31 20 18 29 L17 42 Z',
  pinch:'M-17 42 -20 26 Q-31 20-34 5 L-40-14 Q-45-25-35-30 Q-32-32-29-30 L-29-37 Q-29-51-18-52 Q-6-53-2-37 L2-16 Q8-26 14-18 Q22-22 26-12 Q34-12 33-1 L30 14 Q27 24 17 30 L17 42 Z M-27-31 Q-23-41-17-34 Q-12-27-18-20 Q-24-15-28-22 Q-30-26-27-31 Z',
 }[pose];
 return <g className="gesture-hand" strokeLinecap="round" strokeLinejoin="round"><defs><linearGradient id={`skin-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffddbd"/><stop offset=".5" stopColor="#fac5a0"/><stop offset="1" stopColor="#f0a384"/></linearGradient></defs><path d={outline} fill={`url(#skin-${id})`} fillRule="evenodd" stroke="#e8a188" strokeWidth=".45"/>
  <path d="M-17 12 Q-9 30 13 25 Q5 36-13 29 Z" fill="#ffdfb8" opacity=".65"/>
  {pose==='open'?<><path d="M-25-42 -15-44 -10-13 -5-6 Q-17-13-25-42 M-9-50-1-53 3-16 9-4 Q-6-13-9-50 M10-44 17-45 18-11 22-3 Q10-10 10-44 M28-29 34-29 27 0 23 8 Q20-4 28-29" fill="#f4a28b" opacity=".55"/><path d="M-40-10 Q-35-9-30-4 L-19 9 Q-24 8-29 4Z" fill="#f3947b" opacity=".65"/></>:null}
  {pose==='point'?<><path d="M-22-41 Q-22-49-17-50 L-17-13 -12 2 Q-23-4-22-41" fill="#f49f84" opacity=".65"/><path d="M-5-11 Q0-19 5-10 L8-3 Q1-5-5-11 M8-10 Q13-18 18-9 L21-2 Q13-3 8-10 M20-7 Q27-14 30-4 L29 4 Q24 2 20-7" fill="#f3987e" opacity=".5"/></>:null}
  {pose==='pinch'?<><path d="M-39-15 Q-43-23-35-27 L-29-25 Q-35-15-24-6 L-22 5 Q-32 1-39-15" fill="#f28d77" opacity=".65"/><path d="M-25-38 Q-24-49-17-49 Q-7-45-5-34 L-2-15 Q-10-21-12-36 Q-18-44-25-38" fill="#f5a287" opacity=".6"/><path d="M2-14 Q8-23 14-15 L16-7 Q9-8 2-14 M15-12 Q22-19 26-10 L28-2 Q21-3 15-12" fill="#f39780" opacity=".55"/></>:null}
  {pose==='fist'?<><path d="M-25-14 Q-20-24-8-14 Q0-24 9-16 Q16-23 22-13 L29-8 Q12-10 8-4 Q-1-12-10-4 Z" fill="#f39c82" opacity=".6"/><path d="M-30 1 Q-22-3-9 4 L-1 10 Q-15 16-24 9Z" fill="#ffcba9"/></>:null}
  <g fill="none" stroke="#d68770" strokeWidth=".8" opacity=".5">
   <path d="M-13 31 Q0 34 13 30 M-12 35 Q0 38 12 34"/>
   {pose==='open'?<><path d="M-19 6 Q-10 9-7 23 M-15 1 Q0-5 20 4 M-6 16 Q6 9 21 12 M-23-20 -14-21 M-7-28 3-28 M9-25 19-24 M26-14 34-11"/></>:null}
   {pose==='point'?<><path d="M-22 5 Q-11 10-10 23 M-20-28-12-28 M-19-38-12-38 M-8-12 Q-1-6 3-12 M4-13 Q10-5 16-11 M16-10 Q22-3 28-8 M-4 7 Q11 15 24 9"/></>:null}
   {pose==='fist'?<><path d="M-25-12 Q-16-18-7-10 M-6-17 Q1-21 8-15 M9-18 Q16-18 19-11 M20-13 Q26-13 29-7 M-29 5 Q-18-3-4 2 Q4 6-1 13 Q-9 18-20 13 M-4 3 Q10 8 26 2 M-10 22 Q2 25 17 20"/><path d="M-24 1 Q-19-2-15 3 L-12 9 Q-19 10-23 6 Z" fill="#ffe0c4"/></>:null}
   {pose==='pinch'?<><path d="M-35-27 Q-30-32-26-28 M-17-44 Q-8-40-8-34 M-31 2 Q-17 8-14 23 M2-14 Q7-6 13-12 M14-14 Q20-6 25-10 M25-8 Q29-3 31 0 M-8 17 Q9 23 23 14"/><ellipse cx="-33" cy="-23" rx="4" ry="5" fill="#ffe0c4"/></>:null}
  </g>{pose==='pinch'?<circle cx="-29" cy="-30" r="5" fill="none" stroke="var(--accent)" strokeWidth="1.5"/>:null}
 </g>;
}
export default function GestureExample({gesture,title,onClose}:{gesture:GestureExampleId;title:string;onClose:()=>void}){
 const {t}=useI18n();const two=gesture==='zoom'||gesture==='explode';const pose=gesture==='pause'?'open':gesture==='resume'?'fist':gesture==='explode'||gesture==='select'?'point':'pinch';
 return <div className={`gesture-example gesture-example-${gesture}`} role="group" aria-label={t('Gesture example')}><button type="button" className="gesture-example-close" aria-label={t('Close gesture example')} onClick={onClose}><X size={14}/></button><svg viewBox="0 0 260 150" role="img" aria-label={t(title)}><path d="M12 125H248 M130 12V137" stroke="var(--line)" strokeDasharray="3 5" fill="none"/>{two?<><g className="gesture-demo-pair"><g transform="translate(65 75)"><g className="gesture-demo-left"><g transform="scale(-1 1)"><g transform="scale(.85)"><HandDiagram pose={pose}/></g></g></g></g><g transform="translate(195 75)"><g className="gesture-demo-right"><g transform="scale(.85)"><HandDiagram pose={pose}/></g></g></g></g><path className="gesture-demo-arrows" d="M96 132H59L66 126 M59 132 66 138 M164 132H201L194 126 M201 132 194 138" fill="none" stroke="currentColor" strokeWidth="1.6"/></>:<><g transform="translate(128 76)"><g className="gesture-demo-single"><g transform="scale(.85)"><HandDiagram pose={pose}/></g></g></g>{gesture==='rotate'?<path className="gesture-demo-arrows" d="M63 48C38 67 42 94 65 104 M65 104 54 105 M65 104 62 94" fill="none" stroke="currentColor" strokeWidth="1.6"/>:null}{gesture==='select'?<circle className="gesture-demo-dwell" cx="113.5" cy="30" r="12" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="76"/>:null}{gesture==='pause'||gesture==='resume'?<circle className="gesture-demo-hold" cx="127" cy="68" r="57" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5"/>:null}</>}</svg><p>{t(title)}</p></div>;
}
