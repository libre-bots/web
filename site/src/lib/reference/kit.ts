import { localHref } from "../../config";
import data from "./kit.json";
import { sentences } from "./text";

export interface KitReference {
  distribution: string;
  package: string;
  summary: string;
  version: string;
  tag: string;
  repository: string;
  exports: string[];
  modules: KitModule[];
}

export interface KitModule {
  path: string;
  kind: "module" | "extension";
  docstring: string | null;
  file: string;
  symbols: KitSymbol[];
}

export interface KitSource {
  file: string;
  start: number | null;
  end: number | null;
}

interface KitObject {
  name: string;
  path: string;
  docstring: string | null;
  labels: string[];
  source: KitSource;
}

export interface KitParameter {
  name: string;
  kind: "positional-only" | "positional or keyword" | "variadic positional" | "keyword-only" | "variadic keyword";
  annotation: string | null;
  default: string | null;
}

export interface KitFunction extends KitObject {
  kind: "function";
  parameters: KitParameter[];
  returns: string | null;
}

export interface KitClass extends KitObject {
  kind: "class";
  bases: string[];
  keywords: Record<string, string>;
  members: KitSymbol[];
}

export interface KitAttribute extends KitObject {
  kind: "attribute";
  annotation: string | null;
  value: string | null;
}

export type KitSymbol = KitFunction | KitClass | KitAttribute;

export const KIT = data as KitReference;
export const KIT_ROOT = "/docs/reference/kit/";

const LINE_LENGTH = 80;

/** The module's page below the kit's root, such as `config/` or `ext/presence/`. */
export function kitModulePath(reference: KitReference, module: KitModule): string {
  return `${module.path.slice(reference.package.length + 1).replaceAll(".", "/")}/`;
}

export function kitSymbolId(symbol: KitSymbol, owner?: KitClass): string {
  return owner === undefined ? symbol.name : `${owner.name}.${symbol.name}`;
}

export function kitSourceUrl(reference: KitReference, source: KitSource): string {
  const lines = source.start === null ? "" : `#L${source.start}${source.end === null ? "" : `-L${source.end}`}`;
  return `${reference.repository}/blob/${reference.tag}/${source.file}${lines}`;
}

/** How a reader imports the symbol: from the package when it exports it, else from its module. */
export function kitImport(reference: KitReference, module: KitModule, symbol: KitSymbol): string {
  const from = reference.exports.includes(symbol.name) ? reference.package : module.path;
  return `from ${from} import ${symbol.name}`;
}

export function kitKindLabel(symbol: KitSymbol): string {
  if (symbol.kind === "class") return "class";
  if (symbol.kind === "attribute") return symbol.labels.includes("property") ? "property" : "attribute";
  const kind = symbol.labels.includes("classmethod") ? "classmethod" : "function";
  return symbol.labels.includes("async") ? `async ${kind}` : kind;
}

export function isConstructor(symbol: KitSymbol): symbol is KitFunction {
  return symbol.kind === "function" && symbol.name === "__init__";
}

export function kitMethods(owner: KitClass): KitFunction[] {
  return owner.members.filter((member): member is KitFunction => member.kind === "function" && !isConstructor(member));
}

export function kitAttributes(owner: KitClass): KitAttribute[] {
  return owner.members.filter((member): member is KitAttribute => member.kind === "attribute");
}

/** The parameters a caller passes: without `self` or `cls` for a method. */
export function callerParameters(fn: KitFunction, owner?: KitClass): KitParameter[] {
  const first = fn.parameters[0];
  const bound = owner !== undefined && first !== undefined && (first.name === "self" || first.name === "cls");
  return bound ? fn.parameters.slice(1) : fn.parameters;
}

/** The attribute's value when the class body or module sets it, not one assigned in `__init__`. */
export function attributeDefault(attribute: KitAttribute): string | null {
  const declared = attribute.labels.includes("class-attribute") || attribute.labels.includes("module-attribute");
  return declared ? attribute.value : null;
}

/** The sentences of the docstring that name the parameter or attribute in backticks. */
export function describedBy(docstring: string | null, name: string): string | null {
  if (docstring === null) return null;
  const naming = sentences(docstring).filter((sentence) => sentence.includes(`\`${name}\``));
  return naming.length === 0 ? null : naming.join(" ");
}

export interface RaisedException {
  name: string;
  when: string;
}

/** The exceptions a docstring says are raised, each with the sentence that says so. */
export function raisedExceptions(docstring: string | null): RaisedException[] {
  if (docstring === null) return [];
  const raised: RaisedException[] = [];
  for (const sentence of sentences(docstring)) {
    if (!/\braise[sd]?\b/i.test(sentence)) continue;
    for (const [, name] of sentence.matchAll(/`([\w.]*(?:Error|Exception))`/g)) {
      if (name !== undefined && !raised.some((known) => known.name === name)) raised.push({ name, when: sentence });
    }
  }
  return raised;
}

export function kitSignature(symbol: KitSymbol): string {
  if (symbol.kind === "function") return functionSignature(symbol);
  if (symbol.kind === "attribute") return attributeLine(symbol);
  const values = [...symbol.bases, ...Object.entries(symbol.keywords).map(([key, value]) => `${key}=${value}`)];
  const header = wrapped(`class ${symbol.name}`, values.length === 0 ? null : values, ":");
  const body = [
    ...kitAttributes(symbol)
      .filter((attribute) => !attribute.labels.includes("property") && declaredInBody(symbol, attribute))
      .map(attributeLine),
    ...symbol.members.filter(isConstructor).map(functionSignature),
  ];
  if (body.length === 0) return `${header} ...`;
  return [header, ...body.map((line) => line.replace(/^/gm, "    "))].join("\n");
}

function functionSignature(fn: KitFunction): string {
  const decorators = ["classmethod", "staticmethod"].filter((label) => fn.labels.includes(label));
  const start = `${fn.labels.includes("async") ? "async " : ""}def ${fn.name}`;
  const end = `${fn.returns === null ? "" : ` -> ${fn.returns}`}: ...`;
  return [...decorators.map((name) => `@${name}`), wrapped(start, parameterList(fn.parameters), end)].join("\n");
}

function parameterList(parameters: KitParameter[]): string[] {
  const items: string[] = [];
  let starred = false;
  parameters.forEach((parameter, index) => {
    if (parameter.kind === "keyword-only" && !starred) items.push("*");
    if (parameter.kind === "variadic positional" || parameter.kind === "keyword-only") starred = true;
    items.push(parameterText(parameter));
    if (parameter.kind === "positional-only" && parameters[index + 1]?.kind !== "positional-only") items.push("/");
  });
  return items;
}

function parameterText(parameter: KitParameter): string {
  const stars = parameter.kind === "variadic positional" ? "*" : parameter.kind === "variadic keyword" ? "**" : "";
  const annotation = parameter.annotation === null ? "" : `: ${parameter.annotation}`;
  const value =
    parameter.default === null || stars !== ""
      ? ""
      : parameter.annotation === null
        ? `=${parameter.default}`
        : ` = ${parameter.default}`;
  return `${stars}${parameter.name}${annotation}${value}`;
}

function attributeLine(attribute: KitAttribute): string {
  const value = attributeDefault(attribute);
  return `${attribute.name}${attribute.annotation === null ? "" : `: ${attribute.annotation}`}${value === null ? "" : ` = ${value}`}`;
}

function declaredInBody(owner: KitClass, attribute: KitAttribute): boolean {
  const line = attribute.source.start ?? 0;
  return !owner.members.some(
    ({ kind, source }) =>
      kind === "function" && source.start !== null && source.end !== null && line >= source.start && line <= source.end,
  );
}

function wrapped(start: string, items: string[] | null, end: string): string {
  if (items === null) return `${start}${end}`;
  const line = `${start}(${items.join(", ")})${end}`;
  if (line.length <= LINE_LENGTH) return line;
  return `${start}(\n${items.map((item) => `    ${item},`).join("\n")}\n)${end}`;
}

/** Finds the page and anchor, in the locale's docs, of a name as a docstring or annotation in `module` writes it. */
export function kitResolver(
  reference: KitReference,
  module: KitModule,
  locale: string | undefined,
  owner?: KitClass,
): (name: string) => string | undefined {
  const page = localHref(`${KIT_ROOT}${kitModulePath(reference, module)}`, locale);
  return (name) => {
    const local = owner?.members.find((member) => member.name === name && member.kind === "function");
    if (local !== undefined && owner !== undefined) return `${page}#${kitSymbolId(local, owner)}`;
    const own = module.symbols.find((symbol) => symbol.name === name);
    if (own !== undefined) return `${page}#${own.name}`;
    return kitTarget(reference, name.startsWith(`${reference.package}.`) ? name : name.replace(/^kit\./, ""), locale);
  };
}

/** The page and anchor, in the locale's docs, of a kit name: a module, an exported symbol or `Class.method`. */
export function kitTarget(reference: KitReference, name: string, locale: string | undefined): string | undefined {
  const href = kitTargets(reference).get(name);
  return href === undefined ? undefined : localHref(href, locale);
}

const targetCache = new WeakMap<KitReference, Map<string, string>>();

function kitTargets(reference: KitReference): Map<string, string> {
  const cached = targetCache.get(reference);
  if (cached !== undefined) return cached;
  const targets = new Map<string, string>();
  const ambiguous = new Set<string>();
  const add = (name: string, href: string) => {
    if (targets.has(name) && targets.get(name) !== href) ambiguous.add(name);
    targets.set(name, href);
  };
  for (const module of reference.modules) {
    const page = `${KIT_ROOT}${kitModulePath(reference, module)}`;
    add(module.path, page);
    for (const symbol of module.symbols) {
      add(symbol.name, `${page}#${symbol.name}`);
      add(`${module.path}.${symbol.name}`, `${page}#${symbol.name}`);
      if (reference.exports.includes(symbol.name)) add(`${reference.package}.${symbol.name}`, `${page}#${symbol.name}`);
      if (symbol.kind !== "class") continue;
      for (const method of kitMethods(symbol))
        add(`${symbol.name}.${method.name}`, `${page}#${kitSymbolId(method, symbol)}`);
    }
  }
  for (const name of ambiguous) targets.delete(name);
  targetCache.set(reference, targets);
  return targets;
}
