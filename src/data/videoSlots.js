// El catálogo comienza vacío. Estos espacios visuales se convierten en fichas
// reales al agregar title, description, category y embedUrl a un registro.
export const VIDEO_SLOTS = Array.from({ length: 6 }, (_, index) => ({
  id: `slot-${index + 1}`,
  title: '',
  description: '',
  category: '',
  embedUrl: '',
  status: 'empty',
}));

