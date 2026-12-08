from __future__ import annotations

import io
import json
import tarfile
import tempfile
import tomllib
import urllib.request
from importlib import resources
from pathlib import Path
from typing import Any

from google.protobuf import descriptor_pb2
from grpc_tools import protoc

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "site/src/lib/reference/hub.json"
DISTRIBUTION = "librebots-hub"
REPOSITORY = "https://github.com/libre-bots/hub"
PROTO_ROOT = "proto"
TIMEOUT = 30

FieldType = descriptor_pb2.FieldDescriptorProto.Type
FieldLabel = descriptor_pb2.FieldDescriptorProto.Label

# Positions of the repeated fields in descriptor.proto, which source locations use as their path.
FILE_MESSAGES, FILE_ENUMS, FILE_SERVICES = 4, 5, 6
MESSAGE_FIELDS, MESSAGE_NESTED, MESSAGE_ENUMS = 2, 3, 4
ENUM_VALUES, SERVICE_METHODS = 2, 2


def main() -> None:
    version = tomllib.loads((ROOT / "reference/versions.toml").read_text())["hub"]
    with urllib.request.urlopen(f"https://pypi.org/pypi/{DISTRIBUTION}/{version}/json", timeout=TIMEOUT) as response:
        summary = json.load(response)["info"]["summary"]
    with tempfile.TemporaryDirectory() as temporary:
        folder = Path(temporary).resolve()
        files = extract_protos(version, folder)
        descriptors = compile_protos(folder, files)
    packages: dict[str, dict[str, list[dict[str, Any]]]] = {}
    for descriptor in sorted(descriptors.file, key=lambda descriptor: descriptor.name):
        package = packages.setdefault(descriptor.package, {"services": [], "messages": [], "enums": []})
        add_file(package, descriptor)
    reference = {
        "distribution": DISTRIBUTION,
        "summary": summary,
        "version": version,
        "tag": f"v{version}",
        "repository": REPOSITORY,
        "packages": [{"name": name, **package} for name, package in sorted(packages.items())],
    }
    OUTPUT.write_text(json.dumps(reference, indent=2, ensure_ascii=False) + "\n")


def extract_protos(version: str, folder: Path) -> list[str]:
    url = f"https://codeload.github.com/libre-bots/hub/tar.gz/refs/tags/v{version}"
    with urllib.request.urlopen(url, timeout=TIMEOUT) as response:
        data = response.read()
    files: list[str] = []
    with tarfile.open(fileobj=io.BytesIO(data)) as archive:
        for member in archive.getmembers():
            _, _, path = member.name.partition("/")
            if member.isfile() and path.startswith(f"{PROTO_ROOT}/") and path.endswith(".proto"):
                member.name = path
                archive.extract(member, folder, filter="data")
                files.append(path.removeprefix(f"{PROTO_ROOT}/"))
    if not files:
        raise SystemExit(f"v{version} of the hub has no .proto files under {PROTO_ROOT}/")
    return sorted(files)


def compile_protos(folder: Path, files: list[str]) -> descriptor_pb2.FileDescriptorSet:
    output = folder / "descriptors.pb"
    well_known = resources.files("grpc_tools") / "_proto"
    arguments = [
        "protoc",
        f"--proto_path={folder / PROTO_ROOT}",
        f"--proto_path={well_known}",
        "--include_source_info",
        f"--descriptor_set_out={output}",
        *files,
    ]
    if protoc.main(arguments) != 0:
        raise SystemExit("protoc could not compile the hub's .proto files")
    return descriptor_pb2.FileDescriptorSet.FromString(output.read_bytes())


def add_file(package: dict[str, list[dict[str, Any]]], descriptor: descriptor_pb2.FileDescriptorProto) -> None:
    locations = {tuple(location.path): location for location in descriptor.source_code_info.location}
    file = f"{PROTO_ROOT}/{descriptor.name}"
    prefix = descriptor.package

    def described(path: tuple[int, ...]) -> dict[str, Any]:
        location = locations.get(path)
        if location is None:
            return {"comment": None, "line": None}
        comment = location.leading_comments or location.trailing_comments
        return {"comment": comment_text(comment), "line": location.span[0] + 1}

    def add_enum(enum: descriptor_pb2.EnumDescriptorProto, path: tuple[int, ...], scope: str) -> None:
        package["enums"].append(
            {
                "name": f"{scope}{enum.name}",
                "fullName": f"{prefix}.{scope}{enum.name}",
                "file": file,
                **described(path),
                "values": [
                    {"name": value.name, "number": value.number, **described((*path, ENUM_VALUES, index))}
                    for index, value in enumerate(enum.value)
                ],
            }
        )

    def add_message(message: descriptor_pb2.DescriptorProto, path: tuple[int, ...], scope: str) -> None:
        name = f"{scope}{message.name}"
        if message.options.map_entry:
            return
        maps = {f".{prefix}.{name}.{nested.name}": nested for nested in message.nested_type if nested.options.map_entry}
        package["messages"].append(
            {
                "name": name,
                "fullName": f"{prefix}.{name}",
                "file": file,
                **described(path),
                "fields": [
                    field_entry(field, message, maps) | described((*path, MESSAGE_FIELDS, index))
                    for index, field in enumerate(message.field)
                ],
            }
        )
        for index, nested in enumerate(message.nested_type):
            add_message(nested, (*path, MESSAGE_NESTED, index), f"{name}.")
        for index, enum in enumerate(message.enum_type):
            add_enum(enum, (*path, MESSAGE_ENUMS, index), f"{name}.")

    for index, service in enumerate(descriptor.service):
        path = (FILE_SERVICES, index)
        package["services"].append(
            {
                "name": service.name,
                "fullName": f"{prefix}.{service.name}",
                "file": file,
                **described(path),
                "methods": [
                    {
                        "name": method.name,
                        "requestType": method.input_type.removeprefix("."),
                        "responseType": method.output_type.removeprefix("."),
                        "clientStreaming": method.client_streaming,
                        "serverStreaming": method.server_streaming,
                        **described((*path, SERVICE_METHODS, method_index)),
                    }
                    for method_index, method in enumerate(service.method)
                ],
            }
        )
    for index, message in enumerate(descriptor.message_type):
        add_message(message, (FILE_MESSAGES, index), "")
    for index, enum in enumerate(descriptor.enum_type):
        add_enum(enum, (FILE_ENUMS, index), "")


def field_entry(
    field: descriptor_pb2.FieldDescriptorProto,
    message: descriptor_pb2.DescriptorProto,
    maps: dict[str, descriptor_pb2.DescriptorProto],
) -> dict[str, Any]:
    entry: dict[str, Any] = {"name": field.name, "number": field.number, "type": type_name(field), "label": None}
    if field.type_name in maps:
        key, value = maps[field.type_name].field
        entry |= {"type": type_name(value), "label": "map", "keyType": type_name(key)}
    elif field.label == FieldLabel.LABEL_REPEATED:
        entry["label"] = "repeated"
    elif field.proto3_optional:
        entry["label"] = "optional"
    elif field.HasField("oneof_index"):
        entry["oneof"] = message.oneof_decl[field.oneof_index].name
    return entry


def type_name(field: descriptor_pb2.FieldDescriptorProto) -> str:
    if field.type in (FieldType.TYPE_MESSAGE, FieldType.TYPE_ENUM):
        return field.type_name.removeprefix(".")
    return FieldType.Name(field.type).removeprefix("TYPE_").lower()


def comment_text(comment: str) -> str | None:
    paragraphs = [" ".join(line.strip() for line in block.splitlines()) for block in comment.strip().split("\n\n")]
    return "\n\n".join(paragraph for paragraph in paragraphs if paragraph) or None


if __name__ == "__main__":
    main()
