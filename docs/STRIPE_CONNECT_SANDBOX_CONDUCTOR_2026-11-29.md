# TRIPLOGIX Conductor - Stripe Connect sandbox
Fecha: 29 de noviembre de 2026. Únicamente rama de prueba.

## Flujo previsto
1. Conductor entra a su cuenta con Firebase Authentication (NO la sesión local heredada).
2. El administrador vincula de manera privada el UID verificado de Firebase con el ID de expediente en stripeIdentityBindings.
3. Se configura VITE_TRIPLOGIX_STRIPE_SANDBOX=true y VITE_STRIPE_TEST_API_BASE con el URL de Preview de Cliente.
4. El conductor consulta su estado y puede pulsar «Verificar con Stripe (prueba)».
5. El servidor de Cliente comprueba el token Firebase, que el expediente existe, la vinculación privada, y crea o reutiliza una cuenta Stripe Connect Express de prueba, guardando accountId exclusivamente en stripeConnectDrivers.
6. El conductor verifica identidad y datos bancarios en Stripe; la app no guarda claves, CLABE ni datos sensibles.
7. El backend comprueba charges_enabled / payouts_enabled antes de autorizar cargo de prueba.
8. Política aprobada 29/11: Mauricio retiene 10% del TOTAL capturado. Stripe cobra sus comisiones e impuestos y el conductor recibe 90% del TOTAL MENOS las comisiones reales del cargo mediante una transferencia posterior (separate charges and transfers). **No usar destination charge ni prometer al conductor el 90% íntegro.** Los depósitos bancarios dependen del calendario de Stripe; no declarar ingresos como pagados sin webhook y transferencia conciliados.

## Seguridad y estado actual
- La aplicación aún utiliza login personalizado y driver_session en localStorage. Este mecanismo NO puede autorizar operaciones de dinero.
- El panel en esta rama es solo de TEST y sus botones quedan deshabilitados si no hay sesión Firebase Authentication verificable.
- El dinero real siempre permanece apagado: la API solo responde en Vercel Preview con secreto sk_test y bandera test.
- No se actualizan las fichas de conductores con IDs Stripe editables; se usa colección privada stripeConnectDrivers.
- El panel no muestra saldos como liquidados. Una pantalla completa de «Mis ganancias» se conectará a un libro contable firmado por webhooks, no al campo pricing local.
- No se han realizado onboarding, depósitos, cobros, reembolsos ni movimientos reales.
- La habilitación de Stripe Connect para México y sus tarifas se verificará con la cuenta empresarial de TRIPLOGIX.
- La rama no modifica funcionalidad operativa de rutas/GPS/WhatsApp.

## Pruebas
- npx eslint src/StripeConnectDriverSandbox.jsx src/firebase.js
- npm run build
- En Preview, comprobar que sin Firebase Auth los controles están bloqueados.
- Vincular un conductor de TEST con identidad verificada y verificar que el onboarding redirija únicamente a connect.stripe.com.
- Confirmar en Stripe test Dashboard charges_enabled / payouts_enabled.
- Probar conductor ajeno o token inválido: API debe responder 401/403.
- Validar el flujo con la nueva versión de Cliente y administración de capturas.
- APK/AAB de Android, pruebas del onboarding en WebView/Chrome y Play Store se prepararán después de la aprobación del piloto.
