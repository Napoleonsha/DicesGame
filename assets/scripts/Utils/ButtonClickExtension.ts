import { Button } from "cc";

class ButtonClickEvent {
  constructor(private button: Button) {}

  on(callback: Function, target?: any): void {
    this.button.node.on(Button.EventType.CLICK, callback, target);
  }

  off(callback: Function, target?: any): void {
    this.button.node.off(Button.EventType.CLICK, callback, target);
  }

  once(callback: Function, target?: any): void {
    this.button.node.once(Button.EventType.CLICK, callback, target);
  }
}

declare module "cc" {
  interface Button {
    readonly click: ButtonClickEvent;
    __clickWrapper?: ButtonClickEvent;
  }
}

if (!Object.prototype.hasOwnProperty.call(Button.prototype, "click")) {
  Object.defineProperty(Button.prototype, "click", {
    get() {
      if (!this.__clickWrapper) {
        this.__clickWrapper = new ButtonClickEvent(this);
      }
      return this.__clickWrapper;
    },
    configurable: true,
  });
}
