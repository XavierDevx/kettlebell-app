# Normas del Proyecto — kettlebell-app

Estas reglas son obligatorias para cualquier agente que trabaje en este repositorio.

## 1. Stack Tecnológico

- **Frontend (Obligatorio):** Next.js (App Router) + TypeScript + Tailwind CSS.
- **Backend y Base de Datos (Flexible según requerimientos):** Se definirá conforme a las necesidades de la aplicación (por ejemplo, Next.js Route Handlers / Server Actions, Supabase o FastAPI + PostgreSQL). Toda decisión de backend debe documentarse y acordarse antes de implementarse, respetando separación de capas, seguridad y escalabilidad.

## 2. Tipado Estricto y Calidad de Código

- **TypeScript estricto:** Mantener `"strict": true` en `tsconfig.json`. Está prohibido usar `any` (o supresiones de tipos como `@ts-ignore`) salvo justificación explícita documentada.
- **Validación en fronteras:** Validar y tipar toda entrada externa (formularios, parámetros de ruta, payloads de API, respuestas de servicios y variables de entorno) con esquemas explícitos (p. ej. Zod).
- **Arquitectura limpia:**
  - Mantener componentes y funciones pequeños, cohesivos y sin lógica duplicada.
  - Separar claramente lógica de dominio, acceso a datos y capa de presentación (Server vs. Client Components en App Router).
  - Diseñar contratos de API orientados a recursos, con códigos HTTP semánticos, manejo uniforme de errores y paginación/validación consistente.

## 3. Estándares de UI/UX y Accesibilidad

- **Diseño intencional:** Apoyarse en las skills de diseño del proyecto (`ui-ux-pro-max`, `frontend-design`) para mantener consistencia visual, jerarquía tipográfica clara y tokens de color coherentes.
- **Accesibilidad y Responsive:**
  - Garantizar diseño responsive (mobile-first) y estados completos de interfaz (carga, vacío, error y éxito).
  - Usar HTML semántico, etiquetas accesibles (`aria-*` cuando corresponda), contraste adecuado y navegación completa por teclado con foco visible.

## 4. Skills del Proyecto

Antes de diseñar interfaces, arquitectura o endpoints, consultar las skills locales en `.agents/skills/`:
- `ui-ux-pro-max` y `frontend-design` para diseño visual, sistema de diseño y componentes UI.
- `backend-architect` para modelado de datos, límites de servicio y resiliencia.
- `api-design-principles` para contratos REST/API, versionado y manejo de errores.

## 5. Validación Obligatoria Antes de Finalizar

Ninguna tarea puede darse por terminada sin verificar los cambios tras la última edición:
1. **Tipado:** Ejecutar verificación de tipos (`npx tsc --noEmit` o script equivalente) sin errores.
2. **Lint y formato:** Ejecutar el linter del proyecto (`npm run lint`) sin errores.
3. **Pruebas y compilación:** Ejecutar las pruebas relevantes (unitarias/integración/componentes) y comprobar que el build (`npm run build`) pase cuando se modifiquen rutas, configuración o componentes clave.
4. **Verificación funcional/visual:** Confirmar el comportamiento esperado de los componentes modificados (incluyendo estados responsive y de error) y reportar únicamente resultados comprobados directamente.
