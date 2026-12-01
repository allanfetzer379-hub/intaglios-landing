(function(){
 'use strict';
 var c=window.BACKEND_CONFIG||{},offer=window.LANDING_CONFIG,settings={facebook:[],tiktok:[]};
 if(!c.ready||!offer||offer.pixelProduct!=='lyw')return;
 function loadFacebook(){if(window.fbq)return;var q=window.fbq=function(){q.callMethod?q.callMethod.apply(q,arguments):q.queue.push(arguments);};q.queue=[];q.loaded=true;q.version='2.0';window._fbq=q;var script=document.createElement('script');script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(script);}
 function loadTikTok(){if(window.ttq)return;window.TiktokAnalyticsObject='ttq';var q=window.ttq=[];q.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie'];q.setAndDefer=function(target,method){target[method]=function(){target.push([method].concat(Array.prototype.slice.call(arguments)));};};q.methods.forEach(function(method){q.setAndDefer(q,method);});q._i={};q._t={};q._o={};q.instance=function(id){var instance=q._i[id]||[];q.methods.forEach(function(method){q.setAndDefer(instance,method);});return instance;};q.load=function(id){q._i[id]=[];q._i[id]._u='https://analytics.tiktok.com/i18n/pixel/events.js';q._t[id]=Date.now();q._o[id]={};var script=document.createElement('script');script.async=true;script.src=q._i[id]._u+'?sdkid='+encodeURIComponent(id)+'&lib=ttq';document.head.appendChild(script);};}
 var product={content_ids:[offer.productSku],content_type:'product',contents:[{id:offer.productSku,quantity:1,item_price:offer.amount}],value:offer.amount,currency:offer.currency,num_items:1};
 var tiktokProduct={content_ids:product.content_ids,content_type:'product',contents:[{content_id:offer.productSku,quantity:1,price:offer.amount}],quantity:1,value:offer.amount,currency:offer.currency};
 var checkoutKey=offer.productSku+':checkout',orderKey=offer.productSku+':confirmed-order';
 var ready=false,pending=[],memory={};
 function get(storage,key){try{return storage.getItem(key);}catch(ignore){return memory[key]||null;}}
 function put(storage,key,value){memory[key]=value;try{storage.setItem(key,value);}catch(ignore){}}
 function session(){try{return window.sessionStorage;}catch(ignore){return null;}}
 function persistent(){try{return window.localStorage;}catch(ignore){return null;}}
 function dispatch(event,id){
  if(!ready){pending.push([event,id]);return;}
  ['facebook','tiktok'].forEach(function(platform){if(event==='CompleteRegistration'&&platform!=='facebook')return;settings[platform].forEach(function(p){
   var key=offer.productSku+':event:'+platform+':'+p.id+':'+event+':'+id;
   var storage=event==='Purchase'||event==='Lead'||event==='CompleteRegistration'?persistent():session();
   if(get(storage,key))return;
   try{
    if(platform==='facebook')window.fbq('trackSingle',p.id,event,event==='Lead'||event==='CompleteRegistration'?{}:product,{eventID:event+':'+id});
    else window.ttq.instance(p.id).track(event==='Lead'?'SubmitForm':event,event==='Lead'?{}:tiktokProduct,{event_id:event+':'+id});
    put(storage,key,'1');
   }catch(ignore){/* A blocked pixel must not affect the checkout. */}
  });});
 }
 function checkoutId(){
  var saved;try{saved=JSON.parse(get(session(),checkoutKey)||'null');}catch(ignore){}
  if(!saved||Date.now()-saved.at>30*60*1000){saved={id:crypto.randomUUID(),at:Date.now()};put(session(),checkoutKey,JSON.stringify(saved));}
  return saved.id;
 }
 if(/\/order(?:\.html)?$/.test(location.pathname))dispatch('InitiateCheckout',checkoutId());
 var offerElement=document.getElementById('product-offer');
 if(offerElement&&window.IntersectionObserver){
  var observer=new IntersectionObserver(function(entries){if(entries.some(function(e){return e.isIntersecting;})){observer.disconnect();dispatch('ViewContent',crypto.randomUUID());}},{threshold:0.1});
  observer.observe(offerElement);
 }
 fetch(c.url+'/rest/v1/rpc/get_site_product_pixel_config',{method:'POST',headers:{apikey:c.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({p_site:'intaglios',p_product:'lyw'})}).then(function(r){if(!r.ok)throw Error();return r.json();}).then(function(data){
  if(!data||data.site!=='intaglios'||data.product!=='lyw')throw Error();
  settings.facebook=(data.facebook||[]).filter(function(p){return p.enabled&&/^\d+$/.test(p.id);});
  settings.tiktok=(data.tiktok||[]).filter(function(p){return p.enabled&&/^[A-Za-z0-9]+$/.test(p.id);});
  if(settings.facebook.length){loadFacebook();settings.facebook.forEach(function(p){window.fbq('init',p.id);window.fbq('trackSingle',p.id,'PageView');});}
  if(settings.tiktok.length){loadTikTok();settings.tiktok.forEach(function(p){window.ttq.load(p.id);window.ttq.instance(p.id).page();});}
  ready=true;pending.splice(0).forEach(function(e){dispatch(e[0],e[1]);});
  if(/\/thanks(?:\.html)?$/.test(location.pathname)){
   var id=get(session(),orderKey);
   if(id){
    dispatch('Purchase',id);
    dispatch('Lead',id); // Preserve existing lead campaigns while adding purchase reporting.
    dispatch('CompleteRegistration',id);
    try{session().removeItem(orderKey);session().removeItem(checkoutKey);}catch(ignore){}
   }
  }
 }).catch(function(){/* Tracking failure must never block an order. */});
})();
