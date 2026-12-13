# PetCare Web · Módulo 1: Autenticación con Clerk

MVP web de PetCare (React 19 + TypeScript + Vite) con POO. Este módulo implementa **RQF 01 / HU 01 / RQNF 03**: registro e inicio de sesión de usuarios con Clerk (correo + contraseña y Google), verificación de correo y recuperación de contraseña.

## Puesta en marcha

```bash
nvm use            # Node 22+ (ver .nvmrc); Vitest/jsdom no corren en Node 20
npm install
cp .env.example .env        # pega tu VITE_CLERK_PUBLISHABLE_KEY
npm run dev                 # http://localhost:5173
npm test                    # 74 pruebas (Vitest + Testing Library)
npm run coverage            # reporte de cobertura
npm run build               # typecheck + build de producción
```

### Configuración en el Dashboard de Clerk

1. **User & Authentication → Email, phone, username**: activar *Email address* (verificación por **Email verification code**) y *Password*. Desactivar *Username* y *Phone* (el formulario no los pide; si se exigen, Clerk responde `missing_requirements`).
2. **User & Authentication → Social connections**: activar **Google**.
3. **Personal information**: activar *First and last name*.
4. **Paths / Allowed redirect URLs**: añadir `http://localhost:5173/sso-callback` (y el dominio de producción).

## Arquitectura (`src/`)

```
src/
├── types/        Entidades y contratos: AuthUser, PersonName, Pet, Money, VeterinarySearch,
│                 FoodCatalog, ShoppingCart, MonthCalendar, auth/catalog/pet/reminder.types, env.d.ts
├── services/     ClerkAuthService, AuthError, AuthValidator, ClerkUserMapper, ApiClient,
│                 LocalStorageRepository<T>, PetService, ReminderService, TransportService,
│                 LocalCatalogApi + catalogData (datos del prototipo; se cambia por la API FastAPI)
├── hooks/        useAuth, useAuthService (rutas), useCurrentUser, useAsyncAction, useCatalog,
│                 useVeterinarySearch, useFoodCatalog, useTransport, useReminders, usePets
├── components/   Acceso: AuthLayout, AuthScene, LoginForm, RegisterForm,
│                 VerifyEmailForm, ForgotPasswordForm, PetForm, StatusScreen
│                 Interno: InternalLayout, AppHeader, ServiceTabs, VeterinariesView (+Filters/Card),
│                 FoodView (+Filters/Card/CartButton), TransportView (+Card), RemindersView
│                 (+Calendar/Card/Form). Base: Button, TextField, TextAreaField, FormAlert,
│                 BrandLogo, ImageSlot, HomeIconLink, ProtectedRoute, PublicOnlyRoute (+ *.test.tsx)
├── styles/       global.css (styles.css del prototipo + extensiones React), tokens.ts, assets.ts (rutas de imágenes)
├── test/         setup.ts + App.flow.test.tsx (integración del user flow)
├── App.tsx       rutas y orquestación hooks ⇄ componentes
└── main.tsx      ClerkProvider + BrowserRouter
```

Imágenes: van en `public/img/`. Ver [docs/GUIA-IMAGENES.md](docs/GUIA-IMAGENES.md) (archivo y línea de cada una).

### Decisiones POO

| Decisión | Patrón | Por qué |
|---|---|---|
| `IAuthService` en `types/`, `ClerkAuthService` en `services/` | Puerto/Adaptador, inversión de dependencias | La UI depende del contrato, no de Clerk. Cambiar de proveedor o usar un doble en pruebas no toca componentes. |
| `ClerkAuthService` recibe la instancia de Clerk por constructor | Inyección de dependencias | Se prueba con un objeto falso, sin red. |
| Campos privados `#clerk`, `#props` | Encapsulamiento | Nadie fuera de la clase puede manipular el SDK ni mutar la entidad. |
| `AuthUser` inmutable con reglas (`displayName`, `isProvider()`) | Entidad de dominio | Las reglas de negocio no viven en JSX. |
| `AuthError.from()` | Traducción de errores | Mensajes de negocio en español, independientes de los códigos de Clerk. |
| `#run()` común | Template method | Verificación de carga y manejo de errores en un solo lugar. |
| `ApiClient` con `TokenProvider` | Composición | Adjunta el JWT de Clerk a cada llamada al backend FastAPI de los próximos módulos. |

### Flujo de navegación (User Flow)

```
/login ──(credenciales | Google)──► /  (Home: Veterinarias)
  │ ├─► /registro ──► /registro/verificar ──► /mascota ──► /registro-exitoso ──► /
  │ └─► /recuperar (correo → código + nueva clave) ──► /contrasena-guardada ──► /
  │
  Home (pestañas): /  Veterinarias · /alimento · /transporte · /calendario (Recordatorios)
  /calendario ──(guardar recordatorio)──► /historial-guardado ──► /calendario
  └── rutas privadas sin sesión redirigen a /login y recuerdan el origen
```

## Seguridad y trade-offs

- **Sin roles en el registro**: la historia de usuario no incluye la elección propietario/prestador, así que se retiró. El teléfono se guarda en `unsafeMetadata` (lo escribe el cliente); no usar `unsafeMetadata` para autorizar en el backend.
- Formularios personalizados en vez de los componentes prebuilt de Clerk, para respetar el prototipo y la guía de estilos. Costo: más código propio (cubierto con pruebas). Se incluye `#clerk-captcha` para la protección anti-bots.
- Si la cuenta tiene 2FA, el flujo devuelve `missing_requirements` (fuera de alcance del MVP).
- La paleta usa el **Manual de Marca** (verde azulado `#2A9D8F`), no el amarillo `#FFC107` del UI Kit de la Actividad 2, por ser el documento de marca más reciente. Para volver al amarillo, cambia `styles/tokens.ts` y `global.css`.
