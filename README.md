# Trazo · Next.js, Expo y Supabase

Plantilla de dos aplicaciones que comparten una base de datos y un modelo de tareas privadas. Permite registrarse, iniciar y cerrar sesión con correo y contraseña, crear, editar, completar y eliminar tareas. Cada dispositivo conserva su propia sesión. Pulse **Actualizar** para ver los cambios del otro dispositivo; no hay suscripción Realtime.

## Patrones obligatorios

Cualquier cambio de código sigue [`docs/reusable-patterns.md`](docs/reusable-patterns.md). [`AGENTS.md`](AGENTS.md) lo declara obligatorio para quien edite el repositorio. La fuente canónica es [reusable-patterns.md](https://github.com/hirammahandi/docsfile/blob/main/reusable-patterns.md). Si esa fuente cambia, actualiza la copia local en el mismo cambio.

## Inicio local

Necesita Git, Node 24 (≥24.3), pnpm 12.15.0 y Docker en ejecución con contenedores Linux. Para móvil, utilice Expo Go compatible con SDK 58 o un cliente de desarrollo. Ejecute desde la raíz:

```sh
pnpm install --frozen-lockfile
pnpm db:env
pnpm dev
```

`db:env` inicia Supabase, aplica las migraciones al crear la base y genera los dos `.env.local` si no existen. La primera descarga de imágenes puede tardar varios minutos. Solo copia la URL y la clave publicable. Si ya tiene un archivo local, revíselo a mano: nunca se sobrescribe.

- Web: http://localhost:3000. Solo web: `pnpm --filter @repo/web dev`.
- Expo: Metro en el puerto 8082. Solo móvil: `pnpm --filter @repo/mobile dev`. Con el emulador abierto, pulse `a` en la terminal de Expo.
- Supabase: API http://127.0.0.1:56321, PostgreSQL `56322`, Studio http://127.0.0.1:56323 y buzón local http://127.0.0.1:56324. El proyecto Docker es `two-app-template`.

En `apps/mobile/.env.local`, seleccione la dirección de la máquina que ejecuta Docker:

- Emulador Android de Android Studio: `http://10.0.2.2:56321` (valor generado).
- Simulador iOS en macOS: `http://127.0.0.1:56321`.
- Dispositivo físico: `http://IP_LAN_DEL_EQUIPO:56321`. Use una red privada de confianza y compruebe el acceso tanto a Metro como a la API. No publique estos puertos en Internet.

Reinicie Expo después de cambiar variables. En local la confirmación de correo está desactivada. Si la habilita, abra el enlace recibido y vuelva a iniciar sesión. En otro entorno configure la URL del sitio y las redirecciones de Auth, y use las variables de `apps/web/.env.example` y `apps/mobile/.env.example`. Las claves con prefijos `NEXT_PUBLIC_` y `EXPO_PUBLIC_` son visibles: nunca utilice `service_role` ni claves secretas. La autorización de los datos depende de las políticas RLS, no de las pantallas protegidas.

## Verificación

```sh
pnpm lint
pnpm typecheck
pnpm mobile:doctor
pnpm build
```

Estas tareas no arrancan Docker. `build` crea la aplicación web de producción y los bundles de Metro para Android e iOS; no compila ni firma binarios nativos. Con Supabase local en marcha:

```sh
pnpm db:env
pnpm db:lint
pnpm db:check
```

`db:lint` revisa el SQL de la instancia local. `db:check` compara los tipos versionados con la base **en ejecución**: aplique las migraciones pendientes primero.

Prueba manual cruzada: cree una cuenta y una tarea en web. Inicie sesión en móvil con la misma cuenta, edite la tarea y márquela como completada. Actualice la web y compruebe ambos cambios. Cambie de cuenta y compruebe que la lista esté vacía. Cerrar sesión en un dispositivo no debe desconectar al otro.

## Base de datos y cambios de esquema

- `pnpm db:start` / `pnpm db:stop`: inicia o detiene solo este proyecto.
- `pnpm --filter @repo/supabase exec supabase migration new add_example --workdir ..`: crea una migración en `supabase/migrations`.
- `pnpm db:migrate`: aplica migraciones pendientes a la base local.
- `pnpm db:types`: regenera `packages/types/src/database.types.ts` desde el esquema `public`. Incluya los tipos y la migración en el mismo cambio.
- `pnpm db:reset`: **elimina los datos de esta base local** y reconstruye el esquema. Es una operación manual; no forma parte del arranque ni de las pruebas.

Si mantiene dos copias de la plantilla, asigne a cada una un `project_id` y puertos propios en `supabase/config.toml`. Actualice las URL de los entornos. No se vincula ni despliega ningún proyecto remoto.

## Decisiones y estructura

- `apps/web/src`: Next.js 16.5.3 App Router, páginas de servidor, `next-intl`, proxy de sesión de Supabase y clientes por contexto. Las rutas privadas viven en `(protected)` y el layout comprueba la sesión. La interfaz usa shadcn en `components/ui` e iconos Lucide.
- `apps/mobile/src`: Expo SDK 58, Expo Router y React Native 0.88.2. El proyecto se crea con `pnpm create expo-app@latest apps/mobile`, se resetea con `pnpm reset-project` y se elimina el código de ejemplo. Toda librería de esta app se instala con `pnpm expo install nombre-de-la-libreria`. La vista web de Expo usa `react-dom` y `react-native-web`. Estilos con NativeWind y componentes de React Native Reusables. Cada pantalla exporta un único `[Contexto]Screen`. Persistencia con AsyncStorage y renovación en primer plano. AsyncStorage no cifra por sí solo la sesión; evalúe almacenamiento seguro según el riesgo del producto.
- `packages/core/src`: esquemas Zod, modelos con React Hook Form, servicios con `AppClient` inyectado y TanStack Query. Los errores de interfaz salen como claves de traducción. Los presenters consumen `{ states, actions }`. La caché se separa por usuario y se actualiza con la fila devuelta por cada escritura.
- `packages/types/src`: tipos generados. No los edite a mano.
- `supabase`: workspace con CLI 2.122.1, configuración TOML y migraciones. Turbo inicia la instancia solo para las tareas que la necesitan; las operaciones de base de datos no se cachean.

React 19.3.0 se comparte entre plataformas. La raíz, los paquetes y Next.js usan **TypeScript 7.1.2**. Solo `apps/mobile` usa **6.0.3**, la versión admitida por Expo SDK 58. Use `pnpm typecheck` para validar con ambos compiladores. Biome cubre lint y formato sin depender de la API antigua del compilador. No se excluye TypeScript de Expo Doctor.

## Reutilizar la plantilla

1. Cambie el nombre del proyecto, el `slug` y el `scheme` de `apps/mobile/app.json`, la marca, las traducciones y los tokens de tema. Configure identificadores de plataforma propios antes de distribuir.
2. Para retirar el ejemplo, sustituya las rutas y pantallas de tareas por su inicio protegido en ambas apps. Quite los modelos, servicios y exports de tareas en `packages/core`. Conserve el proveedor de sesión y las utilidades de Query si las necesita.
3. En una base que ya haya recibido la migración, retire tabla y función con una migración nueva. En una plantilla aún sin usar puede reemplazar la migración inicial. Regenere tipos y repita las verificaciones.
4. Use ramas `feature/*`, `fix/*`, `release/*` o `hotfix/*` y Conventional Commits en inglés. Ejecute `pnpm --filter @repo/web version:bump` y/o `pnpm --filter @repo/mobile version:bump` antes del commit según las apps afectadas. Un cambio compartido implica ambas. El script incrementa el minor y usa fecha UTC (`major.minor.yyyyMMdd`).

Referencias: [Supabase como workspace de Turbo](https://philipp.steinroetter.com/posts/supabase-turborepo), [patrones de arquitectura](docs/reusable-patterns.md) ([fuente](https://github.com/hirammahandi/docsfile/blob/main/reusable-patterns.md)), [instrucciones para agentes](AGENTS.md), [Next.js y TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript), [crear un proyecto Expo](https://docs.expo.dev/get-started/create-a-project/), [reset del proyecto](https://docs.expo.dev/get-started/next-steps/), [librerías con `expo install`](https://docs.expo.dev/workflow/using-libraries/), [Expo en monorepos](https://docs.expo.dev/guides/monorepos/).
