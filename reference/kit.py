from __future__ import annotations

import hashlib
import io
import json
import tempfile
import tomllib
import urllib.request
import zipfile
from pathlib import Path
from typing import Any

import griffe

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "site/src/lib/reference/kit.json"
DISTRIBUTION = "librebots-kit"
PACKAGE = "librebots.kit"
REPOSITORY = "https://github.com/libre-bots/kit"
SOURCE_ROOT = "src"
TIMEOUT = 30


def main() -> None:
    version = tomllib.loads((ROOT / "reference/versions.toml").read_text())["kit"]
    with tempfile.TemporaryDirectory() as temporary:
        folder = Path(temporary).resolve()
        summary = extract_wheel(version, folder)
        package = griffe.load(PACKAGE, search_paths=[folder], resolve_aliases=True, resolve_external=False)
        reference = {
            "distribution": DISTRIBUTION,
            "package": PACKAGE,
            "summary": summary,
            "version": version,
            "tag": f"v{version}",
            "repository": REPOSITORY,
            "exports": list(package.exports or []),
            "modules": export_modules(package, folder) + extension_modules(package, folder),
        }
    OUTPUT.write_text(json.dumps(reference, indent=2, ensure_ascii=False) + "\n")


def extract_wheel(version: str, folder: Path) -> str:
    with urllib.request.urlopen(f"https://pypi.org/pypi/{DISTRIBUTION}/{version}/json", timeout=TIMEOUT) as response:
        release = json.load(response)
    wheel = next(file for file in release["urls"] if file["packagetype"] == "bdist_wheel")
    with urllib.request.urlopen(wheel["url"], timeout=TIMEOUT) as response:
        data = response.read()
    if hashlib.sha256(data).hexdigest() != wheel["digests"]["sha256"]:
        raise SystemExit(f"{wheel['filename']} does not match the hash PyPI lists")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        archive.extractall(folder, [name for name in archive.namelist() if name.endswith(".py")])
    return release["info"]["summary"]


def export_modules(package: griffe.Module, folder: Path) -> list[dict[str, Any]]:
    by_module: dict[str, list[griffe.Object]] = {}
    for name in package.exports or []:
        target = exported_object(package, name)
        by_module.setdefault(target.module.path, []).append(target)
    return [
        module_entry(package.modules_collection[path], "module", symbols, folder)
        for path, symbols in sorted(by_module.items())
    ]


def extension_modules(package: griffe.Module, folder: Path) -> list[dict[str, Any]]:
    extensions = package["ext"]
    return [
        module_entry(module, "extension", [exported_object(module, name) for name in module.exports or []], folder)
        for _, module in sorted(extensions.modules.items())
    ]


def exported_object(module: griffe.Module, name: str) -> griffe.Object:
    member = module[name]
    return member.final_target if isinstance(member, griffe.Alias) else member


def module_entry(module: griffe.Module, kind: str, symbols: list[griffe.Object], folder: Path) -> dict[str, Any]:
    return {
        "path": module.path,
        "kind": kind,
        "docstring": module.docstring.value if module.docstring else None,
        "file": source_file(module, folder),
        "symbols": [symbol_entry(symbol, folder) for symbol in sorted(symbols, key=lambda symbol: symbol.lineno or 0)],
    }


def symbol_entry(symbol: griffe.Object, folder: Path) -> dict[str, Any]:
    entry: dict[str, Any] = {
        "kind": symbol.kind.value,
        "name": symbol.name,
        "path": symbol.path,
        "docstring": symbol.docstring.value if symbol.docstring else None,
        "labels": sorted(symbol.labels),
        "source": {"file": source_file(symbol, folder), "start": symbol.lineno, "end": symbol.endlineno},
    }
    if isinstance(symbol, griffe.Function):
        entry["parameters"] = [parameter_entry(parameter, symbol) for parameter in symbol.parameters]
        entry["returns"] = str(symbol.returns) if symbol.returns is not None else None
    elif isinstance(symbol, griffe.Class):
        entry["bases"] = [str(base) for base in symbol.bases]
        entry["keywords"] = {name: str(value) for name, value in symbol.keywords.items()}
        members = sorted(
            (
                member
                for member in symbol.members.values()
                if not member.is_alias
                and not member.inherited
                and (member.name == "__init__" or not member.name.startswith("_"))
            ),
            key=lambda member: member.lineno or 0,
        )
        entry["members"] = [symbol_entry(member, folder) for member in members]
    elif isinstance(symbol, griffe.Attribute):
        entry["annotation"] = str(symbol.annotation) if symbol.annotation is not None else None
        entry["value"] = str(symbol.value) if symbol.value is not None else None
    return entry


def parameter_entry(parameter: griffe.Parameter, function: griffe.Function) -> dict[str, Any]:
    default = parameter.default
    # A private module constant such as `_INTERVAL` means nothing to a reader; its value does.
    if isinstance(default, griffe.ExprName) and default.name.startswith("_"):
        constant = function.module.members.get(default.name)
        if isinstance(constant, griffe.Attribute) and constant.value is not None:
            default = constant.value
    return {
        "name": parameter.name,
        "kind": parameter.kind.value if parameter.kind else "positional or keyword",
        "annotation": str(parameter.annotation) if parameter.annotation is not None else None,
        "default": str(default) if default is not None else None,
    }


def source_file(symbol: griffe.Object, folder: Path) -> str:
    filepath = symbol.filepath
    assert isinstance(filepath, Path)
    return f"{SOURCE_ROOT}/{filepath.relative_to(folder).as_posix()}"


if __name__ == "__main__":
    main()
