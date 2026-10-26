/** Completion means pressing Finish, with a separate flag for visiting every step. */
export function createBreakdownTracker({emit,now=Date.now,makeId=()=>crypto.randomUUID()}){
 let run=null;
 function properties(){return {model_id:run.model_id,guide_id:run.id,step_count:run.count,visited_count:run.visited.size,duration_ms:Math.max(0,Math.round(now()-run.started))};}
 return {
  step({model_id,index,count,component_id}){
   if(count<2||index<0||index>=count)return;
   if(run&&run.model_id!==model_id)this.exit('part_changed');
   if(!run){run={id:makeId(),model_id,count,step:index,visited:new Set(),started:now()};emit('breakdown_started',{model_id,guide_id:run.id,step_count:count});}
   run.step=index;run.visited.add(index);emit('breakdown_step_viewed',{model_id,guide_id:run.id,step:index+1,step_count:count,component_id});
  },
  finish(){if(!run)return;emit('breakdown_completed',{...properties(),all_steps_seen:run.visited.size===run.count});run=null;},
  exit(reason){if(!run)return;emit('breakdown_exited',{...properties(),step:run.step+1,reason});run=null;},
 };
}
export function createVisibleClock(now=()=>performance.now(),visible=true){
 let elapsed=0,since=visible?now():null;
 return {read(){return elapsed+(since===null?0:now()-since);},setVisible(value){if(value&&since===null)since=now();else if(!value&&since!==null){elapsed+=now()-since;since=null;}}};
}
