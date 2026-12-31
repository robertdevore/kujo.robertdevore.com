## Where you are

You have a development goal; now establish an execution environment you can identify and reproduce. All captured course results use the official Kujo 1.12.0 release binary, not an unreleased checkout that happens to report the same version.

## Install and identify

Download the archive for your operating system and architecture from [the 1.12.0 release](https://github.com/kujolang/kujo/releases/tag/v1.12.0). Verify it against the published SHA-256 file before extracting it. Put the extracted `kujo` binary in a directory on your PATH. On Windows, use `kujo.exe` and verify the archive with `Get-FileHash -Algorithm SHA256`. On macOS use `shasum -a 256`; on Linux use `sha256sum`. Compare the full hash, not a prefix.

Run `kujo --version` and `kujo --help`. If your shell finds an older binary first, inspect your PATH before changing source code. The course verifier refuses versions other than 1.12.0, making version drift visible.

## Runtime contract

Save the example in a UTF-8 file ending in `.kujo`. Run `kujo check examples/02.kujo` before execution. The normal command uses the VM. For an explicit comparison use `kujo run --interpreter examples/02.kujo`. Interpreter mode is a fallback and diagnostic path, not a prerequisite for ordinary modules.

Kujo 1.12.0 accepts `--jit` and `--auto-jit` for compatibility. Both use checked Rust execution plans. Use `--vm` for ordinary bytecode. Run `kujo api` to explore builtins offline and `kujo check --strict` for extra diagnostics. Browser/WASM targeting is deferred; the online course therefore shows tested source and captured output instead of sending arbitrary code to a server.

## Read diagnostics as feedback

A syntax error occurs before execution; changing capabilities cannot fix it. A runtime error happens after parsing and may depend on input. A command-line usage error means the invocation itself was invalid. Later you will consume their distinct exit codes in automation.

## Editor setup

In VS Code, install [Kujo Language Tools](https://marketplace.visualstudio.com/items?itemName=kujolang.kujo-language-tools) from the Marketplace. Open `examples/02.kujo` to see syntax highlighting and the Kujo K in Explorer and tabs.

For Cursor, Windsurf (now Devin Desktop) or VSCodium, install the VSIX from the [editor setup guide](https://docs.kujolang.ai/learn/editor-support/). For Zed, follow the development extension instructions on the same page.

Use an editor integration that starts `kujo lsp` over standard input/output. Confirm the server binary is the same release your terminal uses. Keep diagnostics in the language server rather than writing editor-specific approximations of Kujo syntax. Lesson 21 returns to navigation, completion, and protocol limits.

## Working example

{{example}}

## Run it

From the course repository root, use the pinned Kujo 1.12.0 runtime.

{{command}}

{{output}}

## Break it and diagnose it

The parameter list is malformed. This is a parser failure; the body never runs.

{{broken}}

{{diagnostic}}

## Exercise

Install and identify the runtime, check and run the greeting, then run the interpreter comparison. Save the version and both outputs. Introduce a missing closing brace and identify the source location in the diagnostic.

## Checkpoint

- I can identify the exact binary I run.
- I use the VM as the normal execution path.
- I can separate a parser error from a runtime error.

## Published installation channels

Kujo 1.12.0 is published for Linux x64/arm64, macOS x64/arm64, and Windows x64. The runtime npm package selects the matching native binary:

```sh
npm install --global @kujolang/kujo-runtime@1.12.0
kujo --version
```

Expected output: `kujo 1.12.0`. Node/npm is needed for this installation route; ordinary Kujo programs run in the native runtime. Native archives are an alternative. You can also build the tagged source with Rust.

For a standalone native installation, `kujo upgrade` supports upgrading an existing 1.3+ runtime. For npm-managed installations, update through npm instead. These runtime packages are public; participant SDK packages are separate and remain private/unpublished.
