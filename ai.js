const API_KEY='mstrl_H9WpiyCdJFkVAS6cU9fpNbZxdLDqPBNf_3iidL3';
async function ask(){
  const res=await timeout(fetch('https://api.mistral.ai/v1/chat/completions',{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+API_KEY},
    body:JSON.stringify({model:'mistral-small-latest',messages:history})
  }),30000);
  if(!res.ok)throw new Error('api');
  const data=await res.json();
  const t=data.choices?.[0]?.message?.content?.trim();
  if(!t)throw new Error('empty');
  return t;
}
