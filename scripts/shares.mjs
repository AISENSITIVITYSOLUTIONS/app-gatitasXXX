// Páginas para compartir en redes: cada publicación enlaza a /s/<slug>/ para que la vista previa
// muestre su propia imagen (public/s/<slug>.jpg) en vez de la portada de siempre.
// La página manda en el acto a `to` y conserva los utm_*; los bots de las redes solo leen las etiquetas.
// Imágenes sin desnudos ni nada explícito, con gatitasxxx18.com escrito.
export const SHARES = [
  { slug: 'labios', title: 'Muérdete los labios…', to: '/' },
  { slug: 'cerradura', title: 'Mira por la cerradura', to: '/' },
  { slug: 'cerezas', title: 'Algo dulce esta noche…', to: '/' },
  { slug: 'brindis', title: 'El último antojo del año es tuyo', to: '/' },
  { slug: 'luz-baja', title: 'Luz baja y silencio…', to: '/guias/privacidad/' },
  { slug: 'celular', title: 'Cabe en una pantalla chica', to: '/guias/camaras-en-vivo-en-el-celular/' },
  { slug: 'antifaz', title: 'Tu secreto está a salvo', to: '/guias/privacidad/' },
  { slug: 'corazon', title: 'Sin prisa, sin registro', to: '/guias/camaras-gratis-sin-registro/' },
  { slug: 'ano-nuevo', title: 'Año nuevo, mismas ganas', to: '/' },
  { slug: 'beso', title: 'Un beso y lo demás…', to: '/' },
];
