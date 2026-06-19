export class StateMachine {
  constructor(initialState, definitions = {}, context = null) {
    this.state = initialState;
    this.previousState = null;
    this.definitions = definitions;
    this.context = context;
    this.elapsed = 0;
    this.version = 0;
    this.definitions[this.state]?.enter?.call(this.context, null, null);
  }

  canTransition(nextState) {
    if (nextState === this.state) return true;
    const definition = this.definitions[this.state];
    if (!definition?.can) return true;
    return definition.can.includes(nextState) || definition.can.includes('*');
  }

  transition(nextState, payload = null, { force = false } = {}) {
    if (nextState === this.state) return true;
    if (!force && !this.canTransition(nextState)) return false;

    const previous = this.state;
    this.definitions[previous]?.exit?.call(this.context, nextState, payload);
    this.previousState = previous;
    this.state = nextState;
    this.elapsed = 0;
    this.version += 1;
    this.definitions[nextState]?.enter?.call(this.context, previous, payload);
    return true;
  }

  update(dt) {
    this.elapsed += dt;
    this.definitions[this.state]?.update?.call(this.context, dt, this.elapsed);
  }

  reset(initialState) {
    this.transition(initialState, null, { force: true });
    this.previousState = null;
    this.elapsed = 0;
  }
}
