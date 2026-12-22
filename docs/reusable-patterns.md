# Arquitectura y Patrones

Este proyecto sigue una **arquitectura basada en features** con separación clara de responsabilidades y patrones consistentes en todo el código.

Los patrones de este documento (Model-Presenter, estructura de features, hooks `{ states, actions }`, etc.) son **estrictos y obligatorios** al implementar cualquier feature, en la app y en los packages compartidos.

- La primera parte define **estructura de carpetas**, **sufijos de fichero** y la regla **anti micro-ficheros**.
- [Project Design Rules](#project-design-rules) define **patrones de código** (Model-Presenter, RHF/Zod, naming de handlers/props).

## Idioma

Todo el código se maneja en **inglés**: identificadores, APIs públicas, comentarios, nombres de fichero, claves i18n y **segmentos de ruta**.

Los segmentos de `src/app/` van siempre en inglés. Eso incluye carpetas, grupos de ruta y segmentos dinámicos: `orders`, `(checkout)`, `[orderId]`. No se traducen aunque el copy de la pantalla esté en otro idioma (`orders`, no `pedidos`; `[orderId]`, no `[idPedido]`).

También van en inglés los **nombres de rama**, los **mensajes de commit** y el título y la descripción del MR. El slug tras el prefijo git-flow (`feature/order-checkout`) y la descripción del Conventional Commit (`feat(auth): add order checkout`) se escriben en inglés. El copy visible para el usuario puede estar en otro idioma; eso no cambia el idioma del código, de las rutas, de las ramas ni de los commits.

## Patrón Model-Presenter

El código está organizado siguiendo el patrón **Model-Presenter** (detalle y ejemplos en [Project Design Rules](#project-design-rules)):

- **Model (Custom Hooks)**: Contiene toda la lógica de negocio, estado de formularios, validación y manejo de datos
  - Return estructurado: `{ states: {...}, actions: {...} }`
  - Funciones: `handle{AcciónNegocio}`

- **Presenter (Components)**: Componentes puramente presentacionales que consumen los hooks
  - Usa tipo `FC` de React
  - Props de función: `on{Acción}`
  - Solo renderiza UI

- **Services**: Capa de acceso a datos (API calls); un fichero por feature
- **Stores**: Gestión de estado de UI con Zustand (pueden ser varios por feature). **No** son caché de GET: las lecturas HTTP van por TanStack Query.

**Flujo de Datos:**

```
User → Presenter → Model (hook)
                      ↓
              useQuery / useMutation
                      ↓
                   Service → API
                      ↓
              Store (solo estado de UI)
```

## Estructura con `src/`

**Todo el código de implementación** (apps y packages) vive bajo **`src/`**. La raíz del paquete/app solo debe contener configuración (`package.json`, `tsconfig.json`, etc.), `node_modules/`, y opcionalmente `public/` (apps) u otros artefactos de build — **nunca** carpetas de código (`components/`, `hooks/`, `services/`, …) al mismo nivel que `node_modules/`.

### App

```
<app>/
  src/
    app/                 # Next.js App Router
    components/          # UI compartido de la app (no ligado a una feature)
    features/<domain>/   # features locales
    lib/
    shared/              # código compartido entre features de la app (hooks, utils, etc.)
  public/
  package.json
  tsconfig.json
  ...
```

### Packages (`packages/*`)

Esta sección **solo aplica si el proyecto es un Turborepo** (varias apps que comparten packages). Si no lo es, no hay carpeta `packages/` y no hay que crear ni mover nada ahí: el código compartido de la app vive en `src/shared/`.

Cuando el proyecto sí es un Turborepo, misma regla que la app: carpetas de código **dentro de `src/`**:

```
packages/<pkg>/          # lógica compartida entre apps (ej. auth, ui)
  src/
    components/
    hooks/
    services/
    stores/
    contexts/
    types/
    schemas/
    constants/
    utils/
    adapters/
    actions/
    ...
  package.json           # exports apuntan a ./src/...
  tsconfig.json          # paths apuntan a ./src/*
```

Referencia correcta: `packages/<pkg>/src/components/…`, `packages/<pkg>/src/hooks/…`.
Incorrecto: `packages/<pkg>/hooks/…` (código al lado de `node_modules/`).

Los hooks compartidos **entre features de la misma app** viven en `src/shared/` (p. ej. `shared/hooks/use-foo.hook.ts`). No existe una carpeta raíz `src/hooks/`. En un Turborepo, los hooks reutilizables entre apps van en un package, siempre bajo `packages/<pkg>/src/`.

### Estructura de una feature

Ejemplo feature `workspaces`:

```
src/features/workspaces/
  components/
    workspace-card.component.tsx
    workspace-list.component.tsx
  hooks/
    use-workspaces.hook.ts
    use-create-workspace.hook.ts
  stores/
    workspaces.store.ts
    workspace-filters.store.ts
  contexts/
    workspace-selection.context.tsx
  services/
    workspaces.service.ts
  types/
    workspaces.types.ts
  schemas/
    workspaces.schema.ts
  constants/
    workspaces.constants.ts
  utils/
    workspaces.utils.ts
  adapters/
    workspaces.adapter.ts
  actions/
    workspaces.action.ts
```

Solo crear las carpetas/ficheros que la feature necesite realmente.

## Aplicación móvil (Expo)

La app de `apps/mobile/` se crea con el CLI oficial de Expo y se deja en blanco antes de escribir el código de producto.

1. Crear el proyecto con `pnpm create expo-app@latest`. En este monorepo el destino es `apps/mobile`:

```sh
pnpm create expo-app@latest apps/mobile
```

2. Entrar en la app y resetear el proyecto para quitar el código de ejemplo:

```sh
cd apps/mobile
pnpm reset-project
```

`pnpm reset-project` pregunta si mover `src` y `scripts` a `example` o borrarlos. Hay que **borrar** el código de ejemplo. Si el script deja una carpeta `example/`, se elimina. El script de reset también desaparece: no forma parte de la app final.

3. Conservar la base que deja el CLI (`assets/`, `app.json`, `tsconfig.json`, plugins de Expo Router y splash) y construir la app de producto encima, siempre bajo `src/`.

### Instalación de librerías en `apps/mobile/` (obligatorio)

**Todas** las librerías de `apps/mobile/` se instalan con Expo CLI, desde `apps/mobile/`:

```sh
pnpm expo install nombre-de-la-libreria
```

Eso aplica a módulos del SDK de Expo, a React Native y a librerías de terceros. `pnpm expo install` elige la versión compatible con el SDK del proyecto y después delega en pnpm.

**Prohibido** instalar una librería de `apps/mobile/` con `pnpm add`, `npm install`, `yarn add` o equivalente. Esas órdenes no comprueban la compatibilidad con el SDK.

La única excepción es un package interno del workspace (`@repo/core`, `@repo/types`): se declara con `workspace:*` porque no es una librería publicada de Expo ni de React Native.

Para comprobar que las versiones siguen alineadas con el SDK:

```sh
pnpm expo install --check
```

## Nomenclatura por sufijo (obligatoria)

Todo fichero debe llevar el **sufijo del tipo** que le corresponde:

| Tipo          | Sufijo           | Ejemplo                                            |
| ------------- | ---------------- | -------------------------------------------------- |
| Componente    | `.component.tsx` | `components/workspace-card.component.tsx`          |
| Custom hook   | `.hook.ts`       | `hooks/use-workspaces.hook.ts`                     |
| Service       | `.service.ts`    | `services/workspaces.service.ts` (uno por feature) |
| Store Zustand | `.store.ts`      | `stores/workspaces.store.ts`                       |
| React Context | `.context.tsx`   | `contexts/workspace-selection.context.tsx`         |
| Schema Zod    | `.schema.ts`     | `schemas/workspaces.schema.ts`                     |
| Types         | `.types.ts`      | `types/workspaces.types.ts`                        |
| Constants     | `.constants.ts`  | `constants/workspaces.constants.ts`                |
| Utils         | `.utils.ts`      | `utils/workspaces.utils.ts`                        |
| Adapter       | `.adapter.ts`    | `adapters/workspaces.adapter.ts`                   |
| Server action | `.action.ts`     | `actions/workspaces.action.ts`                     |

Los nombres de fichero van en **kebab-case**.

## Multi-fichero permitido vs anti micro-ficheros

### Sí pueden ser múltiples ficheros

Siempre con su sufijo, porque suelen ser unidades de uso reales:

- Components → `*.component.tsx`
- Custom hooks → `use-*.hook.ts`
- Zustand stores → `*.store.ts`
- React Context API → `*.context.tsx`

### Un fichero por tipo por feature (anti micro-ficheros)

Para el resto, salvo necesidad estricta o petición explícita del programador:

- `services`, `types`, `constants`, `utils`, `schemas`, `adapters`, `actions` (y análogos)
- Van **dentro de una carpeta con el nombre del rol** + un solo fichero nombrado con la feature y el sufijo:
  - `constants/workspaces.constants.ts`
  - `utils/workspaces.utils.ts`
  - `types/workspaces.types.ts`
  - `services/workspaces.service.ts`
  - `schemas/workspaces.schema.ts`
  - `adapters/workspaces.adapter.ts`
  - `actions/workspaces.action.ts`
- En `services/workspaces.service.ts` viven **todos** los servicios/API calls de esa feature; el nombre del fichero indica el rol y el de cada función exportada indica la operación.
- Objetivo: evitar muchos ficheros con poco código solo por separar responsabilidades artificialmente. La carpeta tipada + el folder de la feature dan contexto; el nombre del símbolo expresa la intención.
- Solo partir esos ficheros cuando tamaño/complejidad lo justifique de verdad.

## Subcarpetas por dominio en App Router

Los nombres de los segmentos de ruta son siempre inglés (ver [Idioma](#idioma)).

# Project Design Rules

Estas reglas son **estrictas y obligatorias** en la app y en los packages compartidos.

El código vive bajo **`src/`** (App Router y resto de carpetas). La estructura de carpetas, sufijos de fichero y regla anti micro-ficheros se definen en [Arquitectura y Patrones](#arquitectura-y-patrones).

## Architecture: Model-Presenter

Los componentes React del proyecto siguen el patrón **Model-Presenter**, una variación más simple del clásico **Model-Container-Presenter**.

| Rol           | Qué es               | Responsabilidad                                                                                       |
| ------------- | -------------------- | ----------------------------------------------------------------------------------------------------- |
| **Model**     | Custom hook (`use…`) | Toda la lógica de negocio, estado, validación y side effects. Expone un objeto `{ states, actions }`. |
| **Presenter** | Componente React     | Solo consume el Model y renderiza UI. No contiene lógica de negocio.                                  |

No hay un Container intermedio: el Presenter llama directamente al hook Model.

El patrón Presenter aplica a **todos** los componentes React: features, UI compartido, **páginas** (`page.tsx`), **layouts** (`layout.tsx`) y convenciones de App Router (`error.tsx`, `loading.tsx`, `not-found.tsx`, `template.tsx`). No hay excepción por ser un fichero de Next.js.

`page.tsx` y `layout.tsx` son **siempre Server Components**. **Prohibido** `"use client"` en esos ficheros. Si hace falta estado, hooks o APIs de cliente, extraer un Presenter en la feature (`*.component.tsx`) con `"use client"` y renderizarlo desde la página o el layout. Detalle en [Páginas y layouts — Server Components](#páginas-y-layouts-app-router--server-components).

Si no hay lógica de negocio, el Presenter no necesita Model (no inventar un hook vacío). Si hay estado, validación o side effects, extraerlos al hook Model `{ states, actions }`.

Flujo: `User → Presenter (component) → Model (hook) → Service / Store`

### Requests HTTP en cliente (obligatorio)

Toda request HTTP de **dominio REST** en cliente pasa por **TanStack Query** (`useQuery` / `useMutation` de `@/lib/query/hooks`). Detalle en [TanStack Query](#tanstack-query).

- **GET / listados / lecturas:** `useQuery` en el Model. `queryFn` delega en el service.
- **POST / PATCH / PUT / DELETE:** `useMutation` en el Model. `mutationFn` delega en el service.

**Prohibido** llamar al service (`getCountries()`, `request.get`, `request.post`, …) desde un `handle*`, `useEffect`, Presenter, provider o store. El service de dominio REST solo se usa dentro de `queryFn` / `mutationFn`.

Quedan fuera de este contrato: el cliente de autenticación (`authClient`, OTP, sesión).

Zustand **no** es caché de respuestas GET: esa caché es la de Query (`staleTime` / `gcTime`). Zustand queda para estado de UI (filtros, flags, selección). Los eventos en tiempo real van por `@/lib/events`. Las push y la bandeja de notificaciones van por `@/lib/notifications`. Detalle en [Eventos en tiempo real](#eventos-en-tiempo-real) y [Notificaciones (push y bandeja)](#notificaciones-push-y-bandeja).

Un provider que “calienta” datos al entrar al dashboard **solo monta el hook de query** (mantiene el observer activo). No dispara fetches con `useRef` + `useEffect`.

### Ejemplo: Model (custom hook)

Fichero típico: `src/features/auth/hooks/use-login.hook.ts`

```tsx
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import { loginSchema } from "../schemas/auth.schema";
import { login } from "../services/auth.service";
import type { LoginSchema } from "../types/auth.types";

type UseLoginParams = {
  onLoginSuccess?: () => void;
  onLoginError?: (message: string) => void;
};

export const useLogin = ({ onLoginSuccess, onLoginError }: UseLoginParams) => {
  const [rootError, setRootError] = useState<string | null>(null);

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleLogin: SubmitHandler<LoginSchema> = async (formValues) => {
    setRootError(null);
    const response = await login(formValues);

    if (!response.success) {
      const message = response.message ?? "Login failed";
      setRootError(message);
      onLoginError?.(message);
      return;
    }

    onLoginSuccess?.();
  };

  return {
    states: {
      form,
      isPending: form.formState.isSubmitting,
      rootError,
    },
    actions: {
      handleLogin: form.handleSubmit(handleLogin),
    },
  };
};
```

### Ejemplo: Presenter (componente)

Fichero típico: `src/features/auth/components/login-form.component.tsx`

El Presenter consume `{ states, actions }` del Model y, si envuelve otro UI, mapea handlers a props `on*`. Los campos del formulario se estructuran con la **anatomía shadcn** (`Controller` + `Field`); ver [Formularios](#formularios-react-hook-form--zod--shadcn):

```tsx
"use client";

import type { FC } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useLogin } from "../hooks/use-login.hook";

type LoginFormProps = {
  onLoginSuccess?: () => void;
  onLoginError?: (message: string) => void;
};

export const LoginForm: FC<LoginFormProps> = ({ onLoginSuccess, onLoginError }) => {
  const {
    states: { form, isPending, rootError },
    actions: { handleLogin },
  } = useLogin({ onLoginSuccess, onLoginError });
  const t = useTranslations();

  return (
    <form id="form-login" onSubmit={handleLogin} noValidate>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Email</FieldLabel>
              <Input {...field} id={field.name} type="email" aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} t={t} />}
            </Field>
          )}
        />
        {rootError ? <FieldError>{rootError}</FieldError> : null}
        <Button type="submit" form="form-login" disabled={isPending}>
          Entrar
        </Button>
      </FieldGroup>
    </form>
  );
};
```

Cuando un Presenter orquesta callbacks hacia un componente hijo, el Model expone `handle*` y el Presenter los pasa como props `on*` **solo en el JSX**. **Prohibido** aliasar en el destructuring (`handleX: onX`).

### Props `on*` opcionales (sin handler real)

Si en algún uso no hay una acción real, la prop `on*` del hijo es **opcional** (`onLoadMore?: () => void`). El hijo **no la ejecuta** cuando no llega: optional chaining (`onLoadMore?.()`) o no la reenvía al control. Omitir la prop y pasarla como `undefined` es lo mismo: no hay llamada.

**Prohibido** cubrir una prop obligatoria con un callback vacío (`() => undefined`, `() => {}`). Ese no-op se ejecuta igual y esconde que la acción no existe. El padre omite la prop.

```tsx
type SelectFieldProps = {
  onLoadMore?: () => void
}

export const SelectField: FC<SelectFieldProps> = ({ onLoadMore }) => (
  <CustomSelect onLoadMore={onLoadMore} />
)

// Este padre no pagina opciones: no pasa onLoadMore.
<SelectField options={options} />
```

El control que recibe el callback también lo declara opcional y lo invoca con `?.` (`onLoadMore?.()`). No hace falta un valor por defecto en el destructuring.

```tsx
"use client";

import type { FC, PropsWithChildren } from "react";
import { LoginForm } from "authentication";
import { useHandleLogin } from "../hooks/use-handle-login.hook";

type LoginFormContainerProps = PropsWithChildren;

export const LoginFormContainer: FC<LoginFormContainerProps> = ({ children }) => {
  const {
    states: { locale },
    actions: { handleLoginSuccess, handleLoginError, handleRequestOtpCode },
  } = useHandleLogin();

  return (
    <LoginForm lang={locale} onLogin={handleLoginSuccess} onLoginError={handleLoginError} onRequestCode={handleRequestOtpCode}>
      {children}
    </LoginForm>
  );
};
```

## TypeScript

- **Use `type` instead of `interface`:**
  - _Why_: `type` offers more flexibility, especially for union types, and allows for composing types easily. However, for large objects or when extending types, consider using `interface` for clarity and readability.
  - _Suggestion_: Consider using `interface` for objects that are meant to be extended (e.g., component props) to maintain clarity in complex types.

## Colores (tema CSS)

**Prohibido** hardcodear un color en componentes, constantes de clase o CSS de una feature. Eso incluye hexadecimal (`#052140`), `rgb`, `hsl`, `oklch` y cualquier valor arbitrario de Tailwind (`bg-[#f3f4f6]`, `text-[#111928]`, `border-[#8e8e93]`).

El color se declara **una sola vez** como variable del tema que corresponde y se consume con las utilidades de Tailwind. La misma variable vale para fondo, texto, borde y opacidad (`bg-navy`, `text-navy`, `border-muted-label`, `bg-inactive/60`).

- Token de la app: `src/app/globals.css`, dentro del selector de tema de esa app, expuesto en `@theme inline` como `--color-<nombre>`.
- Token compartido por varias apps: en el CSS del package de UI.

Si el color ya existe en el tema (`primary`, `success`, etc.), se reutiliza. No se copia el valor en otra variable. El único sitio donde puede aparecer el literal del color es la definición de esa variable de tema.

## Source language

The codebase language is **English**:

- Identifiers, public APIs, and **all code comments** (inline `//`, block `/* */`, and JSDoc `/** */`) must be written in English.
- **Branch names**, **commit messages**, and the **MR title and description** are always English. See [Git: ramas (git-flow) y commits (Conventional Commits)](#git-ramas-git-flow-y-commits-conventional-commits).
- Comments must **always** be English, even when UI copy, i18n keys, domain terms, or string literals intentionally use Spanish (or another language).
- Product-facing copy (UI strings, validation messages, toasts, emails) is **Spanish** and follows [Copy de producto](#copy-de-producto-ui); that does **not** relax the English-comments rule.

## Copy de producto (UI)

Todo el copy visible para el usuario es **español** con tono **formal**, dirigiéndose siempre en **segunda persona del singular (usted)**. Aplica en la app y en los packages compartidos.

Ámbito: labels, botones, placeholders, tooltips, mensajes de error y de éxito (Zod, toasts, `FieldError`), diálogos, títulos, descripciones, ayudas, banners, notificaciones, emails y cualquier otro texto de producto.

### Tono y persona (mandatory)

- Sustituir formas de **tú** por el equivalente formal de **usted** (`haga`, `seleccione`, `introduzca`, `desea`, `su contraseña`).
- Mantener siempre la segunda persona del singular. **Prohibido** pasar el texto a construcciones impersonales (`se debe…`, `es necesario…`, `hay que…`).
- Conservar el significado, el contexto y la intención de la acción.
- Longitud lo más parecida posible al original (evitar reflows de UI).
- Respetar puntuación y estilo existentes cuando sea posible.
- Si el mismo mensaje aparece en varios sitios, **la redacción formal debe ser idéntica**.

### Qué no tocar

- Nombres propios, marcas y términos de producto (el nombre de la marca, etc.).
- Variables, identificadores, claves i18n (`homePage`, `emailPlaceholder`), lógica de negocio y funcionalidad.
- Comentarios de código (siguen en inglés; ver [Source language](#source-language)).

### Ejemplos válidos

| Informal (tú)                     | Formal (usted)                    |
| --------------------------------- | --------------------------------- |
| Haz clic en Guardar               | Haga clic en Guardar              |
| Selecciona un archivo             | Seleccione un archivo             |
| Consulta la documentación         | Consulte la documentación         |
| Introduce tu contraseña           | Introduzca su contraseña          |
| ¿Quieres eliminar este elemento?  | ¿Desea eliminar este elemento?    |
| No pudiste completar la operación | No pudo completar la operación.   |
| Has iniciado sesión correctamente | Ha iniciado sesión correctamente. |

### Ejemplos inválidos (impersonal)

| Original                  | Incorrecto                         |
| ------------------------- | ---------------------------------- |
| Consulta la documentación | Se debe consultar la documentación |
| Haz clic aquí             | Es necesario hacer clic aquí       |

## React Components

- **Use arrow functions instead of named functions:**
  - _Why_: Arrow functions bind the `this` context and reduce verbosity in functional components. This helps to keep components concise and avoids potential binding issues.
  - _Suggestion_: Ensure consistency across the project by using arrow functions for all functional components. This includes App Router files (`page.tsx`, `layout.tsx`, etc.): declare `const Page: FC<…> = …` and `export default Page` at the bottom. **Prohibido** `export default function Page(…)` / `export default async function Layout(…)`.

- **Props types must be defined using the FC type:**
  - _Example_: Instead of `const a = ({}: { title: string }) => {}`, declare a named type and use `const a: FC<ExampleProps> = ({ title }) => {}`.
  - _Why_: This approach ensures that props are correctly typed and brings consistency across components.

- **Every component that has props must declare a named `type` (mandatory):**
  - Do not inline generics on `FC` (`FC<PropsWithChildren>`, `FC<PageProps<…>>`, `FC<{ title: string }>`).
  - Declare a named alias with `type` (not `interface`), then keep `FC<ThatType>`: `AppLayoutProps`, `HomePageProps`, `LoginFormProps`.
  - When children are needed, the named type is `PropsWithChildren` or `PropsWithChildren & …` assigned to that alias.
  - Components with no props stay as `FC` (no empty alias).
  - _Example_:

    ```tsx
    type AppLayoutProps = PropsWithChildren

    const AppLayout: FC<AppLayoutProps> = ({ children }) => { … }
    ```

  - _Why_: Named aliases are searchable, reusable, and keep App Router files consistent with feature Presenters.

- **When a component needs `children`, use `PropsWithChildren` (mandatory):**
  - Assign `PropsWithChildren` (or `PropsWithChildren & …`) to a named type, then use `FC<ThatType>`. Do not type `{ children: ReactNode }` by hand.
  - Intersect with other props when needed: `type LocaleLayoutProps = PropsWithChildren & PageProps<"/[locale]">`.
  - _Example_:

    ```tsx
    type LoginLayoutProps = PropsWithChildren

    const LoginLayout: FC<LoginLayoutProps> = ({ children }) => { … }
    ```

  - _Why_: Keeps the React children contract consistent and avoids reinventing the prop shape.
  - **Prohibido:** `{ children: React.ReactNode }`, `Readonly<{ children: React.ReactNode }>`, o el `children` de `LayoutProps` de Next.js. Children siempre sale de `PropsWithChildren`.

- **Modals: usar `Dialog`, no `AlertDialog` (mandatory):**
  - Todos los modales —incluidos los de confirmación (cerrar sesión, borrar, cancelar, etc.)— usan `Dialog` de `@/components/ui/dialog`.
  - `Dialog` permite cerrar el modal con click outside (y Escape). `AlertDialog` es modal imperativo: solo se cierra con Cancelar/Acción.
  - **Prohibido** `AlertDialog` por defecto. Solo se usa `AlertDialog` cuando el usuario lo pide **explícitamente** para ese caso (p. ej. “usa alert-dialog aquí”).
  - Patrón de confirmación: `DialogTrigger` + `DialogContent` + `DialogClose` (`Button variant="outline"`) para cancelar + `Button` para confirmar.
  - _Why_: Click outside es el comportamiento esperado; forzar Cancelar empeora UX en confirmaciones no críticas.

- **Function props must start with the prefix "on" (e.g., `onSave`):**
  - _Why_: This naming convention makes it clear that the function represents an event handler, following React’s built-in conventions.

- **Naming convention for React components:**
  - **Pattern**: `BASE COMPOSITE SUFFIX` (e.g., `CardImageFallback`).
  - _Why_: This improves readability and clarity by making the components' intent and structure immediately apparent.
  - _Suggestion_: Define a small set of commonly used suffixes (`Component`, `Container`, `Fallback`, etc.) to ensure consistency and help team members quickly grasp the component's purpose.
  - **File naming**: kebab-case + sufijo `.component.tsx` (ver [Arquitectura y Patrones](#arquitectura-y-patrones)), p. ej. `login-form.component.tsx`. Páginas y layouts conservan el nombre de convención de Next.js (`page.tsx`, `layout.tsx`) pero el **símbolo** sigue el patrón Presenter (`HomePage`, `LocaleLayout`, `RootLayout`).

- **Separate business logic from the UI component (Model-Presenter):**
  - La lógica vive en el custom hook (Model); el componente (Presenter) solo renderiza.
  - Aplica igual a páginas y layouts que a cualquier otro componente. Si el Model usa APIs de cliente, el hook y el Presenter viven en la feature; `page.tsx` / `layout.tsx` no llevan `"use client"` (ver [Server Components](#páginas-y-layouts-app-router--server-components)).
  - _Why_: Separation of concerns leads to cleaner, more maintainable code. UI components should focus purely on rendering, while hooks or services handle business logic.
  - _See_: sección [Architecture: Model-Presenter](#architecture-model-presenter).

- **Custom hooks no viven en el fichero del componente (mandatory):**
  - En features y packages de dominio, el Model va en `hooks/use-*.hook.ts` y el Presenter en `*.component.tsx`. **Prohibido** declarar un custom hook (`use…`) en el mismo fichero que el componente.
  - Excepción: componentes de UI **compose** (p. ej. shadcn `Sidebar`, `Carousel`) donde el hook es interno del primitive y no es lógica de feature.
  - _Why_: Separar Model y Presenter; un fichero de componente no es un cajón de hooks.

- **Hijos con especialidad (extraer Presenter + Model):**
  - Si un hijo del padre tiene **una especialidad propia** (p. ej. el botón de cerrar sesión dentro del sidebar), **no** se deja inline en el padre.
  - Extraerlo a su propio `*.component.tsx`. Ese Presenter consume su Model (`use-*.hook.ts`).
  - El padre solo **compone** al hijo (`<SignOutMenuButton />`). No conoce el diálogo, ni `signOut`, ni el toast.

- **La lógica pertenece a la feature de dominio, no al contenedor visual:**
  - El hook y la lógica de negocio viven en `src/features/<dominio>/`, aunque el Presenter se monte en un shell compartido (`src/components/sidebar`, header, layout, etc.).
  - Ejemplo: cerrar sesión es **auth**, no sidebar. El botón puede vivir junto al menú, pero `useSignOut` va en `src/features/auth/hooks/use-sign-out.hook.ts`.
  - `src/shared/` es solo para código **realmente** compartido entre varias features de la misma app. No es un cajón para lógica de un dominio concreto.
  - **Prohibido:** crear `use-sign-out` (u otra lógica de auth, orders u otro dominio) en `components/sidebar/hooks` u otro folder que no sea la feature de dominio.
  - **Prohibido:** meter lógica de una feature en el hook del padre “porque se usa ahí”. El padre no absorbe el dominio del hijo.

```tsx
// features/auth/hooks/use-sign-out.hook.ts  — dominio auth
export const useSignOut = () => {
  const handleSignOut = useCallback(async () => {
    await authClient.signOut()
    router.replace(ClientRoutes.Login)
  }, [router])

  return { states: {}, actions: { handleSignOut } }
}

// components/sidebar/sign-out-menu-button.component.tsx  — Presenter del hijo
export const SignOutMenuButton: FC = () => {
  const { actions: { handleSignOut } } = useSignOut()
  return (/* Dialog + trigger del menú */)
}

// components/sidebar/sidebar-menu.component.tsx  — el padre solo compone
<SidebarMenuItem>
  <SignOutMenuButton />
</SidebarMenuItem>
```

### Páginas y layouts (App Router) — Server Components

`page.tsx` y `layout.tsx` son Presenters **y Server Components**. Nunca llevan la directiva `"use client"`.

| Fichero App Router                             | `"use client"`                                              |
| ---------------------------------------------- | ----------------------------------------------------------- |
| `page.tsx`                                     | **Prohibido**                                               |
| `layout.tsx`                                   | **Prohibido**                                               |
| `loading.tsx`, `not-found.tsx`, `template.tsx` | **Prohibido** salvo que Next.js lo exija de forma explícita |
| `error.tsx`, `global-error.tsx`                | Obligatorio (requisito de Next.js)                          |

Si la UI de una ruta necesita hooks (`useState`, `useRouter`, `useLocale`, …) u otros APIs de cliente:

1. El custom hook (Model) vive en la feature: `features/<domain>/hooks/use-*.hook.ts` con `"use client"` si usa APIs de cliente.
2. El Presenter que consume ese hook vive en la feature: `features/<domain>/components/*.component.tsx` con `"use client"`.
3. `page.tsx` / `layout.tsx` **solo** importan y renderizan ese Presenter. Sin lógica, sin hooks, sin `"use client"`.

```tsx
// features/auth/components/login-page.component.tsx
"use client";

import type { FC } from "react";
import { LoginContainer } from "@/lib/auth/components/login-container.component";
import { useLoginPage } from "../hooks/use-login-page.hook";

export const LoginPageContent: FC = () => {
  const {
    states: { callbackURL },
    actions: { handleOtpVerified },
  } = useLoginPage();

  return <LoginContainer onOtpVerified={handleOtpVerified} callbackURL={callbackURL} />;
};
```

```tsx
// app/[locale]/login/page.tsx  — Server Component
import type { FC } from "react";
import { LoginPageContent } from "@/features/auth/components/login-page.component";

const LoginPage: FC = () => {
  return <LoginPageContent />;
};

export default LoginPage;
```

**Prohibido:**

- `"use client"` en `page.tsx` o `layout.tsx`.
- Custom hooks llamados desde `page.tsx` / `layout.tsx`.
- Reexportar un Client Component como `export default LoginPageContent` desde `page.tsx` (el default export de la página debe ser el Presenter servidor).

### Páginas y layouts (App Router) — tipado de ruta

`page.tsx` y `layout.tsx` son Presenters. Además de `FC` + función flecha + tipo nombrado cuando hay props:

| Qué tipar                                                            | Helper                                                                                                           | Ejemplo                                                          |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `children`                                                           | `PropsWithChildren` en un `type` nombrado                                                                        | `type AppLayoutProps = PropsWithChildren` → `FC<AppLayoutProps>` |
| `params` / `searchParams` que la page reenvía o el contenedor espera | `PageProps<'/ruta'>` (global, sin import) en un `type` nombrado. El contenedor usa `Pick` de la clave que espera | `type OrdersPageProps = PageProps<"/[locale]/orders">`           |
| Página o layout sin props de ruta ni `children` usados               | `FC`                                                                                                             | `const CatchAllPage: FC = () => { notFound() }`                  |

[`PageProps`](https://nextjs.org/docs/app/api-reference/file-conventions/page#page-props-helper) lo genera Next.js (`next dev`, `next build` o `next typegen`) y queda disponible en el scope global. El genérico es el **literal de ruta** de App Router (el mismo que en `.next/types/routes.d.ts`), p. ej. `"/[locale]"`, `"/[locale]/login"`, `"/[locale]/orders"`.

Usar `PageProps<'/ruta'>` (o un alias nombrado como `type HomePageProps = PageProps<"/[locale]">`) cuando la page reenvía `params` o `searchParams`, o cuando el contenedor los espera. Si la página no usa params de ruta ni `searchParams`, tiparla como `FC` (o `FC<NamedProps>` si tiene otras props), no `PageProps`. Las páginas catch-all que solo llaman `notFound()` no necesitan `PageProps`.

**Prohibido** tipar `params` / `searchParams` a mano (`{ params: Promise<{ locale: string }> }`). **Prohibido** usar `LayoutProps` de Next.js. Un layout con `children` y `params` se tipa `PropsWithChildren & Pick<PageProps<'/ruta'>, "params">`. Intersectar `PageProps` entero falla el validador de layouts: `PageProps` exige `searchParams` y `LayoutProps` no lo tiene.

### Páginas y layouts — `params` y `searchParams`

Antes de implementar o revisar un `page.tsx` o `layout.tsx`, el agente carga y sigue estas skills:

- `next-best-practices` — patrones async, límites RSC, Suspense e imágenes.
- `react-best-practices` — en particular `async-suspense-boundaries`: el `await` vive en el hijo que está dentro de `<Suspense>`, no en el componente que pinta el shell.

Si un ejemplo de esas skills hace `await params` o `await searchParams` dentro de `page.tsx` o `layout.tsx`, manda esta sección. Con Cache Components esa lectura fuera de `<Suspense>` es el error `instant-shell-url-data`.

La page y el layout son síncronos. No esperan la promesa. La pasan a un Server Component contenedor de la feature y lo renderizan dentro de `<Suspense>`. El contenedor es el único que hace `await`. Un fichero, un componente: el contenedor no se declara en `page.tsx` ni en `layout.tsx`.

`generateMetadata` sí puede hacer `await params`. No es el render del segmento.

Contenedor (`features/<domain>/components/…/*-container.component.tsx`), sin `"use client"`:

```tsx
import type { FC } from "react";
import { parseStatusParam } from "../../utils/orders.utils";
import { OrdersFlow } from "./orders-flow.component";

type OrdersFlowContainerProps = Pick<PageProps<"/[locale]/orders">, "searchParams">;

export const OrdersFlowContainer: FC<OrdersFlowContainerProps> = async ({ searchParams }) => {
  const { status } = await searchParams;
  return <OrdersFlow initialStatus={parseStatusParam(status)} />;
};
```

Page. Solo reenvía la promesa:

```tsx
import { type FC, Suspense } from "react";
import { OrdersFlowContainer } from "@/features/orders/components/orders-flow-container.component";

type OrdersPageProps = PageProps<"/[locale]/orders">;

const OrdersPage: FC<OrdersPageProps> = ({ searchParams }) => {
  return (
    <Suspense fallback={null}>
      <OrdersFlowContainer searchParams={searchParams} />
    </Suspense>
  );
};

export default OrdersPage;
```

El contenedor tipa con `Pick` solo la clave que espera (`"params"` o `"searchParams"`). `fallback={null}` salvo que la ruta ya tenga un fallback de producto. El mismo corte aplica a un layout: la page o el layout reenvían `params`; el contenedor los espera y recibe `children`.

**Prohibido** en `page.tsx` y `layout.tsx`:

- `await params` o `await searchParams`.
- Hacer ese `await` y después retornar `<Suspense>` en el mismo componente. El `await` queda fuera del límite.
- Desenvolver la promesa con `.then()` dentro del JSX.
- `React.use()` en la page o el layout para leer `params` o `searchParams`.
- Declarar el contenedor en el mismo fichero que la page o el layout.
- `export const instant = false` para callar `instant-shell-url-data`. No apaga la validación si otro segmento del árbol sigue leyendo la URL.

Página que no lee params (p. ej. catch-all que solo llama `notFound()`):

```tsx
const CatchAllPage: FC = () => {
  notFound();
};

export default CatchAllPage;
```

Layout con segmento dinámico (children **y** params). El layout no espera `params`; el contenedor de la feature sí:

```tsx
type OrderLayoutProps = PropsWithChildren & Pick<PageProps<"/[locale]/orders/[orderId]">, "params">;

const OrderLayout: FC<OrderLayoutProps> = ({ children, params }) => {
  return (
    <Suspense fallback={null}>
      <OrderLayoutContainer params={params}>{children}</OrderLayoutContainer>
    </Suspense>
  );
};

export default OrderLayout;
```

Layout raíz sin params de ruta:

```tsx
type RootLayoutProps = PropsWithChildren;

const RootLayout: FC<RootLayoutProps> = ({ children }) => {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
};

export default RootLayout;
```

## Formularios (React Hook Form + Zod + shadcn)

Patrón **obligatorio** para todos los formularios de la app y de los packages compartidos.

### Stack obligatorio

| Pieza               | Regla                                                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **React Hook Form** | **Siempre**. Todo formulario usa `useForm` (en el Model). Prohibido formularios controlados solo con `useState`, inputs no enlazados a RHF, o librerías alternativas (TanStack Form, Formik, etc.).                   |
| **Zod**             | Schema de validación + `zodResolver`. Tipo del form con `z.infer` únicamente.                                                                                                                                         |
| **UI shadcn**       | Anatomía de campos con componentes de `@/components/ui` (`Field`, `FieldLabel`, `FieldError`, `FieldGroup`, `Input`, etc.). Referencia: [shadcn — React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form). |

Separación Model-Presenter:

- **Model (hook):** `useForm`, `zodResolver`, `SubmitHandler`, mutaciones, errores de negocio → `{ states: { form, … }, actions: { handle… } }`.
- **Presenter:** solo markup accesible con `Controller` + `Field`; sin lógica de negocio.

### Anatomía del campo (Presenter) — obligatoria

Cada campo se construye exactamente con esta anatomía (no wrappers tipo `FormFieldInput` que oculten el patrón):

```tsx
<Controller
  name="email"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name} required>
        Email
      </FieldLabel>
      <Input {...field} id={field.name} type="email" aria-invalid={fieldState.invalid} />
      {fieldState.invalid && <FieldError errors={[fieldState.error]} t={t} />}
    </Field>
  )}
/>
```

Reglas de anatomía:

1. Usar **`Controller`** de React Hook Form (no `register` para campos que deban mostrar `fieldState` / `aria-invalid` de forma controlada).
2. Envolver el control en **`<Field data-invalid={fieldState.invalid}>`**.
3. **`<FieldLabel htmlFor={field.name} required>`** cuando el campo es obligatorio (o `htmlFor` estable y único del formulario). Si `required` es true, `FieldLabel` muestra un asterisco rojo (`*`) junto al texto (`aria-hidden`). **Prohibido** pintar el `*` a mano en el Presenter.
4. Control (`Input`, `CustomSelect`, `Textarea`, …): spread de `{...field}` (o `value` / `onChange` según el tipo), **`id`** alineado al label, **`aria-invalid={fieldState.invalid}`** (en `CustomSelect`: `invalid={fieldState.invalid}`).
5. Errores: **`{fieldState.invalid && <FieldError errors={[fieldState.error]} t={t} />}`** cuando la app traduce. El schema guarda **keys** i18n (`FormErrorsMessages`); `FieldError` traduce con `t.has(message)`. Si la app no traduce, el schema usa `ErrorsMessages` (texto de producto) y `FieldError` se usa **sin** `t`.
6. Agrupar campos (y acciones del form cuando aplique) con **`<FieldGroup>`**.
7. El `<form>` usa `onSubmit={handle…}` del Model; preferible `noValidate` cuando la validación la hace Zod vía RHF; `id` del form si el submit vive fuera del `<form>`.

Tipos de control (mismo `Controller` + `Field`):

| Control               | Enlace RHF                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| `Input` / `Textarea`  | `{...field}`                                                                                             |
| `CustomSelect`        | `value={field.value}` + `onValueChange={field.onChange}`; `invalid={fieldState.invalid}`                 |
| `Select`              | `value={field.value}` + `onValueChange={field.onChange}` en `Select`; `aria-invalid` en `SelectTrigger`. |
| `Checkbox` / `Switch` | `checked` + `onCheckedChange` según API del componente                                                   |
| `RadioGroup`          | `value` + `onValueChange` en el group                                                                    |

### Restricción de espacios (`Input` / `Textarea`)

La sanitización de espacios (y filtros de letras/números) vive en el control, no en el Presenter. Props **opt-in**, default `false`:

| Prop                | Efecto                                                                             |
| ------------------- | ---------------------------------------------------------------------------------- |
| `acceptSingleSpace` | Un espacio entre palabras. Sin espacios al inicio ni consecutivos. Trim al `blur`. |
| `preventSpaces`     | Ningún espacio (p. ej. slug). Gana si se combina con `acceptSingleSpace`.          |
| `acceptOnlyLetters` | Solo letras (`a-z`, `ñ`) y un espacio entre palabras.                              |
| `acceptOnlyNumbers` | Solo dígitos. `allowedSpecialCharacters` para extra (p. ej. `[".", "-"]`).         |

Cubre teclado, pegado y móvil. El valor llega saneado a RHF (`onChange`). **Prohibido** colgar `onKeyDown` / `onInput` en el Presenter solo para colapsar espacios.

```tsx
<Input {...field} acceptSingleSpace id={field.name} />
<Input {...field} preventSpaces id={field.name} />
<Textarea {...field} acceptSingleSpace id={field.name} />
```

Radios desmarcados: `--input` es `#ffffff` (fondo del `Input`), no un color de borde. En superficie blanca (`bg-popover` / `bg-card`) `border-input` desaparece. El `RadioGroupItem` usa `border-2 border-muted-foreground`. **Prohibido** `border-input` en radios (y checkboxes) sobre fondo blanco. Los campos de formulario (`Input`, `Textarea`, `CustomSelect`, `MinimalTiptap`) usan **`border-border`** / `bg-card` (mismo chrome que el `Input`). El trigger de `CustomSelect` (y `Autocomplete`) sobreescribe el `border-outline-variant` del `Button variant="outline"`. **Prohibido** `border-input` como borde de un control de formulario. **Prohibido** dejar el borde de `Button outline` en un campo de formulario.

### Layout del formulario (grid)

En formularios anchos, los campos van en un grid responsive. El `Field` declara su span; no hay wrappers de columna sueltos:

```tsx
<FieldGroup>
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-6 sm:gap-x-4">
    <Field className="min-w-0 sm:col-span-2">{/* 3 por fila */}</Field>
    <Field className="min-w-0 sm:col-span-3">{/* 2 por fila */}</Field>
    <Field className="min-w-0 sm:col-span-6">{/* ancho completo */}</Field>
  </div>
</FieldGroup>
```

Formularios más cortos pueden usar `sm:grid-cols-2` (p. ej. método de entrega). Cada `Field` lleva `min-w-0` para que el anillo de foco y el texto no desborden la celda.

### Extra en el evento del input: closure `handle*` (no `useEffect`)

Si un campo necesita trabajo extra al cambiar (sincronizar otro valor, cortar un flag, resetear un hijo), el Model envuelve `field.onChange` de RHF. **Prohibido** un `useEffect` que vigile `watch`/`setValue` solo para reaccionar al input.

El `handle*` recibe `onChange` y devuelve el handler del evento. El Presenter lo aplica en el control: `onChange={onNameChange(field.onChange)}`. Las props del form siguen el prefijo `on*`; el Presenter padre pasa `handle*` por nombre de atributo JSX, sin alias en el destructuring.

```tsx
// Model
const handleNameChange = (onChange: (value: string) => void) => (event: ChangeEvent<HTMLInputElement>) => {
  const value = event.target.value;
  onChange(value);
  if (isSlugSynced) {
    form.setValue("slug", slugifyCategoryName(value));
  }
};

// Presenter (form)
<Input {...field} onChange={onNameChange(field.onChange)} />;
```

En `CustomSelect` el valor ya es `string`: el inner es `(value: string) => { onChange(value) }` y se pasa como `onValueChange={onParentChange(field.onChange)}`.

### Errores Zod e i18n

El patrón depende de la app.

#### Con i18n — keys

Cuando la app traduce, el schema **no** recibe strings ya traducidos (`t("…")` / factory de mensajes). Zod guarda la **key** i18n; el Presenter traduce en `FieldError`.

1. Constantes de keys en `src/shared/constants/form-errors-messages.constants.ts` (una por app). Keys PascalCase; valores = path de `global.formErrors.*` en `src/messages/*.json`.

```ts
type FormErrorKeys = "Required" | "NoDigits";

export const FormErrorsMessages: Record<FormErrorKeys, string> = {
  Required: "global.formErrors.required",
  NoDigits: "global.formErrors.noDigits",
};
```

1. El schema usa esas constantes como `message` de Zod:

```ts
import { FormErrorsMessages } from "@/shared/constants/form-errors-messages.constants";

export const userProfileSchema = z.object({
  firstName: z
    .string()
    .min(1, FormErrorsMessages.Required)
    .regex(/^[^\d]*$/, FormErrorsMessages.NoDigits),
});
```

Si el schema necesita datos de runtime (p. ej. un tope de saldo), puede ser factory **solo** por esos valores. Los textos de error siguen saliendo de `FormErrorsMessages`, no de `useTranslations`.

1. Copy en `src/messages/es.json` / `en.json` bajo `global.formErrors` (lowerCamelCase). Tono formal de usted en español.
2. El Presenter pasa `useTranslations()` (sin namespace) a `FieldError` / `FormFieldInput` / `FormFieldSelect`:

```tsx
const t = useTranslations()

<FieldError errors={[fieldState.error]} t={t} />
<FormFieldInput form={form} name="firstName" t={t} />
```

`FieldError` traduce si `t.has(message)`; si no, muestra el `message` tal cual (p. ej. errores de negocio ya resueltos). Placeholders dinámicos: `translateValues={{ maxLength: 30 }}`.

**Prohibido** cuando la app traduce:

- Inyectar `t("validation.required")` (o cualquier string traducido) en el schema Zod.
- Hardcodear copy de error en el schema (`"Campo obligatorio"`).
- Traducir en el Model del form. La traducción de keys de campo es responsabilidad de `FieldError`.

#### Sin i18n — `ErrorsMessages` en el idioma del producto

Cuando la app no traduce, los mensajes de validación Zod son el copy de producto, listos para mostrar.

Constantes en `src/shared/constants/errors.constants.ts`:

```ts
export const ErrorsMessages = {
  Required: "Este campo es obligatorio.",
  Invalid: "Este campo contiene un valor inválido.",
  NoDigits: "No se permiten números.",
  InvalidPostalCode: "El código postal ingresado no es válido.",
} as const;
```

El schema usa esas constantes como `message`. `FieldError` muestra el texto tal cual (**sin** prop `t`):

```ts
import { ErrorsMessages } from "@/shared/constants/errors.constants";

export const servicePointFormSchema = z.object({
  name: z.string().min(1, ErrorsMessages.Required),
});
```

**Prohibido** en este modo: keys i18n (`FormErrorsMessages` / `global.formErrors.*`) y `useTranslations` para errores de campo. Una app usa un modo o el otro, no los dos a la vez.

### Export del tipo

Solo `z.infer`. Prohibido `z.input` / `z.output` para tipar el formulario:

```ts
// features/auth/types/auth.types.ts
export type LoginSchema = z.infer<typeof loginSchema>;
```

### useForm con un solo genérico

```tsx
const form = useForm<LoginSchema>({
  resolver: zodResolver(loginSchema),
  defaultValues: { email: "", password: "" },
});
```

No usar `useForm<T, undefined, T>` ni generics triples.

### Handler de negocio tipado con SubmitHandler

El nombre del handler refleja la acción de dominio, no "Submit":

```tsx
const handleLogin: SubmitHandler<LoginSchema> = async (formValues) => {
  // lógica de negocio: server action, navegación, toasts
};
```

### Exposición en actions

El handler de negocio se declara y se expone en `actions` con el **mismo nombre**. Se envuelve con `form.handleSubmit` al asignarlo:

```tsx
return {
  states: { form, isPending, rootError },
  actions: {
    handleLogin: form.handleSubmit(handleLogin),
  },
};
```

El Presenter consume `actions.handleLogin` (p. ej. como `onSubmit={handleLogin}`). No usar un alias público distinto como `handleSubmitForm`.

### Convención de nombres

| Rol              | Nombre                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Handler / action | `handle{AcciónNegocio}` — p. ej. `handleLogin`, `handleUpdateOrganization`, `handleCreateWorker` |

Si un formulario tiene varios modos de envío, exponer **dos handlers de negocio** distintos (mismo patrón nombre interno = clave en `actions`):

```tsx
actions: {
  handleCreateAndExit: form.handleSubmit(handleCreateAndExit),
  handleCreateAndContinue: form.handleSubmit(handleCreateAndContinue),
}
```

El prefijo `handle` + Acción (+ Objeto si aplica) se mantiene; la Acción es la operación de negocio (Login, Update, Create), no "Submit".

### Prohibido en formularios

- Formularios sin React Hook Form.
- Enlazar inputs solo con `useState` / refs sin `useForm`.
- Sustituir la anatomía `Controller` + `Field` + `FieldLabel` + control + `FieldError` por wrappers opacos que no expongan ese markup en el Presenter.
- Omitir `data-invalid` / `aria-invalid` en campos con validación.
- Colgar `onKeyDown` / `onInput` en el Presenter para restringir espacios. Usar `acceptSingleSpace` / `preventSpaces` en `Input` o `Textarea`.

## React Custom Hooks

- **Custom hooks must start with the prefix "use" and reflect the business logic in naming (ACTION CONTEXT):**
  - _Example_: `useGetAllCards`
  - _File Naming_: Match the hook name with the file name in kebab case + sufijo `.hook.ts` (`use-get-all-cards.hook.ts`). Ver [Arquitectura y Patrones](#arquitectura-y-patrones).
  - _Why_: Following a consistent naming pattern makes it easy to understand what the hook does and its purpose.

- **Custom hooks must return an object of `states` and `actions`:**
  - _Why_: This separation helps developers quickly identify which properties are reactive states and which are business logic actions. It also helps avoid overcomplicating the hook’s return structure.

- **Never return `useState` setters from hooks; always expose `handle*` actions in `actions`:**
  - _Example_: `handleOpenChange` instead of `setOpen`; wrap `setPeriod` as `handlePeriodChange`.
  - _Why_: Setters are implementation details. Wrapping them in named handlers keeps the hook API consistent, makes side effects explicit, and avoids leaking React internals to presenters.

- **Hook functions should start with the prefix "handle" (e.g., `handleGetAllCards`):**
  - _Why_: This makes it clear that the function is responsible for handling actions or events related to the hook’s functionality.
  - Estructura: `handle` + Action + Object → p. ej. `handleResetForm`.
  - _Suggestion_: Add documentation to custom hooks to indicate the expected shape of `states` and `actions`.

- **`useEffect`: el callback es una función nombrada (mandatory):**
  - El primer argumento de `useEffect` es una **function declaration** con nombre, pasada en la llamada. **Prohibido** una arrow function (`() => { … }`) y **prohibido** una function declaration anónima (`function () { … }`).
  - El nombre describe qué hace el efecto y termina en `Effect` (p. ej. `setCurrentLocaleEffect`, `handleHydrateSessionEffect`).
  - El mismo criterio aplica a `useLayoutEffect`.
  - _Why_: El nombre identifica el efecto en el código y en el stack. Una arrow anónima no dice qué corre.
  - _Example_:

    ```tsx
    useEffect(
      function setCurrentLocaleEffect() {
        setCurrentLocale(locale);
      },
      [locale, setCurrentLocale],
    );

    useEffect(
      function handleHydrateSessionEffect() {
        if (pathname === ClientRoutes.Login) return;
        if (isSignedOut) return;

        void hydrateSession();
      },
      [locale, pathname, router, isSignedOut],
    );
    ```

  - **Prohibido:**

    ```tsx
    useEffect(() => {
      setCurrentLocale(locale);
    }, [locale, setCurrentLocale]);
    ```

Pueden existir **múltiples** hooks por feature (`use-*.hook.ts`). Detalle de carpetas en [Arquitectura y Patrones](#arquitectura-y-patrones).

## Zustand Stores

Aplica en la app y en los packages compartidos.

Dentro de un custom hook (`use-*.hook.ts`) el estado y las acciones se leen **solo** con el hook del store y un selector. **Prohibido** `useFooStore.getState()` en el Model: ni en el cuerpo del hook, ni en un `handle*`, ni en un `useEffect`, ni en un helper llamado desde ahí.

- **Zustand store files should reflect business logic and use the `.store.ts` suffix:**
  - _Example_: `stores/workspaces.store.ts`, `stores/workspace-filters.store.ts`
  - Pueden existir **múltiples** stores por feature.
  - _Why_: This makes it clear that the file contains store-related logic, allowing developers to locate the global state easily.

- **Type the Zustand store by splitting `[Context]State` and `[Context]Action` (mandatory):**
  - **Pattern**: `[Context]State` for reactive data, `[Context]Action` for store methods, then `type [Context]Store = [Context]State & [Context]Action`.
  - _Example_: `SessionState`, `SessionAction`, `SessionStore`; `ProfileState`, `ProfileAction`, `ProfileStore`.
  - **Prohibido** un único `*Store` que mezcle campos de estado y métodos.
  - _Why_: This makes it easy to identify whether a type is related to state or actions. It also improves consistency when sharing types across multiple stores.

- **Selectors (mandatory):**
  - Un solo campo: selector directo, `useFooStore((state) => state.countries)`.
  - **Más de un campo:** un único callback que **devuelve un objeto**, envuelto en `useShallow` (evita re-renders infinitos por identidad del objeto).
  - **Prohibido** varias llamadas al store, una por campo (`useFooStore((s) => s.a)` + `useFooStore((s) => s.b)`).

```ts
import { useShallow } from "zustand/react/shallow";

const { countries, lastUpdated, setCountries, setLastUpdated } = useFooStore(
  useShallow((state) => ({
    countries: state.countries,
    lastUpdated: state.lastUpdated,
    setCountries: state.setCountries,
    setLastUpdated: state.setLastUpdated,
  })),
);
```

- **No releer el store con `getState()`.** Usar las variables del selector (y ponerlas en las deps de `useCallback` / `useEffect`). `getState()` no aporta un valor más fresco dentro del Model: el selector ya está suscrito.
  - **Prohibido** `useFooStore.getState()` en custom hooks, aunque el slice no se haya seleccionado antes. Si el Model lo necesita, se selecciona.
  - `getState()` solo fuera de React: interceptors, listeners y código que no puede suscribirse (p. ej. `session.ts`).
- **Prohibido** guardar en Zustand el resultado de un GET de API (p. ej. `countries`). Esa caché es de TanStack Query. Zustand no sustituye a `useQuery`.

Services, types, constants, utils, schemas, adapters y actions: **un fichero por feature** en carpeta tipada (anti micro-ficheros). Ver [Arquitectura y Patrones](#arquitectura-y-patrones).

## TanStack Query

Acceso a datos del servidor vía TanStack Query. El paquete `@/lib/query` reexporta los hooks y añade convenciones propias (toasts, retry, 401 centralizado).

### Import (obligatorio)

Importar siempre desde `@/lib/query/hooks`, **nunca** desde `@tanstack/react-query` en features/apps:

```ts
import { useQuery, useMutation, useQueryClient } from "@/lib/query/hooks";
```

### Queries (fetch)

**Obligatorio** para toda lectura HTTP en cliente. Viven en el **Model** (`use-*.hook.ts`) y devuelven `{ states, actions }`:

```ts
export const PROFILE_QUERY_KEY = "user-profile" as const;

export const useGetUserProfile = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: [PROFILE_QUERY_KEY],
    queryFn: getUserProfile, // delegar al service de la feature
  });

  return {
    states: { profile: data?.data, isLoading, error },
  };
};
```

- **Query key**: constante `*_QUERY_KEY` (`as const`) declarada en el propio hook; usarla como `[KEY]`, nunca strings mágicos repartidos.
- **`queryFn`**: delega en el service de la feature (`services/*.service.ts`); sin `fetch` inline.
- Defaults ya configurados en el cliente (`staleTime: 30_000`, `gcTime: 5 min`, `retry: 3` queries, `refetchOnWindowFocus: false`). Solo sobreescribir por-query cuando haga falta (p. ej. `retry: false`, `staleTime` largo).
- Prefetch al entrar a un layout: un Presenter que **solo llama al hook de query** y retorna `null`. Query mantiene el observer; no hay `handleGet*` ni `useEffect`.
- Varios consumidores de la misma key (`[COUNTRIES_QUERY_KEY]`) comparten caché e in-flight; no duplicar hooks de fetch para el mismo recurso.
- **Opciones de un select desde API:** no habilitar la query al abrir un Dialog. `enabled` se activa al abrir el listado (`onOpenChange`). Listados paginados usan `useInfiniteQuery` y el mismo GET de listado de la feature.

### Mutations (write)

Usar el `useMutation` propio (no el de TanStack): añade `showSuccessMessage` / `showErrorMessage` para toasts automáticos.

```ts
const updateProfileMutation = useMutation({
  mutationFn: (formValues) => updateUserProfile(formValues), // service
  showSuccessMessage: true,
  showErrorMessage: true,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: [PROFILE_QUERY_KEY] });
  },
});
```

- **Naming**: la mutación se nombra `<Acción>Mutation` (p. ej. `updateProfileMutation`, `verifyOtpMutation`, `resendOtpMutation`), en línea con `handle<Acción>` y el service (`updateUserProfile`).
- `mutationFn` delega en el service; sin `fetch` inline.
- Preferir `showSuccessMessage` / `showErrorMessage` antes que `toast.add` manual.
- Los toasts de error de API leen **`errors`** (lista), nunca `message`. Ver [Errores de API](#errores-de-api-errors-vs-message).
- Exponer `isPending` en `states` y envolver `mutate` en un `handle*` en `actions`.

### Actualización de caché tras mutación (obligatorio)

Tras una mutación se **actualiza la caché** con los helpers de `@/lib/query/cache`. **Prohibido** invalidar y refetchar la query tocada cuando la respuesta de la mutación trae el estado nuevo (recurso actualizado o lista completa).

Metodología, siempre en este orden de preferencia:

1. **Estado nuevo en la respuesta** → escribirlo en la caché con `setCacheData(queryClient, queryKey, data)` (recurso) o `prependToCacheList` / `updateInCacheList` / `removeFromCacheList` (listas `{ data: T[] }`).
2. **Queries dependientes** que no se pueden reconstruir con la respuesta (p. ej. un preview de otra forma) → `staleInBackground(queryClient, queryKey)`: las marca stale **sin refetch inmediato**; refetchean al montar su consumidor.
3. **`invalidateQueries` solo como último recurso**, cuando la respuesta no permite reconstruir la caché.

```ts
import { setCacheData, staleInBackground } from "@/lib/query/cache";

const syncCartCache = (response: GetCartResponse) => {
  setCacheData(queryClient, [CART_QUERY_KEY, channel], response);
  staleInBackground(queryClient, [CART_PREVIEW_QUERY_KEY, channel]);
};

const addProductMutation = useMutation({
  mutationFn: (product) => addCartProduct({ product, channel }),
  onSuccess: syncCartCache,
});
```

### 401 / 403 (centralizado)

El manejo de sesión expirada/denegada es central: `createQueryClient` ya corta el retry y llama a `onUnauthorized` (configurado en el `QueryProvider` de cada app). No duplicar lógica 401/redirect en cada hook.

### Prohibido

- Importar `@tanstack/react-query` directamente en features/apps (usar `@/lib/query/hooks`).
- `fetch`/`axios` inline en `queryFn` / `mutationFn` (ir al service).
- Llamar al service / `request.*` desde un `handle*`, `useEffect`, Presenter, provider o store (GET → `useQuery`; escrituras → `useMutation`).
- Duplicar un listado GET en Zustand (`persist` + `setCountries`) en lugar de la caché de Query.
- Strings mágicos como query key en lugar de la constante `*_QUERY_KEY`.
- `toast.add` manual para éxito/error de mutación cuando `showSuccessMessage`/`showErrorMessage` lo cubre.
- Nombres genéricos de mutación (`saveMutation`, `doMutation`) cuando existe una acción descriptiva.
- Duplicar el manejo de 401 en los hooks.

## Eventos en tiempo real

El tiempo real de la API (Socket.IO) vive en el package de eventos. El package no importa auth ni rutas de una app. Cada app inyecta el token.

Hay **una sola conexión** por app. La abre `EventsProvider`, montado en el client provider con `getSessionAccessToken`. Una feature no crea otro socket ni llama a `io()`.

El socket abre contra `NEXT_PUBLIC_API_URL`. La app pasa `enabled` con el token de sesión: sin token no se abre la conexión. El handshake usa `withCredentials: true`, envía `auth: { token }` y los transportes son `polling` y después `websocket`.

### Conexión

```ts
import { useApiEvents } from "@/lib/events/hooks/use-api-events";

const { states, actions } = useApiEvents();
```

| Campo                              | Rol                                                      |
| ---------------------------------- | -------------------------------------------------------- |
| `states.status`                    | `disconnected` \| `connecting` \| `connected`            |
| `states.socketId`                  | Id del socket, o `null`                                  |
| `states.userId` / `states.appType` | Los confirma el servidor en `CONNECTION_CONFIRMED`       |
| `states.error`                     | Último fallo de conexión, o `null`                       |
| `states.lastEvent`                 | Último evento de dominio, sea cual sea su nombre         |
| `actions.handleConnect`            | Abre la conexión                                         |
| `actions.handleDisconnect`         | Cierra la conexión y no la reabre al volver a la pestaña |
| `actions.handleReconnect`          | Vuelve a conectar, también tras un rechazo de auth       |

Si el servidor corta con `io server disconnect`, o responde `CONNECTION_ERROR` con `auth_required` / `invalid_token`, **no** hay reintento automático. La recuperación es `handleReconnect` (o un token nuevo y volver a montar). Un fallo de red temporal sí reintenta (5 intentos, 1s–5s). Al volver a la pestaña, a `focus`, a `online` o a `pageshow` se recupera la conexión solo si no hubo ese rechazo y nadie llamó a `handleDisconnect`.

### Suscribirse a un evento

Los nombres salen de `API_EVENTS`. Prohibido escribir el string del evento a mano.

```ts
import { API_EVENTS } from "@/lib/events/constants/events";
import { useSubscribeEvent } from "@/lib/events/hooks/use-subscribe-event";

const { states } = useSubscribeEvent(API_EVENTS.USER_PROFILE_CHANGE);
```

`states.event` es el último payload de **ese** nombre, o `null`. Forma: `{ name, payload, receivedAt }`. `payload` es `unknown`: la API no documenta el cuerpo. Hay que estrecharlo en la feature antes de usarlo.

Para reaccionar (refrescar una query, cerrar un flujo) se pasa `onEvent`. El handler va en el Model de la feature, no en el provider compartido. El store de eventos no guarda recursos HTTP.

```ts
import { API_EVENTS } from "@/lib/events/constants/events";
import { useSubscribeEvent } from "@/lib/events/hooks/use-subscribe-event";
import { staleInBackground } from "@/lib/query/cache";
import { useQueryClient } from "@/lib/query/hooks";

const queryClient = useQueryClient();

useSubscribeEvent(API_EVENTS.LANGUAJE_CHANGE, {
  onEvent: () => {
    staleInBackground(queryClient, [PRODUCTS_QUERY_KEY]);
  },
});
```

Si el payload ya es el estado nuevo, se escribe la caché con los helpers de [Actualización de caché tras mutación](#actualización-de-caché-tras-mutación-obligatorio). `staleInBackground` cuando el evento solo avisa que hay que releer. `invalidateQueries` sigue siendo el último recurso.

### Catálogo

`API_EVENTS` son los eventos de dominio del socket. El nombre se usa tal cual lo emite el servidor.

`CONNECTION_CONFIRMED` y `CONNECTION_ERROR` son protocolo de la conexión. No se escuchan con `useSubscribeEvent`.

### Prohibido

- Abrir un `socket.io` propio en una feature, página o provider de app.
- Importar el package de auth dentro del package de eventos.
- Strings mágicos de evento fuera de `API_EVENTS`.
- Guardar en el store de eventos el resultado de un GET. Esa caché es de TanStack Query.
- Reconectar en bucle cuando el servidor rechaza la sesión.

## Notificaciones (push y bandeja)

El package de notificaciones reúne las push (Firebase Cloud Messaging) y la bandeja (la campanita). No importa auth ni rutas de una app. El access token de la API lo pone `setDefaultHeaders` de cada app; los services del package no arman `Authorization`.

El copy entra por la prop `labels` (`NotificationsLabels`). Si la app traduce, sale del namespace `notifications` de `messages/*.json`. Si no, de constantes de la feature.

### Push: registro

Hay **un solo registro** por app. Lo hace `PushNotificationsProvider`, montado dentro del client provider, con `enabled={Boolean(token)}`. Sin sesión no se pide permiso ni se llama a la API.

El token FCM lo emite el navegador (`getToken`). La API no lo genera: lo guarda o lo borra.

| Método   | Path                      | Cuándo                                                                                                                                                                  |
| -------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PUT`    | `/user-profile/fcm-token` | Body `{ token }`. Upsert del token del usuario de la sesión. Un usuario, un token: el nuevo sustituye al anterior y, si ese token era de otra cuenta, pasa a la actual. |
| `DELETE` | `/user-profile/fcm-token` | Sin body. Solo en el cierre de sesión explícito, antes de `authClient.signOut()`, mientras el access token sigue en el store.                                           |

`enabled` distingue “hay sesión” de “no hay sesión”. No sirve para montar el mismo hook en dos sitios.

Permiso del navegador, en cada montaje con sesión (recarga del documento, no cada navegación):

- `denied`: no se vuelve a preguntar y no hay `PUT`.
- `granted`: `getToken` y `PUT`.
- `default`: `Notification.requestPermission()`. El `PUT` solo sigue si el usuario acepta. Si cierra el aviso sin elegir, el permiso sigue en `default` y la siguiente recarga vuelve a preguntar.

Si Firebase no está soportado, no hay red o `getToken` falla, no se llama al `PUT`. Las claves `NEXT_PUBLIC_FIREBASE_*` viven en el entorno de la app. El service worker estático es `public/firebase-messaging-sw.js`; la config entra por la query del script, no hardcodeada.

### Registrar y escuchar

```ts
import { useRegisterPush } from "@/lib/notifications/hooks/use-register-push";

const { states, actions } = useRegisterPush({ enabled, onPayload });
```

| Campo                    | Rol                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `onPayload`              | Se llama con cada mensaje, en primer y segundo plano                                          |
| `actions.handleRegister` | `PUT` del token. Lo usa el propio hook tras el permiso; una feature no lo llama por su cuenta |

El provider de cada app es el único que monta este hook. Una feature no lo vuelve a instanciar: un segundo montaje repetiría el permiso y el `PUT`. `PushNotificationsProvider` lo compone con `useHandlePushPayload`:

```ts
const {
  actions: { handlePushPayload },
} = useHandlePushPayload();

useRegisterPush({ enabled, onPayload: handlePushPayload });
```

`handlePushPayload` convierte el mensaje con el adapter y deduplica por `messageId` durante 5 s, porque el mismo envío puede llegar por `onMessage` y por el service worker. La push avisa de un elemento nuevo, pero no trae las páginas ni el contador, así que siempre acaba en `invalidateQueries` sobre los dos:

- **Pestaña oculta** (`document.visibilityState !== "visible"`): solo invalida. No abre el Dialog ni marca como leída, porque el usuario no la está viendo. El service worker reenvía la push a todas las pestañas abiertas y cada una actualiza su badge.
- **Pestaña visible**: abre el [Dialog único](#dialog-único) con `handleOpenNotification`. Si la notificación tiene `id`, la invalidación la lanza `useMarkNotificationAsRead` cuando termina el `PATCH` (con éxito o error); invalidar a la vez que el `PATCH` podía restar dos veces del contador. Sin `id` no hay `PATCH` e invalida en el acto.

### Contrato del payload

El mensaje es un `PushPayload` (`MessagePayload` de Firebase), exportado desde `@/lib/notifications/types/notifications`. Llega igual en primer plano (`onMessage`) y en segundo plano (el service worker reenvía el mensaje a la página).

Una push trae **la misma notificación que el listado**. `toNotificationFromPush` (`@/lib/notifications/adapters/notifications`) la convierte en `NotificationDialogItem`, que es un `NotificationPresenter` con `id` opcional. `data` es un mapa `string → string`, así que el backend aplana en él los campos de `BaseNotificationPresenter` y de `NotifyMetaPresenter`:

| Campo           | Origen                                                                                                                                                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`, `body` | `payload.notification`; si faltan, `data.title` y `data.body`                                                                                                                                                                                         |
| `id`            | `data.id` (o `data.notificationId`)                                                                                                                                                                                                                   |
| `createdAt`     | `data.createdAt`; si falta, la hora de llegada                                                                                                                                                                                                        |
| `read`          | `data.read` (`"true"` / `"false"`); si falta, `false`                                                                                                                                                                                                 |
| `meta.*`        | `imgUrl`, `url`, `buttonLabel`, `deleteButtonLabel`, `allowDeleteWithoutReaded`, `operationId`, `cardLastFour`, `maxTimePending`, `timeLeft` y `lang`, aplanados en `data`. También se acepta `data.meta` como JSON; sus claves ganan a las aplanadas |
| `meta.extra`    | JSON en texto                                                                                                                                                                                                                                         |
| `meta.imgUrl`   | `data.imgUrl`; si falta, `notification.image`                                                                                                                                                                                                         |

Los booleanos `"true"` / `"false"` pasan a boolean. Sin título el adapter devuelve `null` y no se abre nada.

**Pendiente de confirmar con backend** que `data.id` es el id de la notificación en base de datos. Sin `id`, el Dialog se muestra, pero no marca como leída ni muestra el botón Eliminar.

Solo el adapter interpreta `payload.data`. El payload crudo no se copia a Zustand ni se trata como respuesta de un GET.

### Bandeja

| Método   | Path                                 | Cuándo                                                             |
| -------- | ------------------------------------ | ------------------------------------------------------------------ |
| `GET`    | `/notification?page&take&order=DESC` | Historial paginado: `notifications`, `unreadCount`, `hasNextPage`… |
| `GET`    | `/notification/count`                | `{ count }` de no leídas                                           |
| `PATCH`  | `/notification/{id}`                 | Sin body. Marca como leída                                         |
| `DELETE` | `/notification`                      | Body `{ ids }`. Borra una o varias                                 |

No hay endpoint para marcar todas como leídas.

**Fallo conocido de backend:** `GET /notification/count` responde 400 ("Debe ser de tipo bigint, recibido object"), porque la ruta `GET /notification/:id` captura `count` como id. Hasta que backend declare `count` antes de `:id`, el `queryFn` del contador, ante un 400 o un 404 (`NOTIFICATIONS_COUNT_FALLBACK_STATUSES`), pide `GET /notification?page=1&take=1` y usa su `unreadCount`. Un 401 o un 403 no entra en el fallback: sigue al `onUnauthorized` del cliente. Cuando backend lo corrija, el fallback deja de ejecutarse sin cambios en el front.

| Hook                                         | Rol                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useNotificationsCount({ enabled })`         | Key `NOTIFICATIONS_COUNT_QUERY_KEY`. Contador del badge (`badgeLabel` muestra `99+` a partir de 100). `refetchOnWindowFocus: true` y `refetchInterval` de `NOTIFICATIONS_COUNT_REFETCH_INTERVAL_MS` (60 s; TanStack no lo lanza con la pestaña oculta), para que el badge avance aunque no haya push (permiso denegado, navegador sin soporte o notificación enviada sin push)                                       |
| `useNotifications({ enabled })`              | Key `NOTIFICATIONS_QUERY_KEY`. `useInfiniteQuery` con páginas de `NOTIFICATIONS_PAGE_SIZE` (10), activo solo con el popover abierto. Cuando el servidor devuelve la página 1, el `queryFn` escribe su `unreadCount` en la caché del contador con `setCacheData`. Solo con datos del servidor: las ediciones locales de la caché no tocan el contador. `isLoadMoreError` muestra el error de "Ver más" sobre el botón |
| `useMarkNotificationAsRead()`                | `PATCH`. Pone `read: true` en las páginas (`mapInfiniteCachePages`) y resta 1 al contador, tras `cancelQueries` del contador para que un refetch en vuelo no pise la resta. Si la notificación no está en las páginas cargadas (una push), no se sabe si restar: lanza `invalidateQueries` sobre la lista y el contador. Si el `PATCH` falla, también                                                                |
| `useDeleteNotifications({ onDeleted })`      | `DELETE`. Quita los ids de las páginas y resta del contador las no leídas borradas (con el mismo `cancelQueries`). Lanza `invalidateQueries` sobre la lista: la paginación es por offset y, tras borrar, "Ver más" se saltaría elementos; con el popover abierto refetchea, cerrado queda stale. `showErrorMessage: true`                                                                                            |
| `useNotificationsInbox({ enabled, locale })` | Model del popover. `open`, selección (`Set` de ids en `useState`), vistas con `isDeletable` y `relativeDate`, borrado individual y masivo                                                                                                                                                                                                                                                                            |

La bandeja y el Dialog comparten `useDeleteNotifications`, así que la caché queda igual se borre desde donde se borre.

Una notificación con `meta.allowDeleteWithoutReaded === false` que no está leída no se puede seleccionar ni borrar.

`NotificationsBell` no renderiza el Dialog. La campanita se monta en el header de la app, con sesión.

### Dialog único

Hay **un solo Dialog de notificación por app**. Se abre al pulsar un elemento de la bandeja y al llegar una push, y en los dos casos se comporta igual: muestra el detalle, marca la notificación como leída, permite eliminarla y ofrece el botón de acción hacia `meta.url`.

- Se monta una vez en el layout, fuera del popover.
- La notificación abierta vive en `notification-dialog.store.ts` (`open` y `notification`). Es estado de UI, no caché de GET; la lista y el contador siguen solo en TanStack Query.
- `useOpenNotification().actions.handleOpenNotification(notification)` es el **único** punto de entrada. Guarda la notificación en el store y, si no está leída y tiene `id`, lanza `useMarkNotificationAsRead`.
- `useNotificationDialog({ locale, onNavigate })` es el Model del Dialog. El botón Eliminar usa `meta.deleteButtonLabel` o, si no viene, el de `labels`; no aparece sin `id` y queda deshabilitado si la notificación no se puede borrar. El botón de acción usa `meta.buttonLabel` y solo aparece si `meta.url` es válida.
- `meta.url` y `meta.imgUrl` pasan por `toSafeNotificationUrl`: se resuelven contra el origen actual y solo se aceptan `http:` y `https:` (`NOTIFICATION_URL_PROTOCOLS`). Un `javascript:`, `data:` o una URL que no parsea no muestra botón ni imagen. La imagen reserva `aspect-video` para no mover el contenido al cargar y va con `referrerPolicy="no-referrer"`.
- `onNavigate(url: URL)` lo pone la app y recibe la URL ya validada. Si la URL lleva prefijo de locale, una dirección del mismo origen usa el router que lo respeta, y una externa se abre en otra pestaña con `noopener,noreferrer`. Sin prefijo de locale, `useRouter` de `next/navigation`.

```tsx
import { NotificationDialog } from "@/lib/notifications/components/notification-dialog";

<NotificationDialog labels={labels.dialog} locale={locale} onNavigate={handleNavigate} />;
```

### Quitar el token al cerrar sesión

El cierre de sesión solo conoce la baja. No comparte hook con el registro.

```ts
import { useUnregisterPush } from "@/lib/notifications/hooks/use-unregister-push";

const {
  actions: { handleUnregister },
} = useUnregisterPush();

const handleSignOut = async () => {
  await handleUnregister();
  await authClient.signOut();
};
```

`handleUnregister` hace el `DELETE` y, si falla, lo registra con `console.error` sin relanzarlo: el cierre de sesión y la navegación siguen. Va **antes** de `signOut` y de limpiar la sesión, para que el fetcher todavía adjunte el access token.

Si la sesión ya no existe (`handleUnauthorized` de los client providers), no se llama al `DELETE`. La API borra el FCM token cuando ese access token ya no está en su base de datos.

### Prohibido

- Montar `useRegisterPush` fuera de `PushNotificationsProvider`.
- Montar `useUnregisterPush` para escuchar mensajes, o `useRegisterPush` para cerrar sesión.
- Llamar a `deleteFcmToken` desde `handleUnauthorized` o cuando la sesión ya se limpió.
- Pasar `Authorization` a mano en los services del paquete.
- Importar `firebase/messaging` o registrar otro service worker de messaging desde una feature.
- Guardar el payload crudo de la push en Zustand o interpretarlo como recurso HTTP. Lo que sí vive en `notification-dialog.store` es la notificación ya convertida por el adapter, como estado de UI del Dialog.
- Leer `payload.data` fuera de `toNotificationFromPush`.
- Abrir o pintar `meta.url` / `meta.imgUrl` sin pasar por `toSafeNotificationUrl`.
- Montar un segundo `NotificationDialog`, o abrir el Dialog sin pasar por `handleOpenNotification`.
- Copiar el listado o el contador de notificaciones a Zustand: son caché de TanStack Query.

## Service API responses (REST)

Tipado **obligatorio** de las respuestas de servicios HTTP de dominio (profile, orders, etc.). Importar desde `@/lib/query/api-response`. **No aplica** a servicios de Better Auth (`authClient`, `auth.api`, OTP, sesión).

### Tipos base

| Tipo                        | Rol                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `BaseApiResponse<TData>`    | Cuerpo de negocio: `data`, `message`, `errors`, `errorsDetails?`, `technicalErrors?` |
| `AdditionalBaseResponse<T>` | Envelope HTTP: `statusCode`, `success`, intersectado con `T`                         |
| `ApiResponse<TData>`        | Atajo: `AdditionalBaseResponse<BaseApiResponse<TData>>`                              |

Cada operación declara un **alias** de respuesta, no un objeto inline:

```ts
import type { AdditionalBaseResponse, BaseApiResponse } from "@/lib/query/api-response";

export type GetUserProfileResponse = AdditionalBaseResponse<BaseApiResponse<ProfileUserPresenter | null>>;
```

**Prohibido** `Promise<{ data: …; message: string; errors: string[] }>` en la firma del service.

### Errores de API (`errors` vs `message`)

Obligatorio en la app y en los packages compartidos que consuman la API REST de dominio.

Cuerpo típico de error:

```json
{
  "data": {},
  "message": "Bad request",
  "statusCode": 400,
  "errors": [
    "No es posible desactivar un elemento con estado DRAFT, solo se permite la operación cuando el elemento tiene estado ACTIVE"
  ]
}
```

| Campo        | Qué es                                                                                      | Qué no es                                                                         |
| ------------ | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `message`    | Nombre técnico del error ligado al `statusCode` (p. ej. `"Bad request"`, `"Unauthorized"`). | Copy para el usuario. **Prohibido** mostrarlo en toasts, diálogos o `FieldError`. |
| `errors`     | `string[]` con el mensaje o los mensajes de negocio. Siempre un array (uno o varios ítems). | —                                                                                 |
| `statusCode` | Código HTTP.                                                                                | Copy para el usuario.                                                             |

**Toasts de error** (`showErrorMessage: true` o `toast.add` de un error de API):

- Tomar el texto de **`errors`**, nunca de `message`.
- Mostrarlo como **lista** (`<ul>` / `<li>`), aunque haya un solo ítem.
- Si `errors` viene vacío, usar un fallback genérico (`"Error inesperado"`), no `message`.

`useMutation` de `@/lib/query` extrae `errors` desde `RequestError`. **Prohibido** `toast.add({ title: error.message })` o `response.message` para errores REST de dominio.

Better Auth (`authClient`, OTP, sesión) queda fuera de este contrato.

### Presenter vs Dto (parámetros y `data`)

| Sufijo       | Qué es                                            | Ejemplo                                 |
| ------------ | ------------------------------------------------- | --------------------------------------- |
| `*Presenter` | Shape de `data` / modelo de UI que sale de la API | `ProfileUserPresenter`                  |
| `*Dto`       | Body (o query) que el service envía al backend    | `ProfileUserDto`, `ProfilePatchUserDto` |

El service recibe un Dto y devuelve `AdditionalBaseResponse<BaseApiResponse<Presenter>>` (o el alias de la operación):

```ts
export async function createUserProfile(dto: ProfileUserDto): Promise<GetUserProfileResponse> {
  return request.post<GetUserProfileResponse>("/user-profile", dto);
}
```

- No mezclar Presenter y Dto: el form/UI mapea Presenter → Dto antes de llamar al service.
- Un Dto de PATCH suele ser `Partial<CreateDto>` cuando el backend acepta campos opcionales.
- El body sigue el contrato (Swagger): **JSON** por defecto. `FormData` solo si la operación es multipart (p. ej. imágenes de producto). **Prohibido** mandar create/update de entidad como `FormData` cuando el API espera JSON.
- Better Auth queda fuera: usar los tipos de `authClient.$Infer` / plugins, no `ApiResponse`.

## Client routes (`client.routes.ts`)

Toda la configuración de **rutas de cliente** de una app vive en **`src/shared/routes/`** de esa app. No se definen paths de UI en packages compartidos ni como strings sueltos repartidos por features.

### Ubicación (obligatoria)

El fichero canónico es `src/shared/routes/client.routes.ts`, reexportado desde `src/shared/routes/index.ts` (`export * from "./client.routes"`).

Cada app tiene **el suyo**: las rutas de una app no tienen por qué coincidir con las de otra.

Import típico:

```ts
import { ClientRoutes, protectedRoutes, QueryParams } from "@/shared/routes";
```

### Qué debe vivir ahí

Todo lo relacionado con navegación / URL de esa app:

| Contenido                      | Ejemplo                                  | Uso                                 |
| ------------------------------ | ---------------------------------------- | ----------------------------------- |
| Mapa de rutas (`ClientRoutes`) | `Login: "/login"`, `Profile: "/profile"` | Links, redirects, `router.push`     |
| Rutas protegidas               | `protectedRoutes`                        | Proxy / middlewares de auth         |
| Rutas públicas (si aplica)     | `publicRoutes`                           | Middlewares, guards, SEO            |
| Query params                   | `QueryParams` / enum                     | `searchParams`, deep links, filtros |

**Prohibido:**

- Hardcodear paths (`"/login"`, `"/profile"`) fuera de `client.routes.ts`.
- Duplicar listas de rutas protegidas/públicas en middlewares o packages.
- Definir query param keys como strings mágicos en features (`"redirectUrl"`) en lugar de `QueryParams`.

### Forma del fichero

Patrón alineado al proyecto (objeto `as const` + listas derivadas + query params):

```ts
export const ClientRoutes = {
  Home: "/",
  Login: "/login",
  Profile: "/profile",
} as const;

export type ClientRoutes = (typeof ClientRoutes)[keyof typeof ClientRoutes];

export const protectedRoutes = [ClientRoutes.Profile] as const;

export type ProtectedRoutes = (typeof protectedRoutes)[number];

// Opcional: rutas accesibles sin sesión
export const publicRoutes = [ClientRoutes.Home, ClientRoutes.Login] as const;

export type PublicRoutes = (typeof publicRoutes)[number];

// Query params de la app (mismo fichero)
export const QueryParams = {
  RedirectUrl: "redirectUrl",
  Tab: "tab",
} as const;

// Alternativa aceptada: enum
// export enum QueryParams {
//   REDIRECT_URL = "redirectUrl",
//   TAB = "tab",
// }
```

Los middlewares / proxy de cada app consumen estas constantes (p. ej. `ClientRoutes.Login`, `protectedRoutes`), no paths literales.

## API routes (`api.routes.ts`)

Toda la configuración de **rutas HTTP de servicios** (REST del backend de dominio) de una app vive en **`src/shared/routes/api.routes.ts`** de esa app. Mismo patrón que `ClientRoutes`: objeto `as const` + tipo derivado.

### Ubicación (obligatoria)

El fichero canónico es `src/shared/routes/api.routes.ts`, reexportado desde `src/shared/routes/index.ts` (`export * from "./api.routes"`).

Cada app tiene **el suyo**. Importar desde `@/shared/routes`, nunca paths literales en `*.service.ts`.

```ts
import { ApiRoutes } from "@/shared/routes";

export async function createUserProfile(dto: ProfileUserDto): Promise<GetUserProfileResponse> {
  return request.post<GetUserProfileResponse>(ApiRoutes.UserProfile, dto);
}
```

### Forma del fichero

```ts
export const ApiRoutes = {
  UserProfile: "/user-profile",
  UserProfileDefaultLang: "/user-profile/default-lang",
  ServicePointById: "/service-point/{id}",
} as const;

export type ApiRoutes = (typeof ApiRoutes)[keyof typeof ApiRoutes];
```

- Keys en PascalCase; el path es el del backend (p. ej. `"/user-profile"`).
- Un path por operación de recurso. Si un recurso tiene subrutas, cada una es una key (`UserProfile`, `UserProfileDefaultLang`).
- **Params de path:** el valor dinámico vive en la constante como placeholder (`{id}`, `{countryId}`). El service resuelve con `.replace()`. **Prohibido** interpolar a mano (`\`${ApiRoutes.ServicePoint}/${id}\``).

```ts
const url = ApiRoutes.ServicePointById.replace("{id}", String(id));
return request.patch<UpdateServicePointResponse>(url, dto);
```

Query params (`countryId`, `page`, `take`) van en `request.get(url, { params })`, no en el path.

**Prohibido:**

- Hardcodear paths de API (`"/user-profile"`) en services, hooks o fetchers de feature.
- Definir `ApiRoutes` en packages compartidos.
- Meter endpoints de Better Auth aquí. Esos van por `authClient` / `auth.api`, no por el fetcher REST de dominio.

## Proxy y middlewares (stack composable)

En Next.js (App Router) el entrypoint de la app es **`src/proxy.ts`** (antes “middleware”). La lógica **no** se amontona ahí: se separa en factories por responsabilidad y se **componen** en un stack (`auth → role → intl → default`, y solo los que la app necesite).

### Ubicación (obligatoria)

El entrypoint es `src/proxy.ts`. Los middlewares viven en `src/shared/middlewares/`.

Ficheros típicos:

```
src/
  proxy.ts                          # stack + defaultMiddleware + config.matcher
  shared/
    middlewares/
      types.ts                      # MiddlewareFactory
      auth-middleware.ts            # sesión / redirects
      intl-middleware.ts            # solo si la app traduce (next-intl)
    utils/
      proxy.utils.ts                # helpers de path/locale usados por middlewares
```

Cada middleware: **un fichero**, nombre `*-middleware.ts`, **una responsabilidad**.

### Tipo `MiddlewareFactory`

```ts
import type { NextProxy } from "next/server";

export type MiddlewareFactory = (middleware: NextProxy) => NextProxy;
```

Una factory recibe el `next` del stack y devuelve un `NextProxy` que:

1. Ejecuta su lógica (auth, i18n, roles, …).
2. Hace **early return** (redirect / rewrite / response) si aplica.
3. Si no, llama `next(request, event)` para continuar la cadena.

### Composición en `proxy.ts`

El **más externo** corre primero. El **más interno** (`defaultMiddleware`) es el fallback que sigue la request.

Con auth e i18n, el más externo es auth:

```ts
export function defaultMiddleware(request: NextRequest) {
  const forwardedRequestHeaders = new Headers(request.headers);
  return NextResponse.next({
    request: { headers: forwardedRequestHeaders },
  });
}

export default authMiddleware(intlMiddleware(defaultMiddleware));
```

Sin i18n, el stack es `authMiddleware(defaultMiddleware)`.

Orden de evaluación del ejemplo: `auth` → `intl` → `default`.

### Responsabilidades actuales

| Middleware          | Cuándo   | Responsabilidad                                                                                                   |
| ------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `auth-middleware`   | Siempre  | Cookie de sesión; login+sesión → home; ruta protegida sin sesión → login. Usa `ClientRoutes` / `protectedRoutes`. |
| `intl-middleware`   | Con i18n | Delegar en `next-intl` (`createI18nMiddleware(routing)`).                                                         |
| `defaultMiddleware` | Siempre  | Definido en `proxy.ts`: reenvía headers y `NextResponse.next`.                                                    |

Helpers compartidos de path y locale: `shared/utils/proxy.utils.ts` (p. ej. `pathnameWithoutLocale`, `isProtectedPath`, `buildUrlWithLocale`).

### Cómo añadir un middleware nuevo

1. Crear `src/shared/middlewares/<name>-middleware.ts` tipado como `MiddlewareFactory`.
2. Usar rutas solo desde `@/shared/routes` (ver [Client routes](#client-routes-clientroutests)).
3. Encadenarlo en `proxy.ts` en el orden correcto (lo que debe cortar antes va más afuera).
4. No meter lógica de dominio ajena en `proxy.ts` ni mezclar auth + i18n en el mismo fichero.

### Prohibido

- Lógica de auth/i18n/roles inline en `proxy.ts` más allá del stack y `defaultMiddleware`.
- Middlewares que hardcodeen paths en lugar de `ClientRoutes` / `protectedRoutes`.
- Un solo “god middleware” con todas las responsabilidades.
- Copiar el stack de otra app cuando el comportamiento es distinto (p. ej. una traduce y la otra no).

## Git: ramas (git-flow) y commits (Conventional Commits)

Los **nombres de rama**, los **mensajes de commit** y el **título y la descripción del MR** se escriben **siempre en inglés**. Aplica al slug tras el prefijo git-flow (`feature/order-checkout`), a la descripción del Conventional Commit (`feat(orders): add order checkout`), al título del MR (`Add order checkout`) y a los bullets de `## Summary`. La **conversación** con el usuario (borrador, pregunta de confirmación) sigue en español.

### Ramas — solo prefijos git-flow

Las ramas se crean con **git-flow**. Prefijos permitidos (y ningún otro):

| Prefijo     | Uso                                                                                    |
| ----------- | -------------------------------------------------------------------------------------- |
| `feature/*` | Nueva funcionalidad, scaffolding, docs de producto/arquitectura, refactors no urgentes |
| `fix/*`     | Corrección de bugs fuera de un hotfix de producción                                    |
| `release/*` | Preparación de un release                                                              |
| `hotfix/*`  | Parche urgente sobre producción                                                        |

**Prohibido** usar prefijos de Conventional Commits como nombre de rama (`chore/`, `docs/`, `refactor/`, etc.). Esos tipos van en el **mensaje del commit**, no en el nombre de la rama.

Ejemplos válidos:

- `feature/src-structure-auth-and-design-docs`
- `fix/login-otp-validation`
- `release/1.2.0`
- `hotfix/auth-token-refresh`

Ejemplos inválidos:

- `chore/update-deps`
- `docs/feature-structure`

### Commits — Conventional Commits

Los mensajes de commit usan **Conventional Commits**:

```
<type>(<optional-scope>): <description>
```

Tipos habituales: `feat`, `fix`, `docs`, `refactor`, `chore`, `test`, `ci`, `perf`, `style`.

Ejemplos:

- `feat(auth): add login form model and presenter`
- `fix(auth): correct otp timer restart`
- `docs: clarify feature folder naming`
- `chore: align shared package dependencies`

El `type` del commit (`chore`, `docs`, …) **no** se usa como prefijo de rama.

### Merge Requests (GitLab)

Al crear un MR (UI o `glab`):

- **Idioma:** título y descripción (`## Summary` y sus bullets) **siempre en inglés**. El título va en imperativo y sentence case, sin prefijo de tipo (`Add order checkout`, no `feat(orders): …` ni el slug de la rama). La conversación con el usuario sigue en español.
- **Rama destino por defecto:** `develop`. En la UI, el target es `develop`. Con `glab mr create` pasar `--target-branch develop`, salvo que el usuario indique `staging` o `main`.
- El label de entorno debe coincidir con la rama destino: exactamente uno de `develop` | `staging` | `main`.
- **Delete source branch** debe quedar **deshabilitado** por defecto. No marcar el checkbox en la UI ni pasar `--remove-source-branch` / `--delete-source-branch` en `glab mr create`.
- **Squash commits** debe quedar **siempre marcado**. En la UI, el checkbox _Squash commits_ va activado. Con `glab mr create` pasar `--squash-before-merge=true`.
- La rama fuente se conserva tras el merge salvo que el autor o el revisor decidan borrarla de forma explícita después.

### Versión de la app (obligatoria en el commit y en el MR)

Cada app lleva su versión en su `package.json`. Formato: `major.minor.yyyyMMdd`. El script de esa app sube el `minor` y pone la fecha `yyyyMMdd`.

Si el cambio toca una app (o un package compartido que esa app consume y se entrega por ese MR), **hay que actualizar la versión de esa app en el mismo flujo de commits**, no después del merge ni solo en local. Un package que solo consume una app solo dispara el bump de esa app. Un package que consumen las dos dispara el bump de las dos.

- **Siempre** bump al hacer el commit o los commits de la rama. El `package.json` versionado forma parte del trabajo, no es un paso opcional posterior.
- **Un solo commit** en la rama: el bump va **en ese mismo commit**.
- **Varios commits** en la rama: el bump va en un **commit aparte al final**, y ese commit **tiene que subirse** a la rama remota (`git push`) para que quede dentro del MR.
- **Prohibido** crear o dejar un MR sin el bump ya commiteado **y pusheado** de cada app afectada. Un bump solo local no cuenta.
- **Prohibido** mergear a `develop` / `staging` / `main` un MR cuya diff no incluya el cambio de versión de cada app afectada.

## Internationalization (next-intl)

- El locale de la request se resuelve **una vez** en `src/i18n/request.ts` con `next/root-params` (`rootParams.locale()`), no en cada page/layout.
- **Prohibido** `setRequestLocale` de `next-intl/server`. Está deprecated; migrar a [`next/root-params`](https://next-intl.dev/blog/nextjs-root-params).
- `generateStaticParams` sigue siendo obligatorio para el segmento `[locale]`.
- **Message keys must use lowerCamelCase (lowerFirst):**
  - Namespaces and nested keys in `src/messages/*.json` use lower camel case: `homePage`, `emailPlaceholder`, `confirmPasswordPlaceholder`.
  - **Prohibido** PascalCase / UpperCamelCase en keys (`HomePage`, `EmailPlaceholder`).
  - El namespace pasado a `getTranslations` / `useTranslations` debe coincidir exactamente con la key del JSON (`getTranslations("homePage")`).
  - _Why_: Consistencia con propiedades JS/TS y evitar mezclar estilos de naming en el catálogo de traducciones.
- Los **valores** de `src/messages/*.json` (el texto que ve el usuario) siguen [Copy de producto](#copy-de-producto-ui): español formal, usted. Las **keys** no se traducen ni se reformulan.

Ejemplo:

```json
{
  "homePage": {
    "title": "Home",
    "subtitle": "…",
    "emailPlaceholder": "Email",
    "cta": "…"
  }
}
```

## Additional Suggestions

1. **Avoid Overengineering Custom Hooks:**
   - Ensure that hooks remain focused on a single responsibility (e.g., fetching, managing a form state). Don't cram too much business logic into one hook.

2. **Documentation and Code Comments:**
   - Follow [Source language](#source-language): comments are always English. Product UI follows [Copy de producto](#copy-de-producto-ui) (Spanish, formal usted).
   - Regularly add comments and documentation to describe complex logic, especially in custom hooks or Zustand stores. This will help maintain code readability and make the project more accessible to other team members.

#### Subcarpetas por dominio en App Router (obligatorio)

En `_components/` y `_hooks/` colocados junto a una ruta, si hay **más de 2** ficheros del mismo dominio, agruparlos en una subcarpeta kebab-case. Mejora la legibilidad cuando una página mezcla varios flujos (listado vs formulario, tabs, etc.).

- El **shell** de la página (container, fallback, not-found) se queda en la raíz de `_components/` / `_hooks/`.
- El mismo criterio aplica a los hooks asociados: `_hooks/<dominio>/`.
- Ficheros compartidos entre varios dominios o rutas (p. ej. un icono usado en varias páginas) se quedan en la raíz, no dentro de un dominio.
- **Prohibido** crear una carpeta para 1 o 2 ficheros (micro-carpetas).
- **Prohibido** envolver todos los ficheros de la ruta en una subcarpeta con el mismo nombre que la ruta (`currencies/_components/currencies/`).

Ejemplos: `face-values/`, `providers/`, `fulfillment-routes/`, `product-form/`, `list/`.
