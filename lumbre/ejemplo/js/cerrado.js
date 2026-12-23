import { h, icon } from './util.js';
const COMPRA = '';
const hoja = (n, titulo, texto) => root => root.replaceChildren(h('div', { class: 'cerrado' }, h('section', { class: 'card' }, icon(n), h('h1', {}, titulo), h('p', {}, texto), h('p', {}, 'Muy pronto'), h('p', { class: 'note' }, 'Esta sección viene con la app completa. En el ejemplo puedes tocar Visión, Hoy y Apuntar.'))));
export const habitos = hoja('bars', 'Hábitos', 'Tu semana hábito a hábito, tus rachas y el año entero de cada uno.');
export const tareas = hoja('list', 'Tareas', 'Los próximos siete días, lo que dejas para algún día y lo que ya has hecho.');
export const metas = hoja('target', 'Metas', 'Lo que quieres conseguir este año, con su avance.');
export const diario = hoja('page', 'Diario', 'Una página para cada día, con buscador.');
export const saveDiary = () => {};
