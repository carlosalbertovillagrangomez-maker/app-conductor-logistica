# Seguridad crítica — SOLO FIREBASE STAGING (actualización 29/11)

El piloto **NO** debe crear identidades ni escribir vínculos en \`sistema-transporte-dec9d\` (Firebase operativo). El panel de acceso seguro queda BLOQUEADO si la app no tiene las SEIS variables de un proyecto Firebase staging distinto y \`VITE_TRIPLOGIX_AUTH_MIGRATION=true\`. El backend rechaza \`FIREBASE_PROJECT_ID=sistema-transporte-dec9d\`, incluso desde Vercel Preview.

Crear primero un proyecto Firebase separado, por ejemplo \`triplogix-staging-...\`, habilitar Email/Password y Firestore, y crear expedientes ficticios sin datos sensibles para probar la migración. Antes de configurar variables del servidor, auditar sus reglas Firestore y negar todo acceso de SDK cliente a colecciones privadas. No copiar datos personales reales a staging sin autorización y controles adecuados.

**Variables de ambas aplicaciones SOLO Vercel Preview**:
- \`VITE_TRIPLOGIX_AUTH_MIGRATION=true\`
- \`VITE_TRIPLOGIX_FIREBASE_STAGING_API_KEY=...\`
- \`VITE_TRIPLOGIX_FIREBASE_STAGING_AUTH_DOMAIN=...\`
- \`VITE_TRIPLOGIX_FIREBASE_STAGING_PROJECT_ID=...\`
- \`VITE_TRIPLOGIX_FIREBASE_STAGING_STORAGE_BUCKET=...\`
- \`VITE_TRIPLOGIX_FIREBASE_STAGING_MESSAGING_SENDER_ID=...\`
- \`VITE_TRIPLOGIX_FIREBASE_STAGING_APP_ID=...\`

**Backend Cliente Vercel Preview**:
- \`FIREBASE_PROJECT_ID\` debe ser el mismo proyecto STAGING, distinto al operativo.
- \`FIREBASE_SERVICE_ACCOUNT_JSON\` debe pertenecer al proyecto STAGING.
- \`TRIPLOGIX_AUTH_MIGRATION_ENABLED=true\`, \`TRIPLOGIX_MIGRATION_SIGNING_KEY\` y \`TRIPLOGIX_MIGRATION_ALLOWED_ORIGINS\` según el resto de esta guía.

La configuración Firebase histórica se conserva para las aplicaciones actuales y para operar sin activar el piloto. La creación de identidades reales del proyecto operativo y el corte definitivo del login antiguo requerirán una migración posterior, explícitamente autorizada, con reglas auditadas y plan de recuperación.

---

# TRIPLOGIX Conductor — acceso seguro piloto Firebase Auth

**Solo en la rama de prueba, no desplegado a producción.**

Se añadió una pantalla piloto para crear una identidad de Firebase con correo y contraseña nuevos, verificar el correo y vincular el expediente de conductor que ya existe con una invitación temporal que emite un administrador autorizado. No modifica el ID del conductor ni sus rutas existentes. El login anterior permanece por compatibilidad en esta fase; **no sirve para operaciones financieras**.

## Configuración requerida
- La API del piloto reside en el proyecto **Cliente** Vercel Preview, no en Conductor. Consultar el manual del proyecto Cliente `docs/FIREBASE_AUTH_MIGRATION_PILOT_2026-11-29.md`.
- Conductor Preview: configurar `VITE_TRIPLOGIX_AUTH_MIGRATION=true` y `VITE_TRIPLOGIX_AUTH_API_BASE=https://<cliente-preview>`.
- Habilitar Firebase Authentication Email/Password y verificar dominios autorizados, con autorización del propietario.
- Primero asegurar las reglas Firestore: bloquear SDK cliente sobre `stripeIdentityBindings` y `stripeLegacyLinks`, así como las colecciones de pagos. Reglas permisivas superpuestas pueden invalidar denegaciones específicas.
- El operador debe validar la identidad del conductor y el expediente `conductores/{id}` antes de emitir invitación específica para su correo.
- El servidor exige que el expediente de conductor tenga `status: 'Aprobado'`.
- No reutilizar contraseñas antiguas ni subir datos bancarios a Firestore. Los identificadores de Stripe quedan privados.

## Prueba recomendada
1. Abrir preview de Conductor, activar panel de Acceso seguro.
2. Crear correo/contraseña nuevos y confirmar correo.
3. Pegar la invitación enviada por administración, con rol `conductor`.
4. Comprobar que vuelve a mostrarse el mismo expediente, vehículo, historial y rutas.
5. Probar una invitación de Cliente: debe fallar. Probar invitación vencida y correo no confirmado: deben fallar.
6. Cerrar sesión y restaurar el expediente mediante FirebaseAuth, sin usar contraseña antigua.
7. Verificar que el panel de Stripe Connect siga bloqueado hasta configurar su sandbox y autorizar el piloto por separado.

## Pendiente
Corte definitivo a FirebaseAuth, retirada segura de contraseñas históricas, reglas completas y migración real de todos los conductores, incluyendo recuperación y auditoría. No se han ejecutado ni desplegado estos pasos.
