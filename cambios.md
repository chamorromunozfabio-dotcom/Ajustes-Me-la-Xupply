# Cambios realizados

## Credenciales de acceso (BD existente `xupply-db-pruebas`)

Contraseña para **todos** los usuarios: `demo1234` (restablecida el 2026-11-27; se incrementó `token_version` para invalidar sesiones anteriores).

| Usuario | Correo | Documento | Contraseña | Rol | Estado del login |
| --- | --- | --- | --- | --- | --- |
| `admin` | `admin@xupply.com` | `CC 1000000001` | `demo1234` | admin | HTTP 200 |
| `gerente` | `gerente@ranchogrande.com` | `CC 1098654321` | `demo1234` | gerente (rol único restaurante) | HTTP 200 |
| `proveedor` | `pedro@carneelpaisa.com` | `CC 1098765432` | `demo1234` | proveedor_admin | HTTP 200 |
| `domiciliario` | `jhon@carneelpaisa.com` | `CC 1098111222` | `demo1234` | domiciliario (`moto · XUP45G`) | HTTP 200 |
| `verificador` | `verificacion@xupply.com` | `CC 1098333444` | `demo1234` | verificador | HTTP 200 |
| `pendiente` | `pendiente@demo.com` | `CE CE987654` | `demo1234` | gerente (restaurante 6) | HTTP 403 `VERIFICATION_PENDING`: cuenta en revisión, requiere aprobación de un verificador |
| `tecnico` | `tecnico@xupply.com` | `PPT PPT1234567` | `demo1234` | tecnico | HTTP 200 |

> Nota: el usuario demo `empleado` fue eliminado de la BD (`xupply-db-pruebas`) como parte de la simplificación a un único rol restaurante (`gerente`).

> Nota: `pendiente` tiene la contraseña correcta pero el login sigue bloqueado a propósito por su estado de verificación; no es un fallo de credenciales.

---

> Registro acumulado de la sesión. Fecha: 2026-11-27.
> Estado: cambios listos para subir a GitHub. Build del frontend verificado: `✓ built in 11.76s`.
> API funcionando en `http://localhost:4000` (`/api/health` → `HTTP 200`, `db: connected`, `tables_ready: true`).

> Sesión 2026-12-11: limpieza de etiquetas decorativas en encabezados de módulos.
- **Sin etiquetas decorativas redundantes**: eliminado el badge *Supervisión Global* de `AuditoriaAdmin.tsx` y los *eyebrows* repetidos en encabezados de `Catalog.tsx`, `CartPage.tsx`, `PosiblesClientes.tsx`, `Orders.tsx`, `Deliveries.tsx`, `Dashboard.tsx`, `Plans.tsx`, `ContenidoAdmin.tsx`, `ContenidoGuia.tsx` y `ContenidoResumen.tsx`. Se conservan los badges funcionales con datos reales (cola de verificaciones, plan activo).
- **Verificación**: `npm run build --prefix app/frontend` (`✓ built in 17.11s`) sin errores.

> Sesión 2026-12-10: puerto BD Docker (`15432`) y reemplazo de emojis por iconos `lucide-react`.
- **Puerto BD local (`15432`)**: `app/backend/.env` (gitignored) actualizado de `55432` a `15432` para evitar bloqueo de puertos reservados por WinNAT/Hyper-V en Windows; referencia actualizada en este registro.
- **Sin emojis en código y locales**: reemplazados los emojis/símbolos sueltos por iconos de `lucide-react` (`X`, `Check`, `Sparkles`, `Clock`, `Pause`, `Play`) en `AuditoriaAdmin.tsx`, `PermisosAdmin.tsx`, `Register.tsx`, `OrderDetail.tsx`, `MyProfile.tsx`, `SupplierRadarView.tsx`, `LandingHero.tsx` y `AiFloatingWidget.tsx`; limpiados los emojis de `inventory.json`, `radar.json` y `ui.json` (ES/EN).
- **Verificación**: `npm run build --prefix app/frontend` (`✓ built in 17.07s`) sin errores y 0 emojis restantes en `app/frontend/src`.

> Sesi?n 2026-12-09: paleta Teal operativo por rol, landing alineada y rail admin ordenado.
- **Paleta por rol (Teal operativo)**: `shared/lib/shellContent.ts` define defaults de apariencia por rol (gerente teal base `#148F7C`, proveedor_admin esmeralda `#2E9B6F`, domiciliario cian petr?leo `#1F8FA3`, admin steel-teal `#3F7F8C`, verificador salvia `#5B8C72`) aplicados con `getDefaultShellContent(role)`. `shared/context/ShellContext.tsx` expone variables CSS del shell (`--shell-primary*`, header/fondo/texto/canales RGB) para que la configuraci?n CMS/rol impacte el tema. Se alinearon tokens/fallbacks y componentes: `shared/styles/index.css`, `shared/styles/design-system.css`, `tailwind.config.js`, `App.tsx`, `Navbar.tsx`, `RestaurantLayout.tsx`, `SupplierLayout.tsx`, `DriverLayout.tsx`, `AccountMenu.tsx`, `BottomNav.tsx`, `Logo.tsx`.
- **Landing y vistas de usuario con la misma capa (fondo blanco)**: `modules/public/landing/pages/Landing.css` pas? a fondo blanco (`--bg #FFFFFF`, texto oscuro) manteniendo cards/superficies y controles en teal; bloques destacados (mapa de telemetr?a, recibo del simulador, mockup de rol) en teal oscuro para contraste. Defaults alineados en `shared/lib/landingContent.ts` (`DEFAULT_LANDING_APPEARANCE`), `shared/lib/landingAppearance.ts` y fallbacks de `LandingHero.tsx`. La misma l?gica se llev? al shell de la app: `shared/lib/shellContent.ts` (fondo claro por defecto blanco), `shared/context/ShellContext.tsx` (variables de apariencia), `shared/styles/shell.css` / `shared/styles/index.css` / `shared/styles/design-system.css` (fondo de p?gina blanco, superficies claras con borde teal suave, gradiente sutil por rol) para que las vistas autenticadas se vean como la landing (fondo blanco + componentes con color).
- **Contraste de iconos/fuentes en landing**: se reemplazaron acentos `brand-light` poco legibles sobre fondo claro por `brand/brand-dark` (logo, n?mero de paso, iconos de features, m?tricas, marquee, botones ghost/tipo, checks de roles, hover/links del footer, nota comparativa, rol en testimonios) y se ajustaron colores base de recibo/estado. El mapa oscuro scopea variables (`--line/--text-dim/--text-muted/--text/--brand-light`) para que SVG/textos/telemetr?a se lean; icono del hero en `brand`.
- **Correcci?n de overflow en landing**: textos/cards con `overflow-wrap:anywhere`, `min-width:0`/overflow donde aplica (features, roles/mockup, m?tricas, simulador/recibo, stats, CTA, comparativa, noticias/banners); grids responsive `minmax(min(...,100%),1fr)`; tabla comparativa con scroll horizontal; ajustes en `LandingTestimonials.tsx` y `LandingUpdates.tsx`.
- **Rail lateral admin**: se elimin? conflicto de layout base en `shared/styles/index.css` y se defini? layout expl?cito en `shared/styles/shell.css` (desktop en columna/ancho completo; m?vil horizontal con scroll, sin salto hover).
- **Fix men?s estirados**: `shared/styles/shell.css` hac?a que `.x-shell-rail-link` tuviera `width:100%` global, estirando los botones/p?ldoras de los men?s superiores de rol (gerente/proveedor/domiciliario). Se dej? `width:auto; flex:0 0 auto` por defecto y `width:100%` solo dentro de `.x-shell-rail__nav` (rails laterales/verticales), manteniendo el ajuste m?vil. `modules/admin/components/ContentEditor.css`: botones de superficie (`.ce__surface button`) con `flex:0 0 auto`, `white-space:nowrap` y contenedor con `flex-wrap` para evitar estiramiento.
- **Verificaci?n**: `npm run build --prefix app/frontend` OK. Commit `82c965b` pusheado a `main` (`style: paleta teal por rol y ajustes de landing/admin`). Los ajustes posteriores de landing (fondo blanco + contraste) y shell quedan en el ?rbol actual; pendiente verificaci?n visual manual (desktop/390px, ES/EN, dark mode, landing y /admin) y confirmar que no haya apariencia de landing publicada en CMS con colores oscuros previos.
- **Modo oscuro — Opción 1 aplicada (Teal profundo / Bosque operativo)**: se reemplazó la paleta slate azulada (`#0F172A`) en `shared/styles/index.css`, `shared/styles/design-system.css`, `shared/styles/shell.css`, `shared/lib/shellContent.ts` y `modules/admin/components/ContentEditor.css` por tonos alineados al teal de marca: fondo `#0B1413`, superficie `#111E1C`, superficie-2/controles `#172825`, superficie-3 `#1D322E`, borde `#223A36`, texto `#EAF3F1` y texto secundario `#97B1AC`. Build verificado: `npm run build --prefix app/frontend` (`✓ built in 12.58s`).
- **Alternativas de modo oscuro guardadas (referencia para futuras pruebas)**:
  - *Opción 2 — Grafito / Carbón neutro (sin tinte azulado)*: fondo `#111315`, tarjetas `#181B1E`, controles `#202428`, bordes `#2C3137`, texto `#F1F3F5`, muted `#9CA3AF`.
  - *Opción 3 — Obsidiana / Alto contraste (OLED)*: fondo `#090B0C`, tarjetas `#121518`, controles `#1A1E22`, bordes `#262B31`, texto `#F5F7F9`, muted `#9BA3AB`.
  - *Opción 4 — Gris pizarra suave (bajo contraste / descanso visual)*: fondo `#181C1F`, tarjetas `#20262A`, controles `#283035`, bordes `#353F46`, texto `#E8ECEF`, muted `#A3ADB5`.
- **Menú hamburguesa móvil fijo en todas las vistas**: creado `shared/ui/ShellMobileNav.tsx` con drawer lateral superpuesto (avatar/nombre/rol/comercio, **Mi cuenta**, **Cerrar sesión** y navegación contextual). Integrado en la cabecera superior fija (`sticky top-2 z-40` en `< 768px`) de `RestaurantLayout`, `SupplierLayout`, `DriverLayout`, `AdminLayout` y `Navbar.tsx` (cubriendo `/ajustes`, `/admin/ajustes`, `/mi-perfil` y vistas de técnico).
- **Responsive y adaptabilidad (`GUIA_DISENO_UI.md`)**: `shared/styles/design-system.css` unifica `min-height: 40px` en controles, añade `.x-toolbar`, `.x-form-grid-2` (1 columna en `<= 600px`) y botones de `.x-page__actions` a ancho completo en `<= 480px`; tablas de `ComerciosAdmin.tsx` y `DesktopUserTable.tsx` con `overflow-x-auto`; grillas de formularios/detalle en `Invoices.tsx`, `Accounting.tsx`, `Inventory.tsx`, `OfferModal.tsx`, `UserDetailModal.tsx`, `ComerciosAdmin.tsx` y `ComercioProfile.tsx` adaptadas a 1 columna en móvil (`grid-cols-1 sm:grid-cols-2`).
- **Login y Registro con correo/documento + validación en 3 capas**:
  - Backend (`migrations.ts`, `auth.controller.ts`, `auth.repository.ts`, `admin/users.controller.ts`, `identity/users/users.controller.ts`, nuevo `modules/identity/utils/documentValidation.ts`): columnas `document_type` y `document_number` en `users` con índice único; `login` acepta usuario, correo o documento; `register`, `PUT /auth/me`, `/admin/users` y `/users` validan documento por tipo (`CC`, `TI`, `CE`, `PPT`, `PASAPORTE`, `NIT`).
  - Frontend (`shared/utils/documentValidation.ts`, `Login.tsx`, `Register.tsx`, `UserFormModal.tsx`, `MyProfile.tsx`, `TeamUserFormModal.tsx`, `TeamManagement.tsx`, `es/en/identity.json`, `es/en/admin.json`): selector de tipo de documento y validación en 3 capas (bloqueo al teclear, sanitización al pegar/escribir y error inline). Usuarios demo en `xupply-db-pruebas` actualizados con teléfono, correo, documento y vehículo.
- **Eliminación de lógica de `tenant`**: eliminado `app/backend/src/shared/lib/userTenant.ts` y sus imports en controllers de admin; en `UsuariosAdmin.tsx` y `UserFormModal.tsx` se retiraron selectores/catálogos de empresa (Admin solo crea roles de plataforma y edita datos sin reasignar comercio).
- **Tablas y modales de gestión simplificados (`Usuarios`, `Roles`, `Comercios`)**:
  - `UsersTable.tsx`, `UserCards.tsx`, `RolesAdmin.tsx` y `ComerciosAdmin.tsx` dejan solo 2 botones con icono por fila (**Activar/Desactivar** y **Editar**), moviendo acciones secundarias y eliminación dentro de cada modal.
  - `UserFormModal.tsx` integra contraseña opcional al editar y muestra sección de vehículo solo para `domiciliario`.
  - `RolesAdmin.tsx` convertido a tabla con activar/desactivar (`roles.is_active` en BD y `PATCH /admin/roles/:id/activate|deactivate`), sin etiqueta `Base`, e integrando una matriz de permisos por módulo (**Lectura / Escritura** en Operación Restaurante, Operación Proveedor, Finanzas y Plataforma); retirada la pestaña separada de Permisos de `AdminLayout.tsx`, `Navbar.tsx` y `admin/routes.tsx`.
  - `ComerciosAdmin.tsx`: retirado enlace `Perfil` del modal; categorías de restaurantes y proveedores parametrizadas en `shared/lib/businessCategories.ts` y aplicadas en `ComerciosAdmin.tsx`, `MyProfile.tsx` y `Register.tsx`; etiqueta unificada a **Domiciliario** en `common.json`, `identity.json` y `orders.json`.
- **Verificación**: `npm run build --prefix app/backend` y `npm run build --prefix app/frontend` (`✓ built in 10.43s`) sin errores.

> Sesi?n 2026-12-07: contenido por rol con vista previa real y secciones m?s claras.
- **Shell por rol (v2)**: `shared/lib/shellContent.ts` modela estado por rol (`admin/gerente/proveedor_admin/domiciliario/verificador`) con defaults, merge y resolve por rol; `shared/context/ShellContext.tsx` resuelve el contenido publicado seg?n el rol autenticado.
- **Editor de Aplicaci?n por rol** (`ContenidoAdmin.tsx`): selector de vista de negocio, borradores/guardar/publicar/despublicar/restaurar aislados por rol, y etiquetas/visibilidad filtradas a lo que cada vista usa realmente. `ContenidoResumen.tsx` muestra conteo por rol y abre vista previa de app.
- **Vista previa real** (`modules/admin/components/AppLivePreview.tsx`): iframe same-origin (`/__preview...`) con simulaci?n de rol solo para `tecnico/admin` (query `previewRole` + `window.name`), sin impersonaci?n backend. `AuthContext` expone el rol simulado solo en preview; `ShellContext` aplica el borrador vivo por `postMessage` (`xupply:preview-shell` / `xupply:preview-ready`); `App.tsx` soporta `/__preview` y oculta chrome/cookie/feedback en preview.
- **Secciones m?s claras**: el men? lateral de Aplicaci?n qued? en 4 secciones con descripci?n: **Marca y logo**, **Colores de la app**, **Barra superior: textos y botones** (nombres de men?s/frase de cabecera + iconos visibles) y **Banner de aviso**. Los men?s/etiquetas mostrados dependen del rol seleccionado.
- **Etiquetas aplicadas en la UI real**: `RestaurantLayout`, `SupplierLayout`, `DriverLayout`, `AdminLayout`, `Navbar` (carrito) y `AccountMenu` (salir) usan `useShellContent` + `shellLabel`. Se agregaron claves de shell `market/management/sales/assignedOrder/activity` y visibilidad `showCart`/`showLogout`; `showCart` solo aplica a gerente.
- **i18n ES/EN**: claves nuevas de secciones/labels/preview en `admin.json`; textos hardcodeados de `AppLivePreview` movidos a i18n.
- **Verificaci?n**: claves i18n revisadas y `npm run build --prefix app/frontend` OK. Pendiente verificaci?n visual manual (390px/escritorio, ES/EN) y comprobaci?n en navegador del iframe/datos por rol.

- **Modo oscuro Opci?n A (neutro profesional)**: `shared/styles/index.css` define tokens dark con jerarqu?a (fondo `#0f172a`, superficie `#172233`, control `#1d2a3d`, borde `#2b3a52`, texto `#e6edf7`/`#9aaabc`) y reemplaza overrides globales duros por mapeos consistentes; la transici?n de tema se limit? a superficies/controles (sin `*`) y respeta `prefers-reduced-motion`. `shared/styles/design-system.css` unifica `--x-surface/soft/border/fg` en light/dark. `Navbar.tsx` usa superficie s?lida neutra en dark (sin degradado cargado). `App.tsx`, `modules/public/shell/routes.tsx` y `shared/lib/shellContent.ts` alinean el fondo dark por defecto. `shared/context/ShellContext.tsx` aplica variables CSS del shell (`--shell-primary`, fondos/texto/canales) para que los colores del CMS impacten el tema. `ContentEditor.css` alinea sus tokens dark. Build OK (`npm run build --prefix app/frontend`).
---

## Módulo: `modules/public/landing/hooks.ts` (interacciones)

- **Guards de CMS**: `words`, `statuses`, `roles.data`, `simulator.types` y `productsByType` se validan con `Array.isArray` antes de usarse, para que una forma inesperada publicada no rompa un `.map()`.
- **Typewriter**: `words` se añadió a las dependencias del efecto; responde a cambios del CMS sin esperar a terminar la palabra actual. Sin palabras, el texto queda vacío.
- **Barra de progreso**: se mide con `document.documentElement.scrollHeight` dentro de `requestAnimationFrame` y se observa el `body` con `ResizeObserver` (detecta imágenes/contenido async del CMS). Se limpian listener y observer al desmontar.
- **Partículas**: el bucle `requestAnimationFrame` se marca como pendiente al inicio de cada frame para no duplicarse al volver de una pestaña oculta; se cancela al ocultar y al desmontar. Cantidad limitada a 120 y `prefers-reduced-motion` desactiva el efecto.
- **Autoplay / stepper**: reemplazado el temporizador de reactivación automática (9 s) por el toggle `handleToggleAuto` (Pausar/Reanudar). Manual step y "Simular entrega" dejan el autoplay pausado hasta que el usuario lo reanude.
- **Timers**: `successTimerRef` y `orderTimerRef` centralizados con `clearTimer()` y limpieza al desmontar.
- **Simulador**: cantidades iniciales desde `defaultQty`; `selectedType` y `activeRole` se corrigen automáticamente si el CMS cambia las claves; `availableTypeKeysKey` evita efectos por referencias nuevas.

## Módulo: `modules/public/landing/components/`

- **`LandingHero.tsx`**
  - Camión/marcador: se detiene en el destino al llegar a "Entregado" (`translate(370 50)`) y no activa `animateMotion`/SMIL con `prefers-reduced-motion`.
  - Telemetría: muestra el campo `time` del estado cuando existe.
  - Mapa: colores fijos sustituidos por `var(--line)`, `var(--text-dim)`, `var(--on-brand)`.
  - Control permanente `⏸ Pausar` / `▶ Reanudar` con `aria-pressed`, junto al botón de simular entrega.
- **`LandingNav.tsx`**
  - Menú móvil hamburguesa: botón `.nav-toggle` con `aria-expanded`/`aria-controls`, icono que se transforma en X, panel desplegable vertical y cierre al pulsar cualquier enlace.
  - Enlace `#comparativa` con `aria-label`/`title` que aclara su destino (usa `content.comparison.title`).
- **`LandingSimulator.tsx`**
  - Muestra el `supplier` de cada producto.
  - Botones `+/-` con `aria-label` por producto; cantidad con `aria-live="polite"`.
  - `aria-pressed` en los botones de tipo; guard de `Array.isArray` en `simulator.types`.
  - Confirmación de pedido usa `var(--emerald)` / `var(--on-accent)` en vez de hex fijo.
- **`LandingRoles.tsx`**
  - Semántica `role="tablist"`, `role="tab"`/`role="tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby` y `hidden`.
  - Navegación por teclado: flechas izquierda/derecha, Home y End, con movimiento de foco.
  - Mockup de "acción" convertido en `<span>` no accionable (`.mockup-action`).
- **`LandingUpdates.tsx`**
  - Enlaces saneados con `safeLinkValue`: se descartan `javascript:`, `data:`, `//host`, etc.; `rel="noopener noreferrer"`.
  - Imágenes validadas con `isExternalHttpUrl` y ocultadas si fallan (sin icono roto).
  - Guard de arrays en `banners.items`/`news.items`.
  - Encabezado de noticias propio cuando no hay banners; `aria-label` en `#noticias`.
- **`LandingFooter.tsx`**
  - Reordenado: menú primero, luego copyright, créditos y contacto.
  - `<nav aria-label="Enlaces del pie de página">` con anclas `#features`, `#simulador`, `#roles`, `#como`, `#comparativa`.
  - **Eliminados** los enlaces redundantes de login/registro (ya están en la barra superior).
  - Copyright corto: solo la parte antes del `•`.
  - Créditos "Creado por ..." como insignia con icono de personas (nombres desde el CMS).
  - Tres iconos circulares con `aria-label`/`title`: GitHub Juan (`https://github.com/JuanBerro-back`), GitHub Fabio (`https://github.com/chamorromunozfabio-dotcom`) y correo del CMS (`mailto:`).
  - Quitados texto corrido de contacto, dirección e información ADSO/SENA.
- **`LandingCta.tsx`**: descarga del APK usa `getApkDownloadUrl()` (cache-buster) en lugar de `/Xupply.apk`.

## Módulo: `modules/public/landing/pages/`

- **`Landing.tsx`**
  - Barra de progreso montada con `createPortal` en `document.body` (fuera de `.landing-page`) y `ref` en el relleno `<i>`, con variables de color del CMS.
  - `<main className="wrap">` → `<div className="wrap">` para evitar `<main>` anidado dentro del `<main>` del shell.
  - Estructura general envuelta en fragment para el portal.
- **`Landing.css`**
  - `overflow-x: hidden` → `overflow-x: clip` para no romper el `position: sticky` del nav.
  - Barra `#pg`: pista visible de 4px, z-index 1000, relleno con gradiente del tema.
  - Variables nuevas: `--on-brand`, `--on-accent`, `--panel`, `--panel-soft`, `--panel-solid`, `--bg-card`, `--bg-card-hover`; `--text-dim` subido a `#94a3b8` (WCAG AA).
  - Botones/pastillas usan `--on-brand`/`--on-accent` para contraste automático; fondos fijos sustituidos por variables de panel.
  - `scroll-margin-top: 84px` en `section[id]` para que los anchors no queden tapados por el nav.
  - Marquee: `translateX(calc(-50% - 9px))` para eliminar el salto por ciclo.
  - Novedades/noticias: espaciado reducido a 48px/20px/0.
  - `.role-panel[hidden] { display: none !important; }` y estilos de `.mockup-action-box` / `.mockup-action`.
  - Footer: layout vertical centrado, menú en chips redondeados, copyright/cred/iconos con hover y `:focus-visible`.
  - ≤960px: menú hamburguesa desplegable (en vez de fila scrolleable); ≤640px botones de acceso más compactos.
  - `@media (prefers-reduced-motion: reduce)` global de la landing (aurora, marquee, transiciones).

## Módulo: `shared/lib/`

- **`landingAppearance.ts`**
  - `safeHexColor()` aplicado a todos los colores publicados antes de inyectarlos en CSS.
  - Helpers nuevos: `shiftHexColor()` (`--emerald-light`/`--emerald-dark`, `--bg-card*`) y `contrastText()` (`--on-brand`/`--on-accent` con luminancia).
  - `auroraColors` validado como array; overlay de fondo saneado; gradientes construidos con colores normalizados.
- **`landingContent.ts`**: `deepMerge` ignora valores publicados con forma distinta al default (array vs objeto, cambio de tipo primitivo) para evitar pantallas rotas.
- **`safeValues.ts`**: `isSafeLink` rechaza caracteres de control, `//host`, `\` y `/\`, además de `javascript:`/`data:`.

## Módulo: `modules/admin/components/`

- **`ContentField.tsx`**: el campo `link_url` descarta al salir (`onBlur`) el valor si no pasa `isSafeLink`, evitando publicar enlaces inseguros.

## Entorno / backend (no versionado)

- `app/backend/.env` configurado para usar la BD existente `xupply-db-pruebas` en `127.0.0.1:15432` (usuario/contraseña y `JWT_SECRET` solo en el archivo gitignored).
- Servidor de API lanzado como proceso independiente en `http://localhost:4000`; seed de usuarios demo ya aplicado y contraseñas restablecidas a `demo1234` (ver tabla al inicio).
- Aviso no bloqueante al arrancar: no se pudo crear `uq_review_supplier_user` por reseñas duplicadas existentes.

---

## Módulo: Shell / Ajustes / Admin (2026-11-27)

- **`shared/ui/Navbar.tsx`**: se eliminó el botón hamburguesa, el estado `drawerOpen`, el listener `xupply_open_drawer` y el render de `HamburgerDrawer`. Se quitaron del header los controles de idioma y modo claro/oscuro; ahora viven en Ajustes. Para roles no-backoffice se agregó un botón/enlace **Ajustes** hacia `/ajustes`; el backoffice usa el rail lateral. El botón de cierre de sesión rápido del header se conserva (controlado por `shell.visibility.showLogout`).
- **`shared/ui/AjustesPage.tsx`** *(nuevo)*: página de Ajustes que concentra el contenido del antiguo drawer: perfil, preferencias de alertas (sonido/stock bajo con `localStorage`), términos y condiciones, y controles de tema/idioma respetando `shell.visibility.showTheme/showLanguage`. Para roles no-backoffice muestra accesos a módulos (catálogo, pedidos, inventario, logística, radar, equipo, proveedores, facturación, contabilidad, planes, IA) según permisos/rol.
- **`shared/ui/BottomNav.tsx`**: el botón “Menú” que disparaba el drawer fue reemplazado por un enlace a `/ajustes`.
- **`modules/operations/dashboard/pages/Dashboard.tsx`**: el CTA “Menú lateral / full drawer” ahora enlaza a `/ajustes`; se removió el disparo de `xupply_open_drawer` y la importación/uso innecesario de `useNavigate`.
- **`modules/identity/profile/routes.tsx`**: se registró la ruta protegida `/ajustes` (`RequireAuth`) con carga lazy de `AjustesPage`.
- **`modules/admin/routes.tsx`**: se agregó la ruta `/admin/ajustes` dentro del layout admin, accesible para usuarios con acceso al backoffice.
- **`modules/admin/components/AdminLayout.tsx`**: se añadió el ítem **Ajustes** al rail lateral (`/admin/ajustes`, icono `IconSettings`) para todos los roles con acceso al backoffice.
- **`shared/ui/HamburgerDrawer.tsx`**: quedó sin referencias de uso; se conserva el archivo (no eliminado) por no ser una eliminación solicitada explícitamente.

---

## Módulo: Identidad / Roles (limpieza rol restaurante, 2026-11-27)

- **Decisión**: se elimina el rol operativo `empleado` como rol de uso en restaurante; queda `gerente` como **único rol restaurante**. El sistema no gestiona empleados internos de restaurante en esta versión.
- **BD (`xupply-db-pruebas`)**: eliminado el usuario demo `empleado` (`DELETE FROM users WHERE username='empleado'`). La tabla de credenciales del inicio se actualizó para reflejarlo.
- **Backend**:
  - `shared/lib/userTenant.ts`: el scope `restaurant` ahora aplica solo a `gerente`.
  - `modules/identity/users/users.service.ts`: `gerente` ya no gestiona empleados; devuelve 403 con mensaje de funcionalidad no habilitada.
  - `modules/identity/users/users.controller.ts`: `gerente` no lista ni crea usuarios de equipo; se removió `empleado` de roles permitidos en alta/cambio de rol; comentario de invariante actualizado.
  - Guards/rutas: se quitó `empleado` de `roleRequired` en pedidos, inventario, radar, deliveries/confirm, reviews, payments checkout de pedido.
  - `modules/orders/orders/orders.controller.ts`: se removió la regla especial “empleado solo cancela pedidos nuevos” y la condición de rol empleado en visibilidad de confirmación.
  - `modules/deliveries/deliveries.mutations.controller.ts`: solo `gerente` (restaurante) queda restringido a marcar `fallido` cuando aplica.
  - `modules/admin/rolesPermissions.controller.ts`: `empleado` retirado de `SYSTEM_ROLE_NAMES`.
  - Ajustes de texto/comentarios en AI, products y términos relacionados a empleados de restaurante.
- **Frontend**:
  - Rutas protegidas: `catalogo` y `radar` ya no incluyen `empleado`; `carrito` e `inventario` quedan solo para `gerente`.
  - `Dashboard`, `AjustesPage`, `HamburgerDrawer`: `isRestaurant` ya no considera `empleado`.
  - `LanguageContext`: eliminadas claves `role.empleado`.
  - `UsuariosAdmin`: scope y rol por defecto actualizados a `gerente`; ya no propone `empleado`.
  - `TeamManagement`: restaurante sin roles de equipo internos; proveedor conserva domiciliario.
  - `TermsModal`/`AiFloatingWidget`: textos actualizados para no hablar de empleados de restaurante.

---

## Verificación

- `npm run build --prefix app/frontend` → compilación correcta (`✓ built in 11.73s`).
- Health check de la API → `HTTP 200 {"status":"ok","service":"xupply-api","db":"connected","tables_ready":true}`.
- `HamburgerDrawer.tsx` sin imports/usos externos; referencias solo internas al componente.

---

## Módulo: Shell restaurante / Mercado / Gestión / i18n (2026-11-27)

### Shell y navegación (rol `gerente`)
- **`shared/ui/RestaurantLayout.tsx`** *(nuevo)*: shell dedicado a restaurante con tabs principales `Inicio / Mercado / Gestión / Ajustes`, centradas en desktop. Subnav contextual: Mercado (`Catálogo`, `Pedidos`, `Proveedores`) y Gestión (`Inventario`, `Radar de stock`, `Facturación`, `Contabilidad`, `Planes Xupply`).
- **`App.tsx` / rutas restaurante**: se agregó `modules/operations/restaurant/routes.tsx` con rutas `/gestion/*` y `/mercado/proveedores`; se mantienen compatibilidades/redirecciones de rutas legacy del shell restaurante (`/comercio/facturacion|contabilidad|planes`, `/administracion/*`, `/mercado/carrito` accesible por compat/header) sin tocar `/comercio/:type/:id` (perfil público/directorio).
- **Carrito**: eliminado del submenú Mercado; acceso por icono de carrito en header (`Navbar`) junto a notificaciones. `SideCart` retirado del flujo del nuevo shell.
- **Ajustes/UI**: Ajustes queda como página de configuración; logout más accesible en esquina/banner de usuario/cargo acomodado según ajustes de shell; se quitó `Administración` del shell restaurante y el acceso viejo por menú superior.

### Mercado abierto
- Eliminado el gate de vinculación proveedor basado en `localStorage` (`xupply_linked_suppliers`) para ver productos/comprar/dejar reseña. Reseñas en `ComercioProfile` ya no exigen vinculación previa; backend/rutas de reviews ajustadas para el flujo abierto según cambios ya aplicados.

### i18n (migración escalable ES/EN)
- **Dependencias**: instaladas `i18next` y `react-i18next` (cambio confirmado por el usuario en `package.json`/lockfile).
- **Infra**: `shared/i18n/index.ts` con `supportedLngs=['es','en']`, `fallbackLng='es'`, namespaces registrados (`common`, `catalog`, `orders`, `cart`, `directory`), persistencia en `xupply_lang` y sincronización de `document.documentElement.lang`. `main.tsx` importa i18n.
- **Compatibilidad**: `shared/context/LanguageContext.tsx` convertido a adaptador sobre i18next (`lang/setLanguage/toggleLanguage/t(key,fallback)`), manteniendo compatibilidad con componentes existentes.
- **Locales agregados**: `shared/i18n/locales/es|en/common.json`, `catalog.json`, `orders.json`, `cart.json`, `directory.json`.
- **Componentes migrados**:
  - Shell/nav/settings: `RestaurantLayout`, `AdminLayout`, `BottomNav`, `AjustesPage`, `Navbar`, `NotificationBell`.
  - Inicio: `Dashboard` textos visibles principales con `dashboard.*`.
  - Mercado (parcial, en curso): `Catalog.tsx` migrado a `useTranslation(['catalog','common'])` (header, búsqueda/filtros/orden, contadores, tarjetas, acciones, modal personalización, modal crear/editar, toasts/aria, formato de precio por locale); `CartPage.tsx`, `Orders.tsx`, `OrderDetail.tsx`, `OrderCard.tsx`, `Suppliers.tsx`.
  - Presentación pedidos: `orders/presentation.ts` `orderStatusLabel(status,t?)` permite traducir estados.
- **ComercioProfile / recomendador (cierre de sesión)**:
  - `catalog/directory/pages/ComercioProfile.tsx`: migrado a `useTranslation('directory')` + claves `common`; cubre carga/error, volver, tipo/ubicación, estado activo/inactivo, info negocio, reseñas/formulario/publicación, catálogo vacío, categoría, precio por unidad y mínimo; formato de precio por locale `es-CO/en-US`.
  - `shared/ui/RecommendedSuppliersGallery.tsx`: migrado a namespace `directory` (eyebrow/título, anterior/siguiente con `aria-label`, CTAs, footer recomendación/despachos).
  - Locales actualizados: `es/en/directory.json` y `es/en/common.json` con claves de perfil/reseñas/recomendador/negocio.
- **Pendiente i18n**: completar cobertura ES/EN en componentes compartidos restantes de catálogo (revisar `SideCart` si se reutiliza), módulos Gestión (`Inventory`, `Radar`, `Facturación`, `Contabilidad`, `Planes`), Auth/Admin/compartidos restantes y textos de feedback/validación.

### Verificación
- `npm run build --prefix app/frontend` → OK tras migraciones parciales de Mercado y cierre con ComercioProfile/RecommendedSuppliersGallery (`✓ built in 10.62s` en la última corrida).
- Cambios subidos a GitHub en `main` cuando el usuario lo solicitó.

---

## Módulo: i18n — cierre de cobertura ES/EN y etiquetas de sistema (2026-11-30)

### Cierre de cobertura de textos visibles
- Los 13 namespaces (`common`, `catalog`, `orders`, `cart`, `directory`, `inventory`, `radar`, `finance`, `dashboard`, `admin`, `identity`, `deliveries`, `ui`) quedaron **pareados ES/EN de forma exacta** (verificación automatizada, 0 diferencias de claves).
- Migrados a claves i18n los textos visibles restantes: `PosiblesClientes` (título, subtítulo, cargando, fallbacks categoría/ciudad, ver perfil, vacío), `aria-label` de contacto/GitHub en `LandingFooter`, fallback “Insumos Clave” en `RecommendedSuppliersGallery`, fallback “Usuario” en el selector de conductor de `OrderDetail`.
- Novedades del `Dashboard`: los textos por defecto en español dejaron de sobrescribir los localizados (el estado arranca sin novedades y se usan las claves `announcements.*`).
- Formatos de fecha/monto alineados a `i18n.language` en admin, Verificación, Comercios, Auditoría, OrderDetail/OrderCard, Dashboard, LandingSimulator y DeliveryMap.
- Bugs de prefijos de clave corregidos: landing (`ui:landing.*` → `ui:*`, 263 claves resueltas) y `Dashboard` (`dashboard.*` → claves directas).

### Etiquetas de sistema que llegan desde la BD (nombres/descripciones de roles y permisos)
- **Nuevo** `shared/lib/dbLabels.ts`: traduce para mostrar los valores de sistema que vienen de la BD (roles base, sus descripciones, permisos y módulos agrupadores) según el idioma activo; los valores personalizados creados por el usuario se muestran tal cual. **No modifica la BD ni lo que se envía al backend.**
- `RolesAdmin`: `display_name`, descripción y títulos de modales ahora traducidos; el identificador interno (`gerente`, `pedidos:write`) se conserva donde es técnico.
- `PermisosAdmin`: nombres/descripciones de permisos, módulos y rol seleccionado traducidos (también en búsqueda y mensajes).
- Rol de usuario traducido en `UserCards`, `UsersTable`, `UserDetailModal`, `UserFilters`, `UserFormModal`, `ComerciosAdmin`, selector de conductor (`OrderDetail`, `AssignVehicleModal`, `NewVehicleModal`).
- `Navbar`, `HamburgerDrawer`, `AjustesPage`, `AccessDenied`, `Dashboard`: `user.role` mostrado con nombre traducido (p. ej. `gerente` → “Restaurant Manager” en EN).
- `TeamManagement`: la búsqueda ahora matchea el nombre de rol traducido.
- Locales: claves nuevas `common.role_description.*`, `admin.permission_labels.*` (nombres y descripciones) y `admin.permission_modules.*` en ES/EN.

### Reactividad del idioma en landing y shell
- `landingContent.ts`: los defaults se construyen con `buildDefaultLandingContent()` por idioma y `getDefaultLandingContent()` los cachea por idioma; `mergeLandingContent` usa el idioma activo.
- `useLandingContent`: recalcula los defaults al cambiar de idioma sin recargar; el contenido publicado del CMS se conserva tal cual.
- `ContenidoAdmin`: reconstruye los drafts de landing/shell al cambiar idioma sin sobrescribir ediciones sin guardar (`dirty`).
- `shellContent.ts` + `ShellContext`: `notice.linkLabel` por defecto se recalcula por idioma (antes quedaba fijo al idioma del primer render).

### Verificación
- `npm run build --prefix app/frontend` → `✓ built in 14.49s`.
- Paridad ES/EN exacta en los 13 namespaces.
- Sin referencias residuales a `DEFAULT_LANDING_CONTENT` ni renders crudos de `role_label`/`display_name`/`p.name`/`p.description` en pantalla.
- Revisado y descartado (no es error): nombres/precios/descripciones de planes (`Plans.tsx` ya usa `plans.*`), estados de pedido/factura/entrega (getters i18n en `constants.ts`), acciones/entidades del log de auditoría (identificadores técnicos en inglés), valores de selects y datos de negocio (productos, proveedores, categorías, ciudades, NIT, RUT, DIAN).
- Pendiente solo validación visual en navegador por rol y toggle ES/EN (no se ejecutaron pruebas E2E/manuales).



---

## Módulo: Proveedor + Domiciliario / Ajustes UX (2026-12-01)

### Shell proveedor (mismos patrones que gerente, menús propios)
- **shared/ui/SupplierLayout.tsx** *(nuevo)*: shell proveedor con tabs Inicio / Ventas / Gestión / Ajustes, estilo tipo gerente. **Ventas**: Mi Catálogo, Pedidos, Clientes (se quitó “Proveedores/Directorio de Proveedores” del menú proveedor). **Gestión**: Radar de stock, Logística, Flota y domiciliarios, Facturación, Contabilidad (se quitó “Asistente IA” del menú Gestión; el widget flotante sigue disponible). Header móvil esmeralda con notificaciones, sin carrito.
- **Rutas**: operations/restaurant/routes.tsx (Legacy/SupplierAjustesRoute), public/shell/routes.tsx, identity/profile/routes.tsx, catalog/directory/routes.tsx, identity/team/routes.tsx, deliveries/routes.tsx envuelven vistas proveedor con SupplierLayout. Ajustes proveedor muestra solo “Configuración y sistema” y “Accesibilidad y visualización” (AjustesPage, showModules excluye proveedor/gerente).
- **Nav global**: Navbar oculta top nav para proveedor/gerente (usan su shell); BottomNav oculto para proveedor/gerente. 
av.sales agregado en common.json ES/EN.

### Mejoras proveedor (catálogo, pedidos, clientes, logística)
- **Mi Catálogo** (catalog/catalog/pages/Catalog.tsx, Catalog.css, catalog.json ES/EN): hero propio para proveedor, KPIs (total/con stock/stock bajo/agotados), badges de stock (agotado/bajo/disponible), filtro proveedor oculto para isSupplier. Sin cambiar lógica CRUD/carrito.
- **Pedidos** (orders/pages/Orders.tsx, OrderCard.tsx, Orders.css, orders.json ES/EN): barra de búsqueda por código/cliente/producto; textos de tarjeta pasados a i18n (“producto(s)”, “En ruta GPS”).
- **Gestión de pedido proveedor** (orders/pages/OrderDetail.tsx, Orders.css): flujo paso a paso con stepper visual y **un solo botón** “Marcar como {siguiente estado}” (SUPPLIER_FLOW), en lugar de mostrar todos los botones de estado a la vez. La asignación/cambio de domiciliario se mantiene como acción separada.
- **Clientes** (catalog/directory/pages/PosiblesClientes.tsx, directory.json ES/EN): hero con contadores, búsqueda, filtro por ciudad, tarjetas mejoradas, skeletons y estado vacío con filtro; misma fuente de datos.
- **Mapas GPS y rutas** (deliveries/pages/Deliveries.tsx, DeliverySidePanel.tsx, Logistics.css, deliveries.json ES/EN): KPIs (activas/en ruta/asignadas/entregadas), layout mapa+panel más balanceado, subtítulo en panel; sin cambiar lógica de mapa/GPS/sockets/polling.

### Modales / UI compartida
- **shared/ui/Modal.tsx**: portal a document.body (overlay cubre toda la pantalla), cierre por backdrop solo en mousedown sobre overlay, Escape con ref estable para el modal top, ria-labelledby, scroll lock con compensación de scrollbar, 100dvh + overscroll-contain, botón cerrar 	ype="button". ConfirmDialog hereda el arreglo.
- **dmin/pages/ComerciosAdmin.tsx**: modales manuales migrados a Modal compartido; inputs a x-input, grid responsive.
- **Dark mode selects/inputs** (shared/styles/design-system.css): x-input/x-select/x-textarea con color explícito, option claro/oscuro, .dark con color-scheme: dark; corrige campos negros/fondo oscuro en modales (ej. cambiar domiciliario/vehículo).
- **Radar/Equipo**: OfferModal, ShareModal, TeamUserFormModal normalizados a x-input/x-select/x-label/x-btn y variantes dark.

### Domiciliario (flujo y shell tipo gerente)
- **shared/ui/DriverLayout.tsx** *(nuevo)*: shell domiciliario con tabs Mi ruta y Ajustes (sin Inicio). Subnav en Mi ruta: Pedido asignado (/repartidor) y Mi ruta (/repartidor/ruta) como submenú.
- **deliveries/pages/DriverAssignedOrder.tsx** *(nuevo)*: tarjeta de pedido asignado con info de productos, dirección, notas, estado, llave de seguridad y acciones por pasos **Marcar recibido / Iniciar viaje**. *(La confirmación con código/QR desde la vista del domiciliario se retiró el 2026-12-02; ahora la completa el restaurante — ver “Entregas con doble control”.)*
- **Rutas**: /repartidor = pedido asignado; /repartidor/ruta = mapa/ruta en Deliveries focusMode; /pedidos y /pedidos/:id del domiciliario redirigen a /repartidor; /logistica no permite domiciliario. /ajustes envuelto con DriverLayout para domiciliario. BottomNav oculto para domiciliario; Navbar top nav oculto para domiciliario.
- **Backend/datos**: agregado `recibido` al enum delivery_status en BD local (ALTER TYPE ... ADD VALUE IF NOT EXISTS 'recibido' AFTER 'asignado'). Backend deliveries acepta `recibido`; domiciliario solo puede `recibido`/`en_camino`/`llegando` (sin `entregado`, corregido el 2026-12-02). deliveries.read incluye `recibido` en entregas activas. Frontend types/constants/i18n incluyen `recibido`.

### Verificación
- 
- `npm run build --prefix app/frontend` ✅.
- Paridad de locales ES/EN revisada en los namespaces tocados.
- Cambios locales registrados; pendiente commit/push si se solicita.

---

## Módulo: Navegación (regresar) + Mi ruta centrada (2026-12-01)

### Botones de Regresar (no depender de Inicio)
- **Shells** (RestaurantLayout, SupplierLayout, DriverLayout): botón **Regresar** visible en escritorio en las vistas internas/subpáginas (en móvil se mantiene el del encabezado). handleBack usa historial y fallback al inicio del rol.
- **Admin** (AdminLayout.tsx): botón **Regresar** también en escritorio dentro del contenido (antes solo móvil).
- **Ajustes** (AjustesPage.tsx): botón **Regresar** fijo arriba (móvil y escritorio) con fallback según rol (/admin, /repartidor, /). Para domiciliario solo quedan “Configuración & Sistema” y “Accesibilidad & Visualización” (showModules excluye domiciliario).
- **Mi perfil** (MyProfile.tsx): botón **Regresar** con fallback a /ajustes; useTranslation(['identity','common']) para la clave ack.

### Mi ruta del domiciliario (mapa centrado, marco e info tipo Waze)
- **Deliveries.tsx**: en ocusMode ya no arranca a pantalla completa (initialFullscreen ya no se pasa); nuevo encabezado de ruta .dlv-route con botón **Regresar** (/repartidor), estado GPS, destino/estado del pedido, métricas (llegada estimada, distancia, código) y acciones **Ir ahora** / **Abrir Waze** (
avigationUrl/wazeUrl). El hero genérico se conserva solo para el modo gerente/proveedor; el historial se oculta en modo ruta.
- **DeliveryMap.tsx**: prop compactHud — en modo ruta la tarjeta de destino del HUD se oculta (solo se muestra al abrir pantalla completa) y el encuadre reduce el padding para centrar mejor el trayecto.
- **Logistics.css**: .dlv--focus centra la página (max-width 1120, margin auto); .dlv__layout--focus da marco al mapa (padding, borde, radio, sombra) con altura clamp(460px, 66vh, 700px); estilos del encabezado .dlv-route (tipo Waze) con responsive móvil.
- **i18n** (deliveries.json ES/EN): nuevas claves list.route_active, list.route_empty, map.eta_label, map.distance_label, map.order_label, map.waze.

### Verificación
- 
pm run build --prefix app/frontend ✅.
- Paridad de claves ES/EN en los 13 namespaces verificada por script ✅.
- JSON de deliveries.json ES/EN válido ✅.

## Módulo: Verificador + Mi perfil + entregas con doble control (2026-12-02)

### Verificador (mesa de trabajo)
- **admin/pages/VerificacionesAdmin.tsx**: bandeja en cards y mesa de trabajo en dos columnas desde `xl` (1280px); por debajo se conserva el modal. Orden por defecto del más antiguo al más reciente, con selector para invertir. SLA visual: normal, ámbar desde 24 h y rojo desde 48 h; badge de pendientes; skeletons y estados vacíos.
- Al decidir, avance automático al siguiente expediente del filtro actual, toast de confirmación y aviso en el panel; el scroll vuelve al inicio al cambiar de caso.
- Motivos rápidos de rechazo/subsanación que rellenan el campo de motivo.
- **i18n** (admin.json ES/EN): claves de cola, orden, SLA, documentos, mesa vacía, motivos y aviso de siguiente expediente.

### Mi perfil por rol
- **Backend** (identity/auth/auth.controller.ts, auth.routes.ts): `GET /auth/me` devuelve `name`, `email`, `phone`, `vehicle_type`, `vehicle_plate` y permisos; nuevo `PUT /auth/me` con validación y auditoría. El login incluye los datos de perfil en `user`. Solo `domiciliario` puede editar su vehículo; el resto de roles lo gestiona admin/proveedor.
- **Datos** (shared/lib/migrations.ts, DB/xupply_schema_postgresql.sql): columnas `vehicle_type` y `vehicle_plate` en `users`, con migración idempotente.
- **Frontend** (identity/profile/pages/MyProfile.tsx, shared/context/AuthContext.tsx): `refreshUser()` para actualizar la sesión tras guardar. Variantes:
  - gerente/proveedor: pestañas **Negocio** + **Mi cuenta** (datos de cuenta y contraseña).
  - domiciliario: **Datos personales** + **Vehículo** + **Seguridad**.
  - admin/verificador/técnico: **Cuenta** + **Rol/permisos** de solo lectura + **Seguridad**.
- **Shell y navegación** (identity/profile/routes.tsx, AdminLayout, RestaurantLayout, SupplierLayout, DriverLayout, AjustesPage, HamburgerDrawer): `/mi-perfil` se renderiza dentro del shell del rol; se eliminó el botón Regresar duplicado y se conserva el del encabezado/shell. Etiquetas adaptadas: “Perfil del negocio”, “Mi perfil” y “Mi cuenta”.
- **Perfil de negocio** (restaurants.controller.ts, suppliers.controller.ts): `updateMine` persiste `description`/`cover_url`; restaurantes también `category`.
- **Nuevo usuario**: al guardar el negocio, gerente continúa a `/gestion/inventario` y proveedor a `/catalogo`.
- **Contraseña**: reutiliza `/auth/change-password`; al cambiarla se cierra sesión y se muestra el aviso en `/login`.
- **i18n** (identity.json y common.json ES/EN): títulos, pestañas, cuenta, vehículo, rol/permisos y seguridad.

### Entregas con doble control (código)
- **Backend** (deliveries.mutations.controller.ts): el domiciliario puede marcar `recibido`, `en_camino` y `llegando`; `entregado` sigue reservado a la confirmación con código (`POST /deliveries/:id/confirm`, gerente/admin). Se mantiene el bloqueo de `entregado` por `PATCH /status`.
- **UI domiciliario** (DriverAssignedOrder.tsx, DeliveryActions.tsx): se retiró el formulario/escáner de confirmación propio; ahora muestra la llave de seguridad y el aviso de que el restaurante confirma. El admin puede abrir la confirmación desde Logística; el gerente la completa desde el detalle del pedido.
- **Acción de llegada** (DriverAssignedOrder.tsx, DeliveryActions.tsx): se agregó el botón “Estoy llegando al destino” para pasar de `en_camino` a `llegando`; el backend ya aceptaba el estado, pero la UI no ofrecía la acción.
- **UI restaurante** (OrderDetail.tsx, ConfirmDeliveryModal.tsx): entrada de código numérico de 4 dígitos; textos del modal orientados a “pide el código al domiciliario”. Se corrigieron acentos y claves faltantes en orders.json/deliveries.json ES/EN.
- **Datos** (DB/xupply_schema_postgresql.sql, migrations.ts): `recibido` agregado al enum `delivery_status` y migración `ALTER TYPE ... ADD VALUE IF NOT EXISTS`.
- Reemplaza el flujo anterior en el que el domiciliario confirmaba desde su vista (registro del 2026-12-01).

### Verificación
- `npm run build --prefix app/frontend` ✅ (`✓ built in 14.14s`).
- `npm run build --prefix app/backend` ✅ (`tsc` sin errores).
- Endpoints de perfil probados contra la BD local (`gerente`, `proveedor`, `domiciliario`) ✅.
- Enum `delivery_status` probado en PostgreSQL 16.16 ✅.
- Paridad de claves ES/EN: identity 284/284, common 208/208, orders 98/98, deliveries 175/175, admin 657/657 ✅.
- Flujo de entrega probado por API (pedido #1 / entrega #3): domiciliario `recibido` → `en_camino` → `llegando`; intento de confirmación del domiciliario 403; confirmación del gerente con código 200 y entrega/pedido en `entregado` ✅.
- `npm run build --prefix app/frontend` ✅ tras agregar la acción de llegada.
- Pendiente: validación visual en navegador por rol y hard refresh; QR del lado del restaurante queda como mejora futura (el flujo actual usa código de 4 dígitos).

---

## Módulo: Botones de acción fijos al hacer scroll + verificaciones (2026-12-02)

### Barra de acciones fija en formularios (`.x-form-actions`)
- **shared/styles/design-system.css**: nueva clase `.x-form-actions` (`position: sticky; bottom: 0`, fondo translúcido con blur, borde, radio, `z-index: 20`), variante `.x-form-actions--split` (`justify-content: space-between`) y ajustes móviles: botones repartidos (`flex: 1 1 auto`), `padding-bottom` con `env(safe-area-inset-bottom)` y elevación sobre `.x-shell-bottomnav` (`bottom: 5.5rem`). Variante oscura con fondo `rgba(15,23,42,0.94)`.
- Pies de formulario reemplazados por `.x-form-actions` en: `MyProfile` (4 formularios), `Register`, `Catalog` (modal producto y modal de personalización), `Inventory`, `ComerciosAdmin` (2), `RolesAdmin` (form de rol y modal de permisos, este último con `--split`), `UserFormModal`, `TeamUserFormModal`, `OrderDetail` (modal de asignación), `NewVehicleModal`, `AssignDriverModal`, `AssignVehicleModal`, `ConfirmDeliveryModal`, `Invoices` (crear factura y anular), `Accounting`, `OfferModal`, `ShareModal` y `CookieConsent` (modal de preferencias).
- Tarjetas largas con `overflow-hidden` cambiadas a `overflow-clip` (MyProfile, contenedor de Register) para no romper el `position: sticky`.

### Verificaciones: botones de decisión siempre visibles
- **Problema**: “Aprobar / Pedir corrección / Rechazar” estaban al final del expediente y el panel con scroll los dejaba fuera de pantalla.
- **admin/pages/VerificacionesAdmin.tsx**: la sección de decisión salió del área con scroll. En escritorio queda fija bajo el encabezado del expediente; en móvil queda como pie fijo del modal. Al elegir una acción, el motivo + motivos rápidos + Confirmar/Cancelar se expanden en el mismo lugar y el error de guardado se muestra allí; el panel usa `max-h-[calc(100dvh-16rem)]` para caber en la pantalla sin cortarse.
- **shared/ui/Modal.tsx**: nueva prop opcional `footer` (acciones fijas al pie del modal; el contenido central es lo único que hace scroll). Los modales existentes sin `footer` no cambian su comportamiento.

### Verificación
- `npm run build --prefix app/frontend` ✅ (`✓ built in 13.13s`).
- Validado con Chrome headless:
  - Escritorio 1440×904: los tres botones de decisión visibles al abrir el expediente y fijos al desplazar el contenido; flujo de rechazo (motivo + motivos rápidos + confirmar) visible sin scroll.
  - Móvil 390×740: botones fijos al pie del modal mientras el contenido se desplaza.
  - Sticky de `.x-form-actions` validado antes en Mi perfil (claro/oscuro), modal de personalización del catálogo y registro en móvil.
- Sin cambios de backend ni de datos; sin commit (pendiente si se solicita).

---

## Módulo: Cuenta, Ajustes y contenido técnico (2026-12-03)

### Menú de cuenta único
- **`shared/ui/AccountMenu.tsx`** *(nuevo)*: avatar con iniciales, nombre, rol y comercio; menú con **Mi cuenta** y **Cerrar Sesión**. Cierra al hacer clic fuera o con `Escape`; **Mi cuenta** apunta a `/admin/ajustes` para back office y a `/ajustes` para el resto.
- **`Navbar.tsx`**: se eliminaron el botón de logout y el chip de usuario del header; ahora integra `AccountMenu` (con nombre visible en escritorio ancho). En Ajustes se usa la barra global también en móvil para que gerente/proveedor/domiciliario no muestren su cabecera de shell. Técnico excluido de los enlaces rápidos del navbar.
- **`RestaurantLayout` / `SupplierLayout` / `DriverLayout`**: se retiró el tab/enlace **Ajustes** de la navegación duplicada y se agregó `AccountMenu` en la cabecera móvil. **`BottomNav`** ya no muestra el botón Menú/Ajustes y no se renderiza para técnico. **`Dashboard`** quitó el botón Ajustes; el acceso queda solo en el avatar.

### Ajustes independiente y centrado
- **`identity/profile/routes.tsx`**: `/ajustes` renderiza `AjustesPage` directo, sin `RestaurantLayout`, `SupplierLayout` ni `DriverLayout`; se eliminó `AjustesRoute` y los wrappers `RestaurantAjustesRoute`/`SupplierAjustesRoute` de `operations/restaurant/routes.tsx`.
- **`admin/routes.tsx`**: `/admin/ajustes` sale del `AdminLayout` y se protege con `AdminAccessAllowed`; la página conserva solo la Navbar global y el contenedor centrado `max-w-3xl`.

### Espacio de contenido del técnico
- **`AdminLayout.tsx`**: para `tecnico` el rail muestra **Resumen**, **Landing**, **Aplicación** y **Guía de contenido**; los paths nuevos se agregaron a `rootPaths` para no mostrar "Regresar". Admin/verificador conservan su rail habitual.
- **`admin/routes.tsx`**: rutas `/admin/contenido/resumen|landing|app|guia`; `/admin/contenido` redirige al técnico a `resumen` y para admin conserva el editor general. Los envoltorios `ContenidoLanding`/`ContenidoApp` fijan la superficie y ocultan el selector.
- **`ContenidoAdmin.tsx`**: props `initialSurface` y `showSurfaceSwitcher`; la pestaña inicial corresponde a la superficie; el enlace **Ver landing** del encabezado solo se muestra en landing y apunta a `/landing`.
- **`ContenidoResumen.tsx`** *(nuevo)*: estado de landing y app, contadores, checklist y acciones **Ver landing** (nueva pestaña `/landing`) y **Ver app** (modal con `ShellPreview` usando el contenido publicado). Sin botones de edición repetidos.
- **`ContenidoGuia.tsx`** *(nuevo)*: flujo recomendado, buenas prácticas y límites del CMS; un solo enlace **Volver al resumen** y sin botones de edición.

### Landing pública sin chrome de la app
- **`public/landing/routes.tsx`**: nueva ruta `/landing`.
- **`App.tsx`**: en `/landing` no se monta `ShellLayer`, Navbar, BottomNav ni el widget de IA y el `main` no aplica el ancho/padding del shell, de modo que la landing se ve como sitio público incluso con sesión iniciada.
- **`shell/routes.tsx` / `AccessDenied.tsx`**: el técnico se redirige siempre a `/admin/contenido/resumen`.
- **`Landing.css`**: `#fx` recibe `width: 100%; height: 100%`; elimina el desbordamiento horizontal de 15 px que producía el canvas al usar `window.innerWidth` con barra de scroll.

### Responsive
- **`ContentEditor.css`**: a ≤480 px el encabezado del mockup (`ShellPreview`) hace wrap y la navegación pasa a una segunda fila centrada, sin recortar marca ni acciones en el modal **Ver app**.

### i18n
- **`common.json` ES/EN**: claves `nav.admin_content_overview`, `nav.admin_content_landing`, `nav.admin_content_app`, `nav.admin_content_guide`.
- **`admin.json` ES/EN**: textos de `content.hub.*` (estado, stats, checklist, vista previa) y `content.guide.*` (flujo, reglas, límites).
- Solo se tradujo UI; nombres/roles/datos de la BD se siguen mostrando tal cual.

### Verificación
- `npm run build --prefix app/frontend` ✅ (`✓ built in 12.85s`).
- Chrome headless 1440×900 y 390×844, ES/EN:
  - Resumen: rail correcto y solo **Ver landing**/**Ver app** como acciones de contenido; modal abre, muestra `ShellPreview` y cierra con `Escape`.
  - Guía: un único **Volver al resumen**, sin botones de edición.
  - Editores: sin selector de superficie; **Ver landing** solo en landing; app sin enlace.
  - Técnico: `/`, `/admin` y `/admin/contenido` terminan en `/admin/contenido/resumen`.
  - Admin: `/admin/contenido` conserva el selector; `/admin/ajustes` y `/ajustes` sin rail.
  - `/landing` carga en escritorio y móvil sin Navbar de la app; sin excepciones de consola.
  - 0 px de desbordamiento horizontal en las vistas probadas.
