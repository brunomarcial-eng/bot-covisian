// Las escenas del canto noveno.
import { mira, mano, L3 } from './cine.js';
import { PI, pule, oculta } from './cine3.js';
import { reparto } from './cine8.js';
import { XM, YC } from '../mundo/telepilo.js';

export function bonanza(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); oculta(J, false); };
  return pule([{ dur: 5, entra: 1, sale: 1, ini() { S.decora(39); hud.dialogo([['', 'Mar en calma.', 3]]); son.estado('viaje'); }, paso(t) { mira(J, [XM + 9, 5, -14], [XM, 2, 4], 40); mano(J.cam, t, 0.6); }, fin, siempre: fin }]);
}
export function cruce(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); oculta(J, false); };
  return pule([{ dur: 5, entra: 1, sale: 1, ini() { S.decora(40); hud.dialogo([['', 'Quedaron atrás.', 3]]); son.estado('viaje'); }, paso(t) { mira(J, [XM + 9, 5, -14], [XM, 2, 4], 40); mano(J.cam, t, 0.6); }, fin, siempre: fin }]);
}
void PI; void L3; void YC;
