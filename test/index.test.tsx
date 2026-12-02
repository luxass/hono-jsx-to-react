import type { JSX } from "hono/jsx/jsx-runtime";
import { expect, it } from "vitest";

import { toReactNode } from "../src";

const componentProps = {
  id: "foo",
  className: "bar",
  baz: { hello: "world" },
  qux: { foo: { bar: "baz" } },
};

function TestComponent() {
  return <div {...componentProps}>foo</div>;
}

function TestComponentWithChildren({
  children,
  isTest,
}: {
  children: JSX.Element;
  isTest: boolean;
}) {
  return (
    <div {...componentProps} is-test={isTest}>
      {children}
    </div>
  );
}

function expectedElement(type: string, props: object) {
  return { type, key: null, props };
}

it.each([
  ["string", "foo", "foo"],
  ["number", 42, 42],
  ["boolean", true, true],
  ["null", null, null],
  ["undefined", undefined, null],
  ["empty string", "", null],
  ["zero", 0, null],
  ["NaN", Number.NaN, null],
  ["false", false, null],
])("converts a %s", (_, input, expected) => {
  expect(toReactNode(input)).toBe(expected);
});

it("converts an array of primitives", () => {
  expect(toReactNode(["foo", 42, true])).toStrictEqual(["foo", 42, true]);
});

it("rejects a promised child in synchronous conversion", () => {
  expect(() => toReactNode([Promise.resolve("foo")])).toThrow(TypeError);
});

it("converts an empty element", () => {
  expect(toReactNode(<div />)).toStrictEqual(expectedElement("div", { children: [] }));
});

it("converts an empty fragment", () => {
  expect(toReactNode(<></>)).toStrictEqual([]);
});

it("converts a fragment to an array of children", () => {
  const fragment = (
    <>
      <div>foo</div>
      <div>bar</div>
    </>
  );
  expect(toReactNode(fragment)).toStrictEqual([
    expectedElement("div", { children: "foo" }),
    expectedElement("div", { children: "bar" }),
  ]);
});

it("sets a single primitive child directly", () => {
  expect(toReactNode(<div>foo</div>)).toStrictEqual(expectedElement("div", { children: "foo" }));
});

it("sets multiple primitive children as an array", () => {
  const element = (
    <div>
      foo
      {42}
      bar
    </div>
  );
  expect(toReactNode(element)).toStrictEqual(
    expectedElement("div", { children: ["foo", 42, "bar"] }),
  );
});

it("converts nested elements", () => {
  const element = (
    <div>
      <span>foo</span>
      <span>bar</span>
    </div>
  );
  expect(toReactNode(element)).toStrictEqual(
    expectedElement("div", {
      children: [
        expectedElement("span", { children: "foo" }),
        expectedElement("span", { children: "bar" }),
      ],
    }),
  );
});

it("converts an array of elements", () => {
  expect(toReactNode([<div>foo</div>, <div>bar</div>])).toStrictEqual([
    expectedElement("div", { children: "foo" }),
    expectedElement("div", { children: "bar" }),
  ]);
});

it("keeps primitives in an array of elements", () => {
  expect(toReactNode([<div>foo</div>, "bar", <div>baz</div>])).toStrictEqual([
    expectedElement("div", { children: "foo" }),
    "bar",
    expectedElement("div", { children: "baz" }),
  ]);
});

it("preserves a single prop on an empty element", () => {
  expect(toReactNode(<div id="foo" />)).toStrictEqual(
    expectedElement("div", { id: "foo", children: [] }),
  );
});

it("preserves multiple props on an empty element", () => {
  expect(toReactNode(<div id="foo" className="bar" baz={{ hello: "world" }} />)).toStrictEqual(
    expectedElement("div", { id: "foo", className: "bar", baz: { hello: "world" }, children: [] }),
  );
});

it("preserves deeply nested props", () => {
  expect(toReactNode(<div {...componentProps} />)).toStrictEqual(
    expectedElement("div", { ...componentProps, children: [] }),
  );
});

it("preserves both props and children", () => {
  expect(
    toReactNode(
      <div id="foo" className="bar" baz={{ hello: "world" }}>
        hello
      </div>,
    ),
  ).toStrictEqual(
    expectedElement("div", {
      id: "foo",
      className: "bar",
      baz: { hello: "world" },
      children: "hello",
    }),
  );
});

it("converts the element returned by a component", () => {
  expect(toReactNode(<TestComponent />)).toStrictEqual(
    expectedElement("div", { ...componentProps, children: "foo" }),
  );
});

it("converts a component with children", () => {
  const component = (
    <TestComponentWithChildren isTest={true}>
      <h1>Hello!</h1>
    </TestComponentWithChildren>
  );
  expect(toReactNode(component)).toStrictEqual(
    expectedElement("div", {
      ...componentProps,
      "is-test": true,
      children: expectedElement("h1", { children: "Hello!" }),
    }),
  );
});

it("converts an array of components", () => {
  const expected = expectedElement("div", { ...componentProps, children: "foo" });
  expect(toReactNode([<TestComponent />, <TestComponent />])).toStrictEqual([expected, expected]);
});

it("converts an array of components with children", () => {
  const first = (
    <TestComponentWithChildren isTest={true}>
      <h1>Hello!</h1>
    </TestComponentWithChildren>
  );
  const second = (
    <TestComponentWithChildren isTest={true}>
      <h1>Hello again!</h1>
    </TestComponentWithChildren>
  );
  const props = { ...componentProps, "is-test": true };

  expect(toReactNode([first, second])).toStrictEqual([
    expectedElement("div", { ...props, children: expectedElement("h1", { children: "Hello!" }) }),
    expectedElement("div", {
      ...props,
      children: expectedElement("h1", { children: "Hello again!" }),
    }),
  ]);
});
