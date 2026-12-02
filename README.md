# Combat Fight 🥊🔥

Página web de **Combat Fight** hecha con **Next.js 15 + Supabase**.

## Roles

| Rol | Qué puede hacer |
|---|---|
| **Visitante (sin cuenta)** | Ver todo: campeones, peleadores, perfiles, eventos, carteleras, rankings y pronósticos. |
| **Usuario registrado** | Lo mismo + seguir peleadores ("Mis peleadores"), hacer pronósticos y competir en la tabla de líderes, y votar la pelea de la noche. |
| **Administrador** | Todo lo anterior + subir/editar/eliminar peleadores (con foto), programar eventos, programar peleas, registrar resultados y dar o quitar el rol de admin a otros usuarios. |

Cualquiera puede ver el contenido público. Quien se registra queda como **usuario**.

## Secciones

- **Inicio**: próximo evento con cuenta regresiva y la pelea estelar, campeones por división (como la página de UFC) y próximos eventos.
- **Peleadores**: buscador por nombre o apodo, filtro por división y filtros rápidos (campeones, rankeados, activos).
- **Perfil del peleador**: récord, métodos de victoria, ficha física, próxima pelea, historial y redes.
- **Eventos**: próximos y pasados, y la cartelera de cada uno (estelar y preliminares, con resultados).
- **Rankings**: campeón y del #1 al #15 por división.
- **Panel admin** (`/admin`): resumen, peleadores, eventos y peleas, usuarios.

## Cómo ponerla a funcionar

### 1. Crear el proyecto en Supabase
1. Entra a https://supabase.com y crea un proyecto nuevo.
2. Ve a **SQL Editor → New query**, pega todo el contenido de `supabase/schema.sql` y dale **Run**.
   Luego, en otra pestaña, haz lo mismo con `supabase/migracion-2-fans.sql`.
   Esto crea las tablas, la seguridad (RLS), los roles y el bucket `imagenes` para las fotos.
3. (Opcional, para pruebas) En **Authentication → Sign In / Providers → Email** puedes desactivar
   "Confirm email" para que las cuentas queden activas sin confirmar el correo.

### 2. Configurar la app
```bash
npm install
cp .env.example .env.local
```
Llena `.env.local` con los datos de **Project Settings → API** de Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 3. Ejecutar
```bash
npm run dev
```
Abre http://localhost:3000

### 4. Volverte administrador
1. Regístrate en la app (botón **Ingresar → Regístrate**).
2. En Supabase → SQL Editor ejecuta (con tu correo):
```sql
update public.profiles set rol = 'admin' where email = 'tucorreo@gmail.com';
```
3. Recarga la página: aparecerá el botón **Panel**. Desde **Panel → Usuarios** puedes nombrar más administradores sin usar SQL.

## Flujo del administrador
1. **Panel → Peleadores → Subir peleador**: nombre, apodo, división, foto, récord (G-P-E), métodos de victoria, físico, origen, redes, biografía, campeón y ranking.
   - Si marcas a alguien como campeón, el campeón anterior de esa división deja de serlo automáticamente.
   - Si le das un puesto del ranking que ya tenía otro, el otro queda sin número.
2. **Panel → Eventos y peleas → Programar evento**: nombre, fecha y hora (Colombia), lugar, ciudad, descripción y póster.
3. Dentro del evento → **Programar pelea**: división, esquina roja, esquina azul, estelar o preliminar, rounds, orden y si es por el título.
4. Cuando termine la pelea → **Editar / resultado**: ganador, método, round y tiempo.
   El récord del peleador se actualiza a mano en su ficha.

## Publicarla (Vercel)
1. Sube el proyecto a GitHub.
2. En https://vercel.com importa el repositorio.
3. Agrega las dos variables de entorno (`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Deploy.

## Estructura
```
app/
  page.tsx                 Inicio
  peleadores/              Listado y perfil
  eventos/                 Listado y cartelera
  rankings/                Rankings por división
  login/  registro/        Cuenta
  admin/                   Panel (solo admin) + acciones.ts (guardar/eliminar)
components/                Tarjetas, encabezado, formularios del admin
lib/                       Supabase, tipos, divisiones, utilidades
supabase/schema.sql        Base de datos completa
public/logo.png            Logo
```
