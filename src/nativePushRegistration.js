// Registra FCM sin dejar promesas pendientes si falla un listener nativo.
export const registerNativePush = (push, { timeoutMs = 15000 } = {}) =>
  new Promise((resolve, reject) => {
    const handles = new Set();
    let settled = false;
    const remove = handle => Promise.allSettled([
      Promise.resolve().then(() => handle?.remove?.())
    ]);
    const cleanup = () => {
      for (const handle of handles) void remove(handle);
      handles.clear();
    };
    const finish = (error, token) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      if (error) reject(error);
      else resolve(token);
    };
    const timer = setTimeout(() => {
      finish(new Error('Tiempo agotado registrando notificaciones.'));
    }, timeoutMs);
    const retain = handle => {
      if (settled) {
        void remove(handle);
        return false;
      }
      handles.add(handle);
      return true;
    };
    const register = async () => {
      const registration = await push.addListener('registration', token => {
        const value = token?.value || '';
        finish(value ? null : new Error('FCM no devolvió un token válido.'), value);
      });
      if (!retain(registration)) return;
      const errorHandle = await push.addListener('registrationError', error => {
        finish(new Error(error?.error || 'No se pudo registrar FCM.'));
      });
      if (!retain(errorHandle)) return;
      await push.register();
    };
    void register().catch(error => finish(error));
  });
