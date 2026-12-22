import test from 'node:test';
import assert from 'node:assert/strict';
import { activateInvite, hideInviteBubble, hintInvite, inviteState, resetInvite, showInviteBubble } from '../src/lib/invite.js';

test('la invitación solo muestra el globo después de intentar ver algo con candado', () => {
  resetInvite();
  showInviteBubble();
  assert.equal(inviteState().bubble, false);
  hintInvite(true);
  assert.deepEqual(inviteState(), { hint: true, active: false, bubble: false });
  activateInvite();
  assert.deepEqual(inviteState(), { hint: false, active: true, bubble: false });
  showInviteBubble();
  assert.equal(inviteState().bubble, true);
  hideInviteBubble();
  assert.deepEqual(inviteState(), { hint: false, active: true, bubble: false });
  resetInvite();
  assert.deepEqual(inviteState(), { hint: false, active: false, bubble: false });
});
