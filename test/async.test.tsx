import { describe, expect, it } from "vitest";

import { toReactNode, toReactNodeAsync } from "../src";

async function AsyncLabel({ label }: { label: string | Promise<string> }) {
  return <strong>{await label}</strong>;
}

function SyncWrapper() {
  return <AsyncLabel label="Ready" />;
}

function AsyncSection({ children }: { children: string }) {
  return Promise.resolve(
    <>
      <h2>{children.toUpperCase()}</h2>
      <SyncWrapper />
    </>,
  );
}

function AsyncList() {
  return Promise.resolve([<SyncWrapper />, "done"]);
}

describe("toReactNodeAsync", () => {
  it("converts an async component without changing the element shape", async () => {
    await expect(
      toReactNodeAsync(<AsyncLabel label={Promise.resolve("Ready")} />),
    ).resolves.toEqual(toReactNode(<strong>Ready</strong>));
  });

  it("accepts a promise for the root JSX element", async () => {
    await expect(toReactNodeAsync(Promise.resolve(<AsyncLabel label="Ready" />))).resolves.toEqual(
      toReactNode(<strong>Ready</strong>),
    );
  });

  it("converts async descendants through sync components and fragments", async () => {
    const tree = (
      <article id="status">
        <p>Before</p>
        <AsyncSection>status</AsyncSection>
        <p>After</p>
      </article>
    );
    const expected = toReactNode(
      <article id="status">
        <p>Before</p>
        <>
          <h2>STATUS</h2>
          <strong>Ready</strong>
        </>
        <p>After</p>
      </article>,
    );

    await expect(toReactNodeAsync(tree)).resolves.toEqual(expected);
  });

  it("keeps promised siblings in input order", async () => {
    const first = new Promise<string>((resolve) => {
      queueMicrotask(() => {
        resolve("first");
      });
    });
    const second = Promise.resolve("second");

    await expect(toReactNodeAsync([first, 0, second, false, undefined])).resolves.toEqual([
      "first",
      0,
      "second",
      false,
      null,
    ]);
  });

  it("converts a component that resolves to an array of elements and primitives", async () => {
    await expect(toReactNodeAsync(<AsyncList />)).resolves.toEqual([
      toReactNode(<strong>Ready</strong>),
      "done",
    ]);
  });

  it("rejects when a nested component fails", async () => {
    const error = new Error("Async component failed");
    function FailingComponent(): Promise<never> {
      return Promise.reject(error);
    }

    await expect(
      toReactNodeAsync(
        <div>
          <FailingComponent />
        </div>,
      ),
    ).rejects.toBe(error);
  });
});
