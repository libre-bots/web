import { describe, expect, it } from "vitest";
import fixture from "./fixtures/hub.json";
import kitFixture from "./fixtures/kit.json";
import {
  commentPieces,
  hubPages,
  hubTarget,
  hubTypeName,
  pythonCall,
  pythonModule,
  pythonSetup,
  pythonStub,
  serviceDefinition,
  type HubReference,
} from "./hub";
import type { KitReference } from "./kit";
import { referenceHeadings, referencePages, referenceSidebar } from "./pages";

const hub = fixture as HubReference;
const core = hub.packages[0] as HubReference["packages"][number];
const [items, tags] = core.services as [(typeof core.services)[number], (typeof core.services)[number]];
const [getItem, watchItems] = items.methods as [(typeof items.methods)[number], (typeof items.methods)[number]];

describe("pages", () => {
  it("puts each type on the page of the first service that reaches it, and the rest on a types page", () => {
    expect(
      hubPages(hub).map(({ path, messages, enums }) => ({
        path,
        types: [...messages, ...enums].map(({ name }) => name),
      })),
    ).toEqual([
      { path: "core-v1/item-service/", types: ["Item", "GetItemRequest", "WatchItemsRequest", "Kind"] },
      { path: "core-v1/tag-service/", types: ["ListTagsRequest"] },
      { path: "core-v1/", types: ["Reason"] },
      { path: "shared-v1/", types: ["Shards"] },
    ]);
  });

  it("keeps a service named Types apart from the page of the package's other types", () => {
    const types = { ...tags, name: "Types", fullName: "example.core.v1.Types" };
    const paths = hubPages({ ...hub, packages: [{ ...core, services: [items, types] }] }).map(({ path }) => path);
    expect(paths).toEqual(["core-v1/item-service/", "core-v1/types/", "core-v1/"]);
  });

  it("lists every reference page with its headings and the sidebar", () => {
    const pages = referencePages(kitFixture as KitReference, hub);
    expect(pages.map(({ path }) => path)).toEqual([
      "kit",
      "kit/store",
      "kit/ext/first",
      "kit/ext/second",
      "hub",
      "hub/core-v1/item-service",
      "hub/core-v1/tag-service",
      "hub/core-v1",
      "hub/shared-v1",
    ]);
    const service = pages.find(({ path }) => path === "hub/core-v1/item-service");
    expect(service && referenceHeadings(service).map(({ slug }) => slug)).toEqual([
      "rpcs",
      "ItemService.GetItem",
      "ItemService.WatchItems",
      "messages",
      "Item",
      "GetItemRequest",
      "WatchItemsRequest",
      "enums",
      "Kind",
    ]);
    const module = pages.find(({ path }) => path === "kit/store");
    expect(module && referenceHeadings(module).map(({ slug }) => slug)).toEqual([
      "StoreError",
      "Store",
      "Store.load",
      "Store.get",
      "open_store",
    ]);
    expect(JSON.stringify(referenceSidebar(kitFixture as KitReference, hub))).toContain(
      '{"label":"Other types","link":"/docs/reference/hub/core-v1/"}',
    );
  });
});

describe("links", () => {
  it("links types, calls and enum values by full or short name in the locale, and well-known types to protobuf.dev", () => {
    expect(hubTarget(hub, "example.core.v1.Kind", "en")).toBe("/docs/reference/hub/core-v1/item-service/#Kind");
    expect(hubTarget(hub, "WatchItems", "en")).toBe("/docs/reference/hub/core-v1/item-service/#ItemService.WatchItems");
    expect(hubTarget(hub, "REASON_MISSING", "en")).toBe("/docs/reference/hub/core-v1/#REASON_MISSING");
    expect(hubTarget(hub, "google.protobuf.FieldMask", "de")).toBe(
      "https://protobuf.dev/reference/protobuf/google.protobuf/#field-mask",
    );
    expect(hubTarget(hub, "Unknown", "en")).toBeUndefined();
    expect(hubTarget(hub, "WatchItems", "de")).toBe(
      "/de/docs/reference/hub/core-v1/item-service/#ItemService.WatchItems",
    );
  });

  it("shows names written as code in a comment as code, linked when known", () => {
    expect(commentPieces(hub, getItem.comment ?? "", "en")).toEqual([
      { text: "NOT_FOUND", code: true },
      { text: " with " },
      { text: "REASON_MISSING", code: true, href: "/docs/reference/hub/core-v1/#REASON_MISSING" },
      { text: "; see " },
      { text: "WatchItems", code: true, href: "/docs/reference/hub/core-v1/item-service/#ItemService.WatchItems" },
      { text: " and " },
      { text: "item_id", code: true },
      { text: "." },
    ]);
  });

  it("writes types short inside their package and in full outside", () => {
    expect(hubTypeName("example.core.v1.Item", core)).toBe("Item");
    expect(hubTypeName("example.shared.v1.Shards", core)).toBe("example.shared.v1.Shards");
  });
});

describe("Python client", () => {
  it("derives the stub and its modules from the proto file", () => {
    expect(pythonModule(items.file, "_pb2")).toBe("example.core.v1.items_pb2");
    expect(pythonStub(tags)).toBe("example.core.v1.tags_pb2_grpc.TagServiceStub");
    expect(pythonSetup(hub, items)).toBe(
      "from example.core.v1 import items_pb2, items_pb2_grpc\n\nstub = items_pb2_grpc.ItemServiceStub(channel)",
    );
  });

  it("awaits a unary call and iterates a stream", () => {
    expect(pythonCall(hub, getItem)).toBe("response = await stub.GetItem(items_pb2.GetItemRequest(...))");
    expect(pythonCall(hub, watchItems)).toBe(
      "async for response in stub.WatchItems(items_pb2.WatchItemsRequest(...)):\n    ...",
    );
    expect(pythonCall(hub, tags.methods[0] as typeof getItem)).toBe(
      "response = await stub.ListTags(tags_pb2.ListTagsRequest())",
    );
  });

  it("imports well-known requests from protobuf and leaves out the call for requests it does not know", () => {
    const method = (name: string, requestType: string, clientStreaming = false) => ({
      ...getItem,
      name,
      requestType,
      clientStreaming,
    });
    const service = {
      ...items,
      methods: [
        method("Ping", "google.protobuf.Empty"),
        method("Since", "google.protobuf.Timestamp"),
        method("Other", "example.other.v1.Thing"),
        method("Upload", "example.other.v1.Thing", true),
      ],
    };
    const [ping, since, other, upload] = service.methods as [
      typeof getItem,
      typeof getItem,
      typeof getItem,
      typeof getItem,
    ];
    expect(pythonSetup(hub, service)).toBe(
      [
        "from example.core.v1 import items_pb2_grpc",
        "from google.protobuf import empty_pb2, timestamp_pb2",
        "",
        "stub = items_pb2_grpc.ItemServiceStub(channel)",
      ].join("\n"),
    );
    expect(pythonCall(hub, ping)).toBe("response = await stub.Ping(empty_pb2.Empty())");
    expect(pythonCall(hub, since)).toBe("response = await stub.Since(timestamp_pb2.Timestamp(...))");
    expect(pythonCall(hub, other)).toBeNull();
    expect(pythonCall(hub, upload)).toBe("response = await stub.Upload(requests)");
    expect(serviceDefinition(service, core)).toContain("  rpc Other(example.other.v1.Thing) returns (Item);");
  });

  it("declares the service as its proto file does", () => {
    expect(serviceDefinition(items, core)).toBe(
      [
        "service ItemService {",
        "  rpc GetItem(GetItemRequest) returns (Item);",
        "  rpc WatchItems(WatchItemsRequest) returns (stream Item);",
        "}",
      ].join("\n"),
    );
  });
});
