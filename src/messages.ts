// The messages between the content script, the settings page and the
// background worker, which holds the API key and talks to Claude.
import type { RuleScope } from "./lib/claudeMd";
import type { GradeResult } from "./lib/grading";
import type { Settings } from "./lib/settings";

export interface GradeRequest {
  front: string;
  back: string;
  answer: string;
  seconds: number;
}

export interface LearnRequest extends GradeRequest {
  feedback: string;
  previous: GradeResult | null;
}

export interface LearnedRule {
  scope: RuleScope;
  rule: string;
  ack: string;
}

type Failure = { ok: false; error: string };

// Request type -> [request fields, response].
export interface Protocol {
  grade: [{ payload: GradeRequest }, { ok: true; result: GradeResult } | Failure];
  learn: [{ payload: LearnRequest }, { ok: true; learned: LearnedRule; result: GradeResult } | Failure];
  // Uses the unsaved values from the settings form.
  testKey: [{ settings: Settings }, { ok: true } | Failure];
  // apiKey is "set" or "", the key itself never leaves the worker.
  getSettings: [object, Settings];
  openOptions: [object, void];
  // Background -> content script: toolbar icon or Alt+Shift+V.
  toggle: [object, { ok: true }];
}

export type MessageType = keyof Protocol;
// Without a type argument this is the union of all messages, so a switch on
// message.type narrows it.
export type Message<T extends MessageType = MessageType> = T extends MessageType ? { type: T } & Protocol[T][0] : never;
export type Response<T extends MessageType> = Protocol[T][1];

export function sendMessage<T extends MessageType>(message: Message<T>): Promise<Response<T>> {
  return chrome.runtime.sendMessage(message);
}
