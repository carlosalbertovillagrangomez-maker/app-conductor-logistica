# Backend central NEUBOX — preparación de Conductor

La rama `feature/neubox-php-qa-2026-11-29` continúa el piloto Firebase existente. No sustituye el proyecto ni habilita pagos reales.

`VITE_TRIPLOGIX_API_BASE=https://qa-api.triplogix.org` dirige las APIs de migración y Connect al mismo backend. Se conservan los overrides anteriores. Solo se aceptan orígenes HTTPS sin ruta, query, fragmento ni credenciales; las llamadas rechazan redirects y no envían cookies. El backend decide propiedad del expediente, estado del conductor y cuenta Connect. La sesión heredada nunca sustituye un Firebase ID token.

El piloto exige ahora exactamente `triplogix-auth-staging` y correo verificado para solicitar onboarding. Los controles definitivos siguen en el servidor. La plantilla `.env.neubox-qa.example` mantiene banderas apagadas; no contiene claves privadas. No se modificó la configuración de Vercel ni se generó una actualización Android.

Backend y evidencia: repositorio Cliente, `deploy/neubox/README.md`, PR #4. Diagnóstico HTTPS verificado: https://qa-api.triplogix.org/api/diagnostics. Pagos y migración están desactivados; no se ha completado un onboarding real de Stripe TEST.

Antes de probar: definir el origen Preview exacto en CORS privado del backend, mantener las seis variables Firebase staging, configurar temporalmente las credenciales de servidor y crear expedientes ficticios mediante el procedimiento autorizado. Las reglas Firestore deny-all no permiten todavía las lecturas operativas de la aplicación.

Validación local: dos pruebas de rutas HTTPS, lint de los módulos modificados y compilación web. El lint general conserva errores anteriores y debe quedar resuelto antes de producción. Rollback: desactivar las banderas, restaurar el despliegue anterior y conservar identidad e historial financiero. No revertir pagos editando documentos.
