import { describe, expect, it } from "vitest";
import fixture from "./fixtures/kit.json";
import {
  KIT,
  attributeDefault,
  callerParameters,
  describedBy,
  kitAttributes,
  kitImport,
  kitKindLabel,
  kitMethods,
  kitModulePath,
  kitResolver,
  kitSignature,
  kitSourceUrl,
  kitTarget,
  raisedExceptions,
  type KitClass,
  type KitFunction,
  type KitReference,
} from "./kit";
import { linkNames, renderMarkdown, sentences } from "./text";

const kit = fixture as KitReference;
const [storeModule, firstModule] = kit.modules as [KitReference["modules"][number], KitReference["modules"][number]];
const store = storeModule.symbols.find(({ name }) => name === "Store") as KitClass;
const openStore = storeModule.symbols.find(({ name }) => name === "open_store") as KitFunction;
const [load, get] = kitMethods(store) as [KitFunction, KitFunction];

describe("docstrings", () => {
  it("splits sentences, but not at a full stop inside backticks", () => {
    expect(sentences("Return the value of `key`, see `load`. `key` is a name such as `a.b`.")).toEqual([
      "Return the value of `key`, see `load`.",
      "`key` is a name such as `a.b`.",
    ]);
  });

  it("describes a parameter only with the sentences that name it in backticks", () => {
    expect(describedBy(get.docstring, "key")).toBe(
      "Return the value of `key`, see `load`. `key` is a name such as `a.b`.",
    );
    expect(describedBy(openStore.docstring, "retries")).toBe("`retries` counts the tries.");
    expect(describedBy(openStore.docstring, "path")).toBeNull();
    expect(describedBy(null, "path")).toBeNull();
  });

  it("finds the exceptions a docstring says are raised", () => {
    expect(raisedExceptions(load.docstring)).toEqual([
      { name: "StoreError", when: "Raises `StoreError` if it is broken and `OSError` if it is gone." },
      { name: "OSError", when: "Raises `StoreError` if it is broken and `OSError` if it is gone." },
    ]);
    expect(raisedExceptions(store.docstring)).toEqual([]);
  });

  it("renders Markdown and links the inline code it knows", () => {
    const html = renderMarkdown("Call `load` before `<other>`.", kitResolver(kit, storeModule, "en", store));
    expect(html).toBe(
      '<p>Call <a href="/docs/reference/kit/store/#Store.load"><code>load</code></a> before <code>&lt;other&gt;</code>.</p>\n',
    );
  });

  it("shows raw HTML in a docstring as text", () => {
    const resolve = kitResolver(kit, storeModule, "en");
    expect(renderMarkdown('Opens <a href="x" onclick="y">it</a>.', resolve)).toBe(
      "<p>Opens &lt;a href=&quot;x&quot; onclick=&quot;y&quot;&gt;it&lt;/a&gt;.</p>\n",
    );
    expect(renderMarkdown("<script>alert(1)</script>", resolve)).toBe("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("links the names in an annotation", () => {
    expect(linkNames("Callable[[StoreError], None] | None", kitResolver(kit, storeModule, "en"))).toEqual([
      { text: "Callable[[" },
      { text: "StoreError", href: "/docs/reference/kit/store/#StoreError" },
      { text: "], None] | None" },
    ]);
  });
});

describe("signatures", () => {
  it("wraps a long function signature with one parameter per line and marks keyword-only ones", () => {
    expect(kitSignature(openStore)).toBe(
      [
        "async def open_store(",
        "    path: str,",
        "    *,",
        "    timeout: float = 60,",
        "    retries: int = 3,",
        "    on_error: Callable[[StoreError], None] | None = None,",
        ") -> Store: ...",
      ].join("\n"),
    );
  });

  it("marks positional-only parameters, variadic ones and decorators", () => {
    expect(kitSignature(get)).toBe("def get(self, key: str, /, fallback: int | None = None) -> int: ...");
    expect(kitSignature(load)).toBe("@classmethod\nasync def load(cls, *folders: str) -> Self: ...");
  });

  it("shows a class with its keywords and the fields its body declares", () => {
    expect(kitSignature(store)).toBe("class Store(msgspec.Struct, frozen=True):\n    path: str\n    size: int = 10");
    const error = storeModule.symbols[0];
    expect(error && kitSignature(error)).toBe("class StoreError(Exception): ...");
  });

  it("gives an attribute a default only where the class body or module sets it", () => {
    const [path, size, cached] = kitAttributes(store);
    expect([path, size, cached].map((attribute) => attribute && attributeDefault(attribute))).toEqual([
      null,
      "10",
      null,
    ]);
  });

  it("leaves self and cls out of what a caller passes", () => {
    expect(callerParameters(get, store).map(({ name }) => name)).toEqual(["key", "fallback"]);
    expect(callerParameters(openStore).map(({ name }) => name)).toEqual(["path", "timeout", "retries", "on_error"]);
  });
});

describe("pages and links", () => {
  it("puts each module on its own page", () => {
    expect(kit.modules.map((module) => kitModulePath(kit, module))).toEqual(["store/", "ext/first/", "ext/second/"]);
  });

  it("names the import, kind and source of a symbol", () => {
    expect(kitImport(kit, storeModule, store)).toBe("from example.kit import Store");
    expect(kitImport(kit, firstModule, firstModule.symbols[0] as KitClass)).toBe(
      "from example.kit.ext.first import loader",
    );
    expect(kitKindLabel(load)).toBe("async classmethod");
    expect(kitSourceUrl(kit, store.source)).toBe(
      "https://github.com/example/kit/blob/v1.2.3/src/example/kit/store.py#L9-L30",
    );
  });

  it("resolves names from the class, the module and the package, but not names two modules share", () => {
    expect(kitResolver(kit, storeModule, "en", store)("get")).toBe("/docs/reference/kit/store/#Store.get");
    expect(kitResolver(kit, firstModule, "en")("loader")).toBe("/docs/reference/kit/ext/first/#loader");
    expect(kitResolver(kit, firstModule, "en")("Store")).toBe("/docs/reference/kit/store/#Store");
    expect(kitTarget(kit, "example.kit.Store", "en")).toBe("/docs/reference/kit/store/#Store");
    expect(kitTarget(kit, "Store.load", "en")).toBe("/docs/reference/kit/store/#Store.load");
    expect(kitTarget(kit, "example.kit.ext.second", "en")).toBe("/docs/reference/kit/ext/second/");
    expect(kitTarget(kit, "loader", "en")).toBeUndefined();
  });

  it("keeps German pages' links in the German docs", () => {
    expect(kitResolver(kit, firstModule, "de")("loader")).toBe("/de/docs/reference/kit/ext/first/#loader");
    expect(kitResolver(kit, firstModule, "de")("Store")).toBe("/de/docs/reference/kit/store/#Store");
  });

  it("finds every symbol the hub's reference links to in the committed kit data", () => {
    expect(kitTarget(KIT, "Hub", "en")).toBeDefined();
    expect(kitTarget(KIT, "connect_hub", "en")).toBeDefined();
  });
});
