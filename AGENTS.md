# AGENTS.md

Documento obligatorio de este repositorio. Antes de implementar, corregir o reestructurar código, lee y aplica [`docs/reusable-patterns.md`](docs/reusable-patterns.md).

La fuente canónica es [reusable-patterns.md](https://github.com/hirammahandi/docsfile/blob/main/reusable-patterns.md). La copia local es la que hay que seguir en cada cambio. Si la fuente canónica y la copia divergen, prevalece la fuente canónica y la copia local se actualiza en el mismo cambio.

Este fichero vive en la raíz. No crees otro `AGENTS.md` dentro de `apps/web`: Next.js tiene `agentRules` desactivado para no generar el suyo.

## Qué exige el documento de patrones

- Arquitectura por features y patrón Model-Presenter: el hook devuelve `{ states, actions }` y el componente solo presenta.
- Todo el código de implementación bajo `src/`. Sufijos de fichero obligatorios y regla anti micro-ficheros.
- Código, identificadores, comentarios, segmentos de ruta, ramas y commits en inglés. El copy visible usa claves de traducción; el texto de la interfaz va en el catálogo, en español formal.
- Formularios con React Hook Form y Zod. Los tipos, incluidos los inferidos con `z.infer`, viven en el `.types` de la feature.
- Lecturas y escrituras de datos con TanStack Query y un service por feature. Zustand solo para estado de interfaz.
- Ramas git-flow (`feature/*`, `fix/*`, `release/*`, `hotfix/*`) y Conventional Commits en inglés. Cada app afectada incluye su bump de versión en el cambio.

## Decisiones de esta plantilla

Estas decisiones concretan el documento de patrones en las dos aplicaciones. No lo sustituyen.

- Web: shadcn en `apps/web/src/components/ui`, alias `@/components/ui`, iconos Lucide. El proxy solo renueva la sesión de Supabase. `(protected)/layout` exige usuario y `(auth)/layout` redirige si la sesión ya existe.
- Navegación web: `Link`, `redirect`, `usePathname` y `useRouter` salen de `@/i18n/navigation`. En cliente, `router.replace`.
- Móvil: NativeWind y React Native Reusables. Cada pantalla es un único componente `[Contexto]Screen`. La app se crea con `pnpm create expo-app@latest`, se resetea con `pnpm reset-project` y se borra el código de ejemplo. Toda librería de `apps/mobile/` se instala con `pnpm expo install nombre-de-la-libreria`.
- Contexto de React: `<Context value={...}>` y un hook propio. Un componente de feature no llama `useContext` sobre ese contexto.
- Un mensaje que no se muestra en la interfaz se escribe en inglés. Uno que se muestra sale de una clave de traducción.
- TypeScript 7.1.2 en la raíz, la web y los paquetes. Solo `apps/mobile` usa 6.0.3, la versión que admite Expo SDK 58.
- Esta plantilla no incluye tests ni e2e. No añadas esas herramientas al preparar un cambio.
