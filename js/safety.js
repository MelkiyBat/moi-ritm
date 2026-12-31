/* Безопасность: числа остаются числами, даты — датами */
function sanitize(o){const nums=['hours','rate','adjust','amount','minutes','reps','rir','weight','sleep','energy','fatigue','nutrition','waist','chest','arm','thigh','height'];if(o&&typeof o==='object')for(const [k,v] of Object.entries(o)){if(v&&typeof v==='object')sanitize(v);else if(nums.includes(k)&&v!==''&&v!=null)o[k]=Number.isFinite(Number(v))?Number(v):0;else if(k==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(v))o[k]='1970-01-01';}return o}
sanitize(s);
