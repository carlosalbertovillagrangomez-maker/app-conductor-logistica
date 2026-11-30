# Backend central NEUBOX — preparación de Conductor

La rama `feature/neubox-php-qa-2026-11-29` continúa el piloto Firebase existente. No sustituye el proyecto ni habilita pagos reales.

`VITE_TRIPLOGIX_API_BASE=https://qa-api.triplogix.org` dirige las APIs de migración y Connect al mismo backend. Se conservan los overrides anteriores. Solo se aceptan orígenes HTTPS sin ruta, query, fragmento ni credenciales; las llamadas rechazan redirects y no envían cookies. El backend decide propiedad del expediente, estado del conductor y cuenta Connect. La sesión heredada nunca sustituye un Firebase ID token.

El piloto exige ahora exactamente `triplogix-auth-staging` y correo verificado para solicitar onboarding. Los controles definitivos siguen en el servidor. La plantilla `.env.neubox-qa.example` mantiene banderas apagadas; no contiene claves privadas. Se configuraron variables y banderas de interfaz exclusivamente para esta rama Preview de Vercel; Production no cambió. No se generó una actualización Android.

Backend y evidencia: repositorio Cliente, `deploy/neubox/README.md`, PR #4. Diagnóstico HTTPS verificado: https://qa-api.triplogix.org/api/diagnostics. Pagos y migración están desactivados; no se ha completado un onboarding real de Stripe TEST.

El origen Preview exacto y su alias de rama están en CORS privado. Las seis variables Firebase staging se copiaron del piloto existente. Redeploy READY y HTTP 200 autenticado verificados: https://app-conductor-logistica-p0g3m2zho-carlos-villagrans-projects.vercel.app/. Antes de probar flujos: configurar temporalmente las credenciales de servidor y crear expedientes ficticios mediante el procedimiento autorizado. Las reglas Firestore deny-all no permiten todavía las lecturas operativas de la aplicación.

Validación actualizada el 30 de noviembre: 13 pruebas Node pasan, lint general sin errores (10 advertencias de hooks), compilación web correcta e instalación limpia reproducible. `npm audit` completo devuelve 0 vulnerabilidades. Se actualizaron Capacitor Android/Core a 8.6.3 y Assets a 4.0.0; gRPC 1.x corregido se fija con `overrides`. El workflow QA exige auditoría y compila Android sin publicar una actualización.

Una solicitud de QA con variables Firebase incompletas o un proyecto/dominio ajeno a Staging bloquea ahora el arranque; nunca vuelve al acceso operativo. El registro push nativo también propaga fallos de listeners, elimina suscripciones temporales y resuelve timeouts; FCM operativo no se registra desde QA. La política limitada de lectura Staging y sus 19 pruebas Emulator están en el repositorio Cliente `security/`, aún sin publicar. Las escrituras operativas del SDK necesitan migración antes del corte comercial.

Rollback: desactivar las banderas, restaurar el despliegue anterior y conservar identidad e historial financiero. No revertir pagos editando documentos.
