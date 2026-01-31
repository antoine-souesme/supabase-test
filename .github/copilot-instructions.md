# Copilot Instructions - Supabase Test

## Architecture Overview

Application React + TypeScript + Vite avec intégration Supabase pour l'authentification et la gestion de données. Structure feature-based organisée par domaines métier.

**Stack technique:**
- React 19.2 avec TypeScript strict
- Vite 7 pour le bundling et HMR
- Tailwind CSS 4 avec plugin Vite natif
- Supabase JS SDK 2.93 pour backend-as-a-service
- ESLint flat config avec typescript-eslint

## Project Structure

```
src/
├── features/           # Organisation par feature
│   ├── auth/          # Authentification Supabase
│   │   └── components/
│   └── books/         # Domain features
│       └── components/
├── utils/             # Shared utilities
│   └── supabase.ts    # Client Supabase singleton
├── App.tsx            # Root component
├── main.tsx           # Entry point
└── index.css          # Global styles (Tailwind)
```

## Supabase Integration

**Client Configuration** ([src/utils/supabase.ts](../src/utils/supabase.ts)):
- Client singleton initialisé avec variables d'environnement Vite
- Exporter `supabase` par défaut, importer via chemin relatif (ex: `../../../utils/supabase`)
- Variables requises: `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
- Stocker les clés dans `.env.local` (ignoré par git)

**Patterns d'authentification:**
```typescript
// Connexion avec destructuration de réponse Supabase
const { data, error } = await supabase.auth.signInWithPassword({ email, password });

// Gestion erreurs: toujours vérifier `error` avant d'utiliser `data`
if (error) throw error;
if (data.user) { /* success logic */ }
```

Voir [LoginForm.tsx](../src/features/auth/components/LoginForm.tsx) pour référence complète.

## Development Workflows

**Scripts disponibles:**
- `npm run dev` - Serveur de développement Vite (HMR actif)
- `npm run build` - Compilation TypeScript + build Vite production
- `npm run lint` - ESLint sur tous les fichiers
- `npm run preview` - Preview du build de production

**TypeScript Configuration:**
- Mode strict activé (`strict: true`)
- `noUnusedLocals` et `noUnusedParameters` enforced
- JSX transform: `react-jsx` (pas de `React` import nécessaire)
- Module resolution: `bundler` (Vite-specific)
- Fichiers `.tsx` pour composants React avec JSX

## Coding Conventions

**File Organization:**
- Composants React: extension `.tsx`, pas `.ts`
- Un export par défaut par fichier composant
- Interfaces props nommées `{ComponentName}Props`
- Features organisées dans `src/features/{domain}/components/`

**Component Patterns:**
```typescript
// Interfaces props avec callbacks optionnels
interface ComponentProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

// Hooks React en premier, puis variables dérivées
const [state, setState] = useState(initialValue);
const derivedValue = computeValue(state);
```

**State Management:**
- React hooks locaux (useState) pour UI state
- Supabase client pour data fetching et mutations
- Pas de store global ni context (architecture simple)

**Error Handling:**
- Type narrowing avec `instanceof Error` pour messages d'erreur
- Fallback en français: `'Une erreur est survenue'`
- États `loading` et `error` séparés dans les composants

**Styling avec Tailwind CSS 4:**
- **TOUJOURS utiliser les classes Tailwind** pour le styling, éviter le CSS personnalisé
- Tailwind configuré via plugin Vite natif (`@tailwindcss/vite` dans [vite.config.ts](../vite.config.ts))
- Import global dans [index.css](../src/index.css): `@import "tailwindcss";`
- Classes utilitaires dans attribut `className` (jamais `class`)
- Inline styles **uniquement** pour valeurs dynamiques impossibles en Tailwind (ex: `style={{ color: dynamicColor }}`)
- Indentation: 4 espaces (voir [.editorconfig](../.editorconfig))

**Exemples Tailwind du projet:**
```tsx
// Layout et espacement
<div className="login-form-container">
  <form className="login-form">

// Typographie
<h2>Titre</h2>  // Styles globaux dans index.css

// États interactifs
<button disabled={loading}>  // Utiliser l'état disabled natif

// Erreurs (inline style car couleur dynamique)
<div className="error-message" style={{ color: 'red', marginBottom: '1rem' }}>
```

**Patterns à suivre:**
- Combiner plusieurs classes utilitaires plutôt que créer du CSS custom
- Utiliser les variants Tailwind (`hover:`, `focus:`, `disabled:`) pour les états
- Pour les espacements, préférer `space-y-*` et `gap-*` aux marges individuelles

## Key Integration Points

**Environment Variables:**
- Toutes les variables Vite préfixées `VITE_*`
- Accès via `import.meta.env.VITE_*` (pas `process.env`)
- Typage automatique dans `vite/client` types

**Supabase Operations:**
- Auth: `supabase.auth.signInWithPassword()`, `.signUp()`, `.signOut()`
- Queries: `supabase.from(table).select()`, `.insert()`, `.update()`, `.delete()`
- Toujours destructurer `{ data, error }` de la réponse

## MCP Tools Available

Le projet est configuré avec le serveur MCP Supabase pour interactions directes. Outils disponibles:
- `mcp_supabase_execute_sql` - Requêtes SQL brutes
- `mcp_supabase_apply_migration` - Appliquer migrations DDL
- `mcp_supabase_list_tables` - Lister schémas/tables
- `mcp_supabase_get_advisors` - Vérifier sécurité (RLS policies)
- `mcp_supabase_deploy_edge_function` - Déployer fonctions serverless

Utiliser ces outils pour setup database avant d'implémenter les composants frontend.
