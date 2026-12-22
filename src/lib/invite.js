// Invitación a registrarse, compartida entre el contenido con candado y los botones de la barra.
// hint: el cursor o el foco está sobre algo con candado. active: ya intentó abrirlo sin cuenta.
// bubble: cerró la ventana de registro sin entrar y se muestra el globo junto a los botones.
import { useSyncExternalStore } from 'react';

const OFF = Object.freeze({ hint: false, active: false, bubble: false });
let state = OFF;
const listeners = new Set();
const set = (patch) => {
  const next = { ...state, ...patch };
  if (Object.keys(OFF).every((k) => next[k] === state[k])) return;
  state = next;
  listeners.forEach((fn) => fn());
};

export const inviteState = () => state;
export const hintInvite = (on) => set({ hint: on });
export const activateInvite = () => set({ hint: false, active: true, bubble: false });
export const showInviteBubble = () => { if (state.active) set({ bubble: true }); };
export const hideInviteBubble = () => set({ bubble: false });
export const resetInvite = () => set(OFF);

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useInvite = () => useSyncExternalStore(subscribe, inviteState, () => OFF);
