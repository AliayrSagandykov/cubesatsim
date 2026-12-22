// Camera state and access to the game. Owns nothing visible; subject.js, pose.js and index.js build on it.
// Must not move the camera itself.
// The rules of the camera in plain words: index.js.
export class CameraBase {
  constructor(engine) {
    this.e = engine;
    this.camSrc = null; // authored direction in force ({p, t} from cameras.js; only p − t is used)
    this.camExtra = null; // extra box that must stay in view (choice ghosts, targets outside the subject)
    this.actionBox = null; // context box of the current action
    this.detailBox = null; // detail focus in force
    this.focusBox = null; // what the spotlight follows
    this.basePose = null;
    this.baseOf = null; // last base / action pose and what it was made for
    this.camKey = null;
    this.workZoom = 1;
    this.boardWork = false;
  }
  get stage() {
    return this.e.stage;
  }
  get world() {
    return this.e.world;
  }
  get overlay() {
    return this.e.overlay;
  }
  get fx() {
    return this.e.fx;
  }
  get actions() {
    return this.e.actions;
  }
  get actionIdx() {
    return this.e.actionIdx;
  }
  get stepIdx() {
    return this.e.stepIdx;
  }
  get mode() {
    return this.e.mode;
  }
  get inspect() {
    return this.e.inspect;
  }
  get sbxTask() {
    return this.e.sbxTask;
  }
  get beat() {
    return this.e.beat;
  }
  get test() {
    return this.e.test;
  }
}
