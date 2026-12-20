export const CATEGORIES = [
  {id:'cafe',name:'Café & Restaurant',short:'Café / Restaurant',scene:'Café',icon:'coffee',description:'Explore service flow, seating and space allocation.', fields:[['seats','Planned seats','count','e.g. 32'],['tables','Tables','count','e.g. 12'],['kitchen','Kitchen area','m²','e.g. 24'],['staff','Staff per shift','people','e.g. 8'],['visitors','Customers per day','people','e.g. 90'],['hours','Operating hours per day','hours','e.g. 10'],['parking','Parking spaces','spaces','e.g. 4']]},
  {id:'education',name:'Education',short:'Education',scene:'Institute',icon:'book',description:'Plan learning spaces and circulation.',fields:[['students','Students','people','e.g. 150'],['classrooms','Classrooms','rooms','e.g. 8'],['seats','Seats per classroom','count','e.g. 25'],['teachers','Teachers','people','e.g. 15'],['floors','Floors','levels','e.g. 2'],['labs','Labs','rooms','e.g. 2'],['washrooms','Washrooms','rooms','e.g. 4']]},
  {id:'healthcare',name:'Healthcare',short:'Healthcare',scene:'Medical',icon:'plus',description:'Examine room allocation and care capacity.',fields:[['beds','Beds','beds','e.g. 20'],['doctors','Doctors','people','e.g. 8'],['nurses','Nurses','people','e.g. 12'],['rooms','Consultation rooms','rooms','e.g. 6'],['waiting','Waiting area','m²','e.g. 40'],['theatres','Operating theatres','rooms','e.g. 1'],['emergency','Emergency rooms','rooms','e.g. 2']]},
  {id:'residential',name:'Residential',short:'Residential',scene:'Residential',icon:'home',description:'Consider rooms, shared areas and living patterns.',fields:[['floors','Floors','levels','e.g. 2'],['rooms','Rooms','rooms','e.g. 5'],['occupants','Occupants','people','e.g. 6'],['kitchens','Kitchens','rooms','e.g. 1'],['bathrooms','Bathrooms','rooms','e.g. 3'],['parking','Parking spaces','spaces','e.g. 2']]},
  {id:'commercial',name:'Commercial',short:'Commercial',scene:'Commercial',icon:'building',description:'Test workstations, visitors and circulation.',fields:[['workstations','Workstations','desks','e.g. 24'],['staff','Staff','people','e.g. 28'],['visitors','Visitors per day','people','e.g. 45'],['storage','Storage area','m²','e.g. 12'],['hours','Operating hours per day','hours','e.g. 9'],['floors','Floors','levels','e.g. 2']]},
  {id:'industrial',name:'Industrial',short:'Industrial',scene:'Industrial',icon:'factory',description:'Map production zones and operational constraints.',fields:[['zones','Production zones','zones','e.g. 3'],['machines','Machines','units','e.g. 12'],['shifts','Shifts per day','shifts','e.g. 2'],['workers','Workers per shift','people','e.g. 25'],['storage','Storage area','m²','e.g. 85'],['loading','Loading bays','bays','e.g. 2']]}
];
export const OBJECTIVES=['Maximize capacity','Improve space utilization','Reduce operating costs','Improve efficiency','Plan expansion','Improve visitor experience','Improve resource use'];
export const BARRIERS=['Limited space','Budget constraints','Staffing shortages','Capacity bottlenecks','Accessibility','Energy or water limits','Safety considerations','Maintenance'];
export const FURNITURE={
 cafe:[['table','Table + 2 seats',1.4,1.4,2],['counter','Service counter',2.4,0.8,0],['kitchen','Kitchen block',3.0,2.4,0]],
 education:[['desk','Study desk',1.2,0.8,1],['teacher','Teacher desk',1.6,0.8,0],['cabinet','Storage',1.2,0.7,0]],
 healthcare:[['bed','Patient bed',2.1,1.1,1],['desk','Consultation desk',1.5,0.8,0],['cabinet','Storage',1.2,0.7,0]],
 residential:[['sofa','Sofa',2.1,0.9,3],['table','Dining table',1.6,1.2,4],['bed','Bed',2.1,1.6,2]],
 commercial:[['desk','Workstation',1.4,0.8,1],['table','Meeting table',2.4,1.2,6],['cabinet','Storage',1.2,0.7,0]],
 industrial:[['machine','Machine',2.0,1.5,0],['rack','Storage rack',2.4,0.8,0],['station','Work station',1.5,1.1,1]]
};
export function itemSpec(category,type){return (FURNITURE[category]||FURNITURE.cafe).find(x=>x[0]===type)}
export function checkLayout(items,width,length){
 const issues=[]; const clearance=.6;
 items.forEach((a,i)=>{
  const aw=a.w/2, ad=a.d/2;
  if(a.x-aw<0||a.x+aw>width||a.z-ad<0||a.z+ad>length) issues.push(`${a.label} ${i+1} extends beyond the entered floor boundary.`);
  for(let j=i+1;j<items.length;j++){
   const b=items[j];const dx=Math.abs(a.x-b.x)-(a.w+b.w)/2;const dz=Math.abs(a.z-b.z)-(a.d+b.d)/2;
   if(dx<0&&dz<0) issues.push(`${a.label} ${i+1} overlaps ${b.label} ${j+1}.`);
   else if(dx<clearance&&dz<clearance) issues.push(`${a.label} ${i+1} and ${b.label} ${j+1} have less than ${clearance} m edge clearance.`);
  }
 });return issues;
}
export function metrics(items,width,length){const area=width*length;const occupied=items.reduce((s,o)=>s+o.w*o.d,0);return {area,occupied,share:area?occupied/area*100:0,capacity:items.reduce((s,o)=>s+o.capacity,0),count:items.length}}
export function reviewQuestions(data,category){const q=[];
 if(!data.width||!data.length) q.push('What are the usable floor width and length? The spatial model requires both measurements.');
 if(!data.fields[category==='cafe'?'seats':category==='healthcare'?'beds':category==='education'?'students':'floors'] && ['cafe','healthcare','education','residential'].includes(category)) q.push('What capacity or occupancy are you planning for? You can leave it unknown for now.');
 const text=(data.customBarrier+' '+data.barriers.join(' ')).toLowerCase();
 if(text.includes('park')) q.push('For parking, what frontage or nearby parking is available, and are there local restrictions?');
 if(text.includes('budget')||text.includes('cost')) q.push('Is there an approximate budget range? Without one, cost comparisons cannot be estimated.');
 if(text.includes('accessib')) q.push('Which accessibility requirements or local standards apply? These need a qualified review.');
 if(text.includes('staff')) q.push('Which hours or shifts are affected by staffing constraints?');
 if(!data.objectives.length&&!data.customObjective) q.push('Which outcome matters most to you? Select an objective or describe one in your own words.');
 return q;
}
