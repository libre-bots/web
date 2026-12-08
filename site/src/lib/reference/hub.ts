import { localHref } from "../../config";
import data from "./hub.json";
import type { TextPiece } from "./text";

export interface HubReference {
  distribution: string;
  summary: string;
  version: string;
  tag: string;
  repository: string;
  packages: HubPackage[];
}

export interface HubPackage {
  name: string;
  services: HubService[];
  messages: HubMessage[];
  enums: HubEnum[];
}

interface HubDeclaration {
  name: string;
  comment: string | null;
  line: number | null;
}

interface HubType extends HubDeclaration {
  fullName: string;
  file: string;
}

export interface HubService extends HubType {
  methods: HubMethod[];
}

export interface HubMethod extends HubDeclaration {
  requestType: string;
  responseType: string;
  clientStreaming: boolean;
  serverStreaming: boolean;
}

export interface HubMessage extends HubType {
  fields: HubField[];
}

export interface HubField extends HubDeclaration {
  number: number;
  type: string;
  label: "repeated" | "optional" | "map" | null;
  keyType?: string;
  oneof?: string;
}

export interface HubEnum extends HubType {
  values: (HubDeclaration & { number: number })[];
}

/** A page of the hub's reference: one service with the types it brings in, or a package's other types. */
export interface HubPage {
  path: string;
  title: string;
  package: HubPackage;
  service: HubService | null;
  messages: HubMessage[];
  enums: HubEnum[];
}

export const HUB = data as HubReference;
export const HUB_ROOT = "/docs/reference/hub/";

const PROTO_ROOT = "proto/";
const WELL_KNOWN = "https://protobuf.dev/reference/protobuf/google.protobuf/";
const WELL_KNOWN_PACKAGE = "google.protobuf.";
const WELL_KNOWN_FILES: Record<string, string> = {
  Any: "any",
  Duration: "duration",
  Empty: "empty",
  FieldMask: "field_mask",
  ListValue: "struct",
  Struct: "struct",
  Timestamp: "timestamp",
  Value: "struct",
  ...Object.fromEntries(
    ["Bool", "Bytes", "Double", "Float", "Int32", "Int64", "String", "UInt32", "UInt64"].map((type) => [
      `${type}Value`,
      "wrappers",
    ]),
  ),
};

/** Each service gets a page with the messages and enums its calls reach first; the rest share the package's page. */
export function hubPages(reference: HubReference): HubPage[] {
  const pages: HubPage[] = [];
  for (const pkg of reference.packages) {
    const folder = `${pkg.name.split(".").slice(1).join("-")}/`;
    const placed = new Set<string>();
    const page = (path: string, title: string, service: HubService | null, names: Set<string>): HubPage => ({
      path: `${folder}${path}`,
      title,
      package: pkg,
      service,
      messages: pkg.messages.filter(({ fullName }) => names.has(fullName)),
      enums: pkg.enums.filter(({ fullName }) => names.has(fullName)),
    });
    for (const service of pkg.services) {
      const reached = new Set<string>();
      const queue = service.methods.flatMap(({ requestType, responseType }) => [requestType, responseType]);
      for (let name = queue.shift(); name !== undefined; name = queue.shift()) {
        if (reached.has(name) || placed.has(name) || !name.startsWith(`${pkg.name}.`)) continue;
        reached.add(name);
        placed.add(name);
        const message = pkg.messages.find(({ fullName }) => fullName === name);
        queue.push(...(message?.fields.map(({ type }) => type) ?? []));
      }
      const slug = service.name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
      pages.push(page(`${slug}/`, service.name, service, reached));
    }
    const rest = new Set([...pkg.messages, ...pkg.enums].map(({ fullName }) => fullName).filter((n) => !placed.has(n)));
    // The package's own folder, since no service name gives an empty slug.
    if (rest.size > 0) pages.push(page("", `${pkg.name} types`, null, rest));
  }
  return pages;
}

export function hubSourceUrl(reference: HubReference, file: string, line: number | null): string {
  return `${reference.repository}/blob/${reference.tag}/${file}${line === null ? "" : `#L${line}`}`;
}

/** The type's name as its package writes it: short inside the package, full outside. */
export function hubTypeName(type: string, pkg: HubPackage): string {
  return type.startsWith(`${pkg.name}.`) ? type.slice(pkg.name.length + 1) : type;
}

/** The service as its `.proto` file declares it, without comments. */
export function serviceDefinition(service: HubService, pkg: HubPackage): string {
  const rpcs = service.methods.map((method) => {
    const request = `${method.clientStreaming ? "stream " : ""}${hubTypeName(method.requestType, pkg)}`;
    const response = `${method.serverStreaming ? "stream " : ""}${hubTypeName(method.responseType, pkg)}`;
    return `  rpc ${method.name}(${request}) returns (${response});`;
  });
  return [`service ${service.name} {`, ...rpcs, "}"].join("\n");
}

/** The Python module the client package generates for a `.proto` file, such as `librebots.hub.v1.guilds_pb2`. */
export function pythonModule(file: string, suffix: "_pb2" | "_pb2_grpc"): string {
  return `${file
    .slice(PROTO_ROOT.length)
    .replace(/\.proto$/, "")
    .replaceAll("/", ".")}${suffix}`;
}

export function pythonStub(service: HubService): string {
  return `${pythonModule(service.file, "_pb2_grpc")}.${service.name}Stub`;
}

/** The imports and the stub a bot needs for the service, on a channel from the client's `connect`. */
export function pythonSetup(reference: HubReference, service: HubService): string {
  const modules = new Set([pythonModule(service.file, "_pb2_grpc")]);
  for (const method of service.methods) {
    const message = pythonMessage(reference, method.requestType);
    if (message !== undefined) modules.add(message.module);
  }
  const byPackage = new Map<string, string[]>();
  for (const module of [...modules].sort()) {
    const dot = module.lastIndexOf(".");
    byPackage.set(module.slice(0, dot), [...(byPackage.get(module.slice(0, dot)) ?? []), module.slice(dot + 1)]);
  }
  const imports = [...byPackage].map(([from, names]) => `from ${from} import ${names.join(", ")}`);
  const stub = pythonStub(service).split(".").slice(-2).join(".");
  return `${imports.join("\n")}\n\nstub = ${stub}(channel)`;
}

/** The call in Python, or `null` when the request's Python class is not known. */
export function pythonCall(reference: HubReference, method: HubMethod): string | null {
  const message = pythonMessage(reference, method.requestType);
  const argument = method.clientStreaming
    ? "requests"
    : message && `${message.module.split(".").at(-1)}.${message.name}(${message.empty ? "" : "..."})`;
  if (argument === undefined) return null;
  const call = `stub.${method.name}(${argument})`;
  return method.serverStreaming ? `async for response in ${call}:\n    ...` : `response = await ${call}`;
}

interface PythonMessage {
  module: string;
  name: string;
  empty: boolean;
}

function pythonMessage(reference: HubReference, fullName: string): PythonMessage | undefined {
  const found = reference.packages.flatMap(({ messages }) => messages).find((message) => message.fullName === fullName);
  if (found !== undefined)
    return { module: pythonModule(found.file, "_pb2"), name: found.name, empty: found.fields.length === 0 };
  const name = fullName.slice(WELL_KNOWN_PACKAGE.length);
  const file = fullName.startsWith(WELL_KNOWN_PACKAGE) ? WELL_KNOWN_FILES[name] : undefined;
  return file === undefined ? undefined : { module: `google.protobuf.${file}_pb2`, name, empty: name === "Empty" };
}

const targetCache = new WeakMap<HubReference, Map<string, string>>();

/** The link, in the locale's docs, to a message, enum, service, call or enum value, by full or unique short name. */
export function hubTarget(reference: HubReference, name: string, locale: string | undefined): string | undefined {
  let targets = targetCache.get(reference);
  if (targets === undefined) {
    targets = new Map();
    const ambiguous = new Set<string>();
    const add = (key: string, href: string) => {
      if (targets?.has(key) && targets.get(key) !== href) ambiguous.add(key);
      targets?.set(key, href);
    };
    for (const page of hubPages(reference)) {
      const href = `${HUB_ROOT}${page.path}`;
      for (const type of [...page.messages, ...page.enums]) {
        add(type.fullName, `${href}#${type.name}`);
        add(type.name, `${href}#${type.name}`);
      }
      for (const value of page.enums.flatMap(({ values }) => values)) add(value.name, `${href}#${value.name}`);
      if (page.service === null) continue;
      add(page.service.fullName, href);
      add(page.service.name, href);
      for (const method of page.service.methods) {
        add(`${page.service.fullName}.${method.name}`, `${href}#${page.service.name}.${method.name}`);
        add(method.name, `${href}#${page.service.name}.${method.name}`);
      }
    }
    for (const key of ambiguous) targets.delete(key);
    targetCache.set(reference, targets);
  }
  if (name.startsWith(WELL_KNOWN_PACKAGE)) {
    return `${WELL_KNOWN}#${name
      .slice(WELL_KNOWN_PACKAGE.length)
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase()}`;
  }
  const href = targets.get(name);
  return href === undefined ? undefined : localHref(href, locale);
}

const IDENTIFIER = /[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/g;
const CODE_LIKE = [
  /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+$/,
  /^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$/,
  /^[A-Z][a-z0-9]+(?:[A-Z][a-z0-9]*)+$/,
];

/** Splits a proto comment into text and code: names written as in code are shown as code, linked when known. */
export function commentPieces(reference: HubReference, comment: string, locale: string | undefined): TextPiece[] {
  const pieces: TextPiece[] = [];
  let rest = 0;
  for (const match of comment.matchAll(IDENTIFIER)) {
    const word = match[0];
    if (!word.includes(".") && !CODE_LIKE.some((pattern) => pattern.test(word))) continue;
    if (match.index > rest) pieces.push({ text: comment.slice(rest, match.index) });
    const href = hubTarget(reference, word, locale);
    pieces.push(href === undefined ? { text: word, code: true } : { text: word, code: true, href });
    rest = match.index + word.length;
  }
  if (rest < comment.length) pieces.push({ text: comment.slice(rest) });
  return pieces;
}
