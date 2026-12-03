import assert from "node:assert/strict";
import test from "node:test";

import type { EvaluationClient, EvaluationResult } from "../protocol";
import { WorksheetController } from "../worksheet";

interface PendingCall {
  source: string;
  version: number;
  signal: AbortSignal;
  resolve(result: EvaluationResult): void;
}

class DeferredClient implements EvaluationClient {
  public readonly calls: PendingCall[] = [];

  public evaluate(source: string, version: number, signal: AbortSignal): Promise<EvaluationResult> {
    return new Promise((resolve) => this.calls.push({ source, version, signal, resolve }));
  }
}

function result(documentVersion: number): EvaluationResult {
  return { documentVersion, blocks: [], diagnostics: [] };
}

test("aborts superseded work and ignores a delayed stale response", async () => {
  const client = new DeferredClient();
  const controller = new WorksheetController("x = 1", client, (() => {
    let i = 0;
    return () => `line-${++i}`;
  })());

  controller.evaluate();
  controller.replaceSource("x = 2");
  assert.equal(client.calls.length, 2);
  assert.equal(client.calls[0].signal.aborted, true);
  assert.equal(controller.snapshot().result, undefined);

  client.calls[0].resolve(result(0));
  await Promise.resolve();
  assert.equal(controller.snapshot().result, undefined);

  client.calls[1].resolve(result(1));
  await Promise.resolve();
  assert.equal(controller.snapshot().result?.documentVersion, 1);
  assert.equal(controller.snapshot().evaluating, false);
});

test("does not apply a result whose echoed version is wrong", async () => {
  const client = new DeferredClient();
  const controller = new WorksheetController("x = 1", client);
  controller.evaluate();
  client.calls[0].resolve(result(99));
  await Promise.resolve();
  assert.equal(controller.snapshot().result, undefined);
  assert.equal(controller.snapshot().evaluating, true);
});

test("keeps canonical source after an evaluator error", async () => {
  const client: EvaluationClient = {
    evaluate: async () => { throw new Error("parse failed"); },
  };
  const controller = new WorksheetController("bad = )", client);
  controller.evaluate();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(controller.snapshot().source, "bad = )");
  assert.equal(controller.snapshot().result, undefined);
  assert.equal(controller.snapshot().evaluating, false);
});
