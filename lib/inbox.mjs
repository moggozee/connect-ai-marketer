// Approval inbox (결재함): anything that leaves the building waits here as a draft until a person approves it,
// unless that role is allowed to send on its own in config.autoSend.
import path from 'node:path';
import {readJson, writeJson} from './paths.mjs';

const file = (h) => path.join(h, 'inbox', 'approvals.json');
export const list = (h) => readJson(file(h), []);
// not finished yet: 'approved' too, or an item whose browser run broke would be gone from every list.
// 'failed' did not go out (approve tries again); 'unsure' may already be up (only a person can look). reject takes either off the list.
export const open = (h) => list(h).filter((x) => ['waiting', 'approved', 'typed', 'failed', 'unsure'].includes(x.status));
// what a person should know about an item that did not simply go out
export const note = (x) => x.status === 'unsure' ? `Post was pressed but we could not see it. Look yourself: ${x.job?.url || x.channel}. It is not sent again. Then: reject ${x.id}`
  : x.status === 'failed' ? `did not go out (${x.result || 'no reason given'}). Try again: approve ${x.id} · drop it: reject ${x.id}` : '';
export function add(h, item) {
  const all = list(h);
  const id = 'a' + (all.reduce((m, x) => Math.max(m, +x.id.slice(1) || 0), 0) + 1);
  const rec = {id, status: 'waiting', created: new Date().toISOString(), ...item};
  all.push(rec); writeJson(file(h), all);
  return rec;
}
export function setStatus(h, id, status, extra = {}) {
  const all = list(h);
  const r = all.find((x) => x.id === id);
  if (!r) throw new Error('No approval ' + id);
  Object.assign(r, {status, updated: new Date().toISOString(), ...extra});
  writeJson(file(h), all);
  return r;
}
