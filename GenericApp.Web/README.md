# React + Vite

## URL del API

La aplicación carga `config.json` antes de iniciar. Para cambiar el API sin
recompilar, edite `apiBaseUrl` en el archivo publicado junto a `index.html`:

```json
{
  "apiBaseUrl": "https://servidor/EmbarquesApi"
}
```

También se admite una ruta desde la raíz, como `/EmbarquesApi`. Si el valor
está vacío, se utiliza `VITE_API_BASE_URL` del archivo `.env` al compilar. En
desarrollo, el archivo está en `public/config.json`. Recargue la aplicación
para aplicar los cambios. El archivo debe existir y contener JSON válido; si
falla su carga o validación, la aplicación mostrará un error y no iniciará.

El archivo es público: no incluya secretos. Use HTTPS para el API si la web usa
HTTPS y configure CORS cuando estén en distintos orígenes. Al publicar de nuevo,
conserve o restaure la configuración del servidor, pues puede sobrescribirse.
El logo del inicio de sesión se carga desde `img/logo.png` del API configurado;
si no está disponible, se muestra `src/assets/img/logo.png`.

## Frontend routing

The application uses hash-based routes, for example `/embarquesweb/#/login` and
`/embarquesweb/#/shipments`. The part before `#` is the application's hosting
path; routes after `#` do not require a server-side rewrite. Existing links that
use paths without `#` need to be updated. `VITE_APP_BASE_URL` is no longer used.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
