// Quién puede hacer qué. Los agentes nunca aprueban ni ejecutan acciones externas: sólo las piden.
export const ROLES = {
  dueno: ['*'],
  gerente: ['ver.todo', 'tareas.crear', 'tareas.gestionar', 'clientes.gestionar', 'aprobar.entrega', 'aprobar.publicacion', 'mensajes', 'campanas.metricas'],
  miembro: ['ver.departamento', 'tareas.propias', 'mensajes'],
  agente: [],
};
export const NOMBRES_ROL = { dueno: 'Dueño', gerente: 'Gerente', miembro: 'Miembro del equipo', agente: 'Agente' };
export const puede = (empleado, permiso) => { const p = ROLES[empleado?.rol] || []; return p.includes('*') || p.includes(permiso); };
