import React,{useEffect,useState} from 'react';
import {onAuthStateChanged} from 'firebase/auth';
import {auth,usingStagingFirebase} from './firebase';
import {apiEndpoint} from './triplogixApi.js';

/**
 * Piloto Stripe Express. La sesión heredada driver_session NO autentica dinero.
 * Sin FirebaseAuth real + authUid en conductores/{id}, no hay onboarding.
 */
export default function StripeConnectDriverSandbox({driverId}){
  const [verified,setVerified]=useState(false);
  const [state,setState]=useState(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const apiReady=(()=>{try{return apiEndpoint('/api/stripe/config').startsWith('https://');}catch{return false;}})();
  useEffect(()=>onAuthStateChanged(auth,user=>{setVerified(usingStagingFirebase && auth.app.options.projectId==='triplogix-auth-staging' && Boolean(user?.emailVerified));setState(null);setError('');}),[]);
  const request=async(path,verb='GET')=>{
    const user=auth.currentUser;
    if(!usingStagingFirebase || auth.app.options.projectId!=='triplogix-auth-staging' || !user?.emailVerified)
      throw new Error('Es necesario autenticar y verificar tu identidad Firebase de pruebas antes de conectar Stripe.');
    if(!apiReady)throw new Error('Falta configurar el servidor de pruebas Stripe Connect.');
    const token=await user.getIdToken();
    const response=await fetch(apiEndpoint(path),{
      method:verb,cache:'no-store',redirect:'error',credentials:'omit',headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json'},
      ...(verb==='POST'?{body:JSON.stringify({driverId})}:{})
    });
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error||'El servidor de pruebas no está disponible');
    return result;
  };
  const check=async()=>{
    setLoading(true);setError('');
    try{setState(await request('/api/stripe/driver-status?driverId='+encodeURIComponent(driverId)));}
    catch(e){setError(e.message);}finally{setLoading(false);}
  };
  const onboard=async()=>{
    if(!window.confirm('Abrir el registro de Stripe Connect en MODO PRUEBA. No se realizan pagos ni depósitos. ¿Continuar?'))return;
    setLoading(true);setError('');
    try{
      const result=await request('/api/stripe/connect-onboard','POST');
      if(!result.sandbox||!/^https:\/\/connect\.stripe\.com\//.test(result.url||''))
        throw new Error('No se recibió un enlace seguro de Stripe Connect de prueba');
      window.open(result.url,'_blank','noopener,noreferrer');
    }catch(e){setError(e.message);}finally{setLoading(false);}
  };
  return <section className="mx-5 mt-4 rounded-2xl bg-blue-50 border-2 border-blue-200 p-4 space-y-3" aria-label="Stripe Connect pruebas">
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-[10px] px-2 py-1 rounded-full bg-blue-700 text-white font-black">STRIPE CONNECT · SOLO PRUEBAS</span>
      <h3 className="text-sm font-black text-slate-800">Mi cuenta de cobros</h3>
    </div>
    <p className="text-[11px] text-slate-700">Cuando el sistema de pagos se autorice, podrás verificar tu cuenta bancaria con Stripe y consultar liquidaciones. Esta sección NO muestra ganancias pagadas ni permite retirar fondos.</p>
    {state&&<p className="text-xs text-slate-700 rounded-lg bg-white p-3 border border-blue-100">
      Cuenta: <b>{state.connected?'Registrada en pruebas':'Pendiente'}</b><br/>
      Cobros: <b>{state.chargesEnabled?'Verificados':'No habilitados'}</b> ·
      Depósitos: <b>{state.payoutsEnabled?'Habilitados en pruebas':'Pendientes'}</b>
    </p>}
    {!verified&&<p className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
      Pendiente de migración: la contraseña del conductor aún no equivale a una sesión verificada de Firebase Authentication. Esta función permanece bloqueada.
    </p>}
    {!!error&&<p role="alert" className="text-xs text-red-700 rounded-lg bg-red-50 p-2">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={!verified||!apiReady||loading}
        onClick={check} className="px-4 py-2.5 bg-white border border-blue-300 rounded-lg text-xs font-black text-blue-800 disabled:opacity-40">
        {loading?'Consultando…':'Consultar estado'}
      </button>
      <button type="button" disabled={!verified||!apiReady||loading}
        onClick={onboard} className="px-4 py-2.5 bg-blue-800 text-white rounded-lg text-xs font-black disabled:opacity-40">
        Verificar con Stripe (prueba)
      </button>
    </div>
    <p className="text-[10px] text-slate-500">Las transferencias reales seguirán desactivadas hasta autorización expresa y pruebas de conciliación.</p>
  </section>;
}
