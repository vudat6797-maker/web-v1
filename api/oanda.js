// Read-only OANDA gateway. Secrets belong in the hosting environment, never GitHub Pages.
const cache=new Map();let discoveredAccount=null;
const intervals={'1m':['M1',1],'3m':['M1',3],'5m':['M5',1],'15m':['M15',1],'30m':['M30',1],'1h':['H1',1],'2h':['H2',1],'4h':['H4',1],'6h':['H6',1],'8h':['H8',1],'12h':['H12',1],'1d':['D',1],'2d':['D',2],'3d':['D',3],'1w':['W',1],'2w':['W',2],'1M':['M',1]};
function dayNumber(time){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(time*1000));const get=k=>Number(parts.find(p=>p.type===k).value);return Date.UTC(get('year'),get('month')-1,get('day'))/86400000}
function aggregate(input,tf,factor){
 if(factor===1)return input;const result=[];for(const candle of input){const unit=tf==='3m'?Math.floor(candle.time/180):tf==='2w'?Math.floor((dayNumber(candle.time)-1)/14):Math.floor(dayNumber(candle.time)/factor);let last=result.at(-1);if(!last||last.bucket!==unit){last={...candle,bucket:unit};result.push(last)}else{last.high=Math.max(last.high,candle.high);last.low=Math.min(last.low,candle.low);last.close=candle.close;last.volume+=candle.volume;last.closeTime=candle.closeTime;last.complete=candle.complete}}return result.map(({bucket,...c})=>c)
}
async function apiGet(path,token,base){const response=await fetch(base+path,{headers:{Authorization:'Bearer '+token,'Accept-Datetime-Format':'RFC3339'},signal:AbortSignal.timeout(12000)});if(!response.ok){const error=new Error(response.status===401||response.status===403?'OANDA từ chối quyền truy cập dữ liệu.':'Không lấy được dữ liệu OANDA ('+response.status+').');error.status=502;throw error}return response.json()}
async function handler(req,res){
 const origin=req.headers.origin,allowed=process.env.OANDA_ALLOWED_ORIGIN||'https://vudat6797-maker.github.io';res.setHeader('Vary','Origin');res.setHeader('Cache-Control','no-store');if(origin&&origin!==allowed){res.statusCode=403;res.end(JSON.stringify({error:'Nguồn truy cập không được phép.'}));return}if(origin)res.setHeader('Access-Control-Allow-Origin',allowed);res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');res.setHeader('Content-Type','application/json; charset=utf-8');if(req.method==='OPTIONS'){res.statusCode=204;res.end();return}if(req.method!=='GET'){res.statusCode=405;res.setHeader('Allow','GET, OPTIONS');res.end(JSON.stringify({error:'Chỉ hỗ trợ đọc dữ liệu.'}));return}
 try{
  const url=new URL(req.url,'https://oanda.local'),tf=url.searchParams.get('tf')||'4h',config=intervals[tf],count=Number(url.searchParams.get('count')||500),to=url.searchParams.get('to');
  if(!config||!Number.isInteger(count)||count<1||count>5000||(to!==null&&(!Number.isFinite(Number(to))||Number(to)<0||Number(to)>Date.now()/1000+86400))){res.statusCode=400;res.end(JSON.stringify({error:'Khung giờ, số nến hoặc thời gian không hợp lệ.'}));return}
  const token=process.env.OANDA_API_TOKEN;if(!token){res.statusCode=503;res.end(JSON.stringify({error:'Máy chủ chưa được cài mã truy cập OANDA.'}));return}
  const environment=process.env.OANDA_ENVIRONMENT||'live';if(!['live','practice'].includes(environment))throw new Error('Môi trường OANDA chưa hợp lệ.');const base=environment==='live'?'https://api-fxtrade.oanda.com':'https://api-fxpractice.oanda.com';
  let account=process.env.OANDA_ACCOUNT_ID||discoveredAccount;if(!account){const result=await apiGet('/v3/accounts',token,base);if(result.accounts?.length!==1)throw new Error('Cần cấu hình đúng OANDA_ACCOUNT_ID cho tài khoản có XAU/USD.');account=discoveredAccount=result.accounts[0].id}
  if(!/^[A-Za-z0-9-]+$/.test(account))throw new Error('Tài khoản OANDA không hợp lệ.');
  const key=environment+':'+account+':'+tf+':'+count+':'+to,cached=cache.get(key);if(cached&&Date.now()-cached.at<4500){res.statusCode=200;res.end(cached.body);return}
  const [granularity,factor]=config,query=new URLSearchParams({price:'M',granularity,count:String(Math.min(5000,count*factor+factor-1)),smooth:'false',dailyAlignment:'17',alignmentTimezone:'America/New_York',weeklyAlignment:'Friday'});if(to!==null)query.set('to',new Date(Number(to)*1000).toISOString());
  const data=await apiGet('/v3/accounts/'+encodeURIComponent(account)+'/instruments/XAU_USD/candles?'+query,token,base);
  if(data.instrument!=='XAU_USD'||!Array.isArray(data.candles))throw new Error('OANDA không trả về nến XAU/USD.');
  const candles=data.candles.map(c=>({time:Date.parse(c.time)/1000,open:Number(c.mid?.o),high:Number(c.mid?.h),low:Number(c.mid?.l),close:Number(c.mid?.c),volume:Number(c.volume),complete:!!c.complete}));
  if(candles.some(c=>!['time','open','high','low','close','volume'].every(k=>Number.isFinite(c[k]))))throw new Error('Dữ liệu nến OANDA không hợp lệ.');
  const normalized=aggregate(candles.sort((a,b)=>a.time-b.time),tf,factor).filter(c=>to===null||c.time<Number(to)).slice(-count);
  const body=JSON.stringify({source:'OANDA',instrument:'XAU_USD',environment,priceComponent:'M',volumeType:'tick',tf,candles:normalized});cache.set(key,{at:Date.now(),body});if(cache.size>128)cache.delete(cache.keys().next().value);res.statusCode=200;res.end(body);
 }catch(e){res.statusCode=e.status||502;res.end(JSON.stringify({error:e.name==='TimeoutError'?'OANDA phản hồi quá lâu.':e.message}))}
}
module.exports=handler;module.exports.aggregate=aggregate;module.exports.intervals=intervals;
