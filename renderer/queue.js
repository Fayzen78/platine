'use strict';
/** File d'attente, sans interface. `items` est l'ordre de lecture, `order` l'ordre d'origine. */
class Queue {
  constructor(data = {}, random = Math.random) {
    this.items = Array.isArray(data.items) ? data.items.slice() : [];
    this.order = Array.isArray(data.order) ? data.order.slice() : this.items.slice();
    this.pos = Number.isInteger(data.pos) && data.pos >= 0 && data.pos < this.items.length ? data.pos : this.items.length ? 0 : -1;
    this.shuffle = !!data.shuffle;
    this.repeat = ['off', 'all', 'one'].includes(data.repeat) ? data.repeat : 'off';
    this.random = random;
  }
  toJSON() { return { items: this.items, order: this.order, pos: this.pos, shuffle: this.shuffle, repeat: this.repeat }; }
  get current() { return this.items[this.pos] ?? null; }

  mix(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  /** Remplace la file et commence à `start`. */
  set(ids, start = 0) {
    this.order = ids.slice();
    if (this.shuffle && ids.length) {
      this.items = [ids[start], ...this.mix(ids.filter((_, i) => i !== start))];
      this.pos = 0;
    } else { this.items = ids.slice(); this.pos = ids.length ? start : -1; }
    return this.current;
  }
  /** `auto` : le morceau vient de finir tout seul. Renvoie null en fin de file. */
  next(auto = false) {
    if (!this.items.length) return null;
    if (auto && this.repeat === 'one') return this.current;
    if (this.pos + 1 < this.items.length) this.pos++;
    else if (this.repeat === 'off') return null;
    else {
      if (this.shuffle && this.items.length > 1) {
        const last = this.current;
        this.items = this.mix(this.items);
        if (this.items[0] === last) this.items.push(this.items.shift());
      }
      this.pos = 0;
    }
    return this.current;
  }
  prev() {
    if (!this.items.length) return null;
    if (this.pos > 0) this.pos--;
    else if (this.repeat !== 'off') this.pos = this.items.length - 1;
    return this.current;
  }
  jump(i) { if (i >= 0 && i < this.items.length) this.pos = i; return this.current; }
  toggleShuffle() {
    this.shuffle = !this.shuffle;
    const cur = this.current;
    if (cur === null) return;
    if (this.shuffle) {
      this.items = [cur, ...this.mix(this.items.filter((_, i) => i !== this.pos))];
      this.pos = 0;
    } else { this.items = this.order.slice(); this.pos = Math.max(0, this.items.indexOf(cur)); }
  }
  cycleRepeat() { this.repeat = { off: 'all', all: 'one', one: 'off' }[this.repeat]; }
  playNext(ids) {
    const at = this.order.indexOf(this.current);
    this.items.splice(this.pos + 1, 0, ...ids);
    this.order.splice(at + 1, 0, ...ids);
    if (this.pos < 0) this.pos = 0;
  }
  add(ids) {
    this.items.push(...ids);
    this.order.push(...ids);
    if (this.pos < 0 && this.items.length) this.pos = 0;
  }
  /** Renvoie true si le morceau en cours a été retiré. */
  removeAt(i) {
    if (i < 0 || i >= this.items.length) return false;
    const [id] = this.items.splice(i, 1);
    this.order.splice(this.order.indexOf(id), 1);
    const wasCurrent = i === this.pos;
    if (i < this.pos) this.pos--;
    if (this.pos >= this.items.length) this.pos = this.items.length - 1;
    return wasCurrent;
  }
  /** Garde seulement le morceau en cours. */
  clearRest() {
    const cur = this.current;
    this.items = cur === null ? [] : [cur];
    this.order = this.items.slice();
    this.pos = this.items.length - 1;
  }
}
if (typeof module !== 'undefined') module.exports = { Queue };
