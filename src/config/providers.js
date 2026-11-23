// Proveedores aprobados. Cada uno define hosts exactos, ruta anclada,
// parámetros permitidos, sandbox y permisos según su documentación oficial.
// YouTube se sirve desde el dominio de privacidad mejorada (youtube-nocookie).
export const APPROVED_PROVIDERS = {
  youtube: {
    label: 'YouTube',
    allowedHosts: ['www.youtube-nocookie.com'],
    embedPathPattern: '^/embed/[A-Za-z0-9_-]{11}$',
    allowedQueryParams: ['rel', 'playsinline', 'modestbranding', 'loop', 'playlist'],
    // YouTube exige enviar el origen como referente; sin él muestra el error 153.
    referrerPolicy: 'strict-origin-when-cross-origin',
    sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups',
    allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen',
  },
};
