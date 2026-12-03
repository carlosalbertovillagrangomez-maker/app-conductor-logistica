import React,{useState,useEffect} from 'react';
import App from './App.jsx';
import {LOCATION_NOTICE,locationPageVisible} from './locationPrivacy.js';

export default function LocationConsentGate(){
  const [consent,setConsent]=useState(null);
  const [showNotice,setShowNotice]=useState(true);
  const [visible,setVisible]=useState(locationPageVisible);
  useEffect(()=>{
    const update=()=>setVisible(locationPageVisible());
    document.addEventListener('visibilitychange',update);
    return ()=>document.removeEventListener('visibilitychange',update);
  },[]);
  const decide=accepted=>{setConsent(accepted);setShowNotice(false);};
  return <>
    {consent!==null&&<>
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-slate-100 text-slate-800 text-xs">
        <span>{consent?'GPS autorizado para esta sesión':'GPS desactivado'}</span>
        <button type="button" className="underline font-bold p-2" onClick={()=>{setShowNotice(true);}}>Permiso de ubicación</button>
      </div>
      <App locationConsent={consent===true&&!showNotice} locationVisible={visible} onRequestLocation={()=>setShowNotice(true)}/>
    </>}
    {showNotice&&<div className="fixed inset-0 z-[20000] bg-slate-950/80 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="location-notice-title" aria-describedby="location-notice-body">
      <div className="bg-white text-slate-900 rounded-2xl shadow-xl p-5 max-w-md w-full max-h-[90dvh] overflow-y-auto">
        <p className="text-xs font-black text-orange-700 mb-2">TRIPLOGIX CONDUCTOR</p>
        <h1 id="location-notice-title" className="text-xl font-black mb-3">Uso de tu ubicación GPS</h1>
        <p id="location-notice-body" className="text-sm leading-relaxed">{LOCATION_NOTICE}</p>
        <div className="flex flex-col gap-3 mt-5">
          <button type="button" onClick={()=>decide(true)} className="rounded-xl bg-orange-600 text-white font-bold p-3">Aceptar y continuar</button>
          <button type="button" onClick={()=>decide(false)} className="rounded-xl border border-slate-400 font-bold p-3">No aceptar</button>
        </div>
      </div>
    </div>}
  </>;
}
