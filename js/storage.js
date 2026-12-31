/* LOCAL_STORAGE_GUARD — transactional local persistence with recovery lock */
(function(root){
  function clone(value){return JSON.parse(JSON.stringify(value));}
  function create(storage,key,defaults){
    let state=defaults(),loadError=null,lastSavedRaw=JSON.stringify(state);
    try{
      const raw=storage.getItem(key);
      if(raw!==null){
        const parsed=JSON.parse(raw);
        if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('Stored data must be an object');
        state={...state,...parsed};
      }
      lastSavedRaw=JSON.stringify(state);
    }catch(error){loadError=error;state=defaults();}
    function save(next){
      if(loadError)return {ok:false,reason:'load',state:clone(state)};
      try{
        const serialized=JSON.stringify(next);
        storage.setItem(key,serialized);
        lastSavedRaw=serialized;
        state=clone(next);
        return {ok:true};
      }catch(error){
        return {ok:false,reason:'write',state:JSON.parse(lastSavedRaw)};
      }
    }
    function replace(next){
      const serialized=JSON.stringify(next);
      storage.setItem(key,serialized);
      lastSavedRaw=serialized;
      state=clone(next);
      loadError=null;
      return true;
    }
    return {get state(){return clone(state);},get loadError(){return loadError;},save,replace};
  }
  const api={create};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.MoiRitmStorage=api;
})(typeof globalThis!=='undefined'?globalThis:this);
