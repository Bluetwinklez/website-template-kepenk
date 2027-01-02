# Development dependency review

Reviewed on 2027-01-02. This website ships static files from `public/`; Node dependencies are used for local administration, tests and the Firebase CLI, and are declared as development dependencies.

## Corrected dependency

Firebase's Node Firestore client pinned an old `@grpc/grpc-js` release. A scoped npm override selects **1.14.6**, matching the patched version already used by the Admin SDK. The lockfile is regenerated and the emulator suite verifies compatibility. Keep the override until the upstream Firestore dependency incorporates a patched version.

## Pinned overrides

`package.json` also pins glob **14.0.9**, minimatch **11.0.33**, uuid **11.1.1** and OpenTelemetry core **2.8.0** for the Firebase CLI. `scripts/patch-minimatch-consumers.cjs` adapts the CLI to minimatch 11 and stops the installation when Firebase Tools is not **15.34.2** or Superstatic is not **10.0.0**.

## Remaining upstream advisories

At this review, `npm audit` reports **7 development-tree findings: 1 high and 6 moderate**. The high finding is `tar`: the fixes are in version 8, while the Firebase CLI requires version 7. The moderate findings come from `glob` 14 and the packages that depend on it; the fixes are in version 15.

Neither major upgrade has been verified with this toolchain. No advisory has been suppressed and the test workflow does not claim a clean full dependency audit.

`npm audit --omit=dev` reports **zero findings** for the production Node dependency set. This describes this repository's npm classification; it does not certify browser SDKs, CDN assets, a deployed Firebase project, or freedom from security issues.

Use the CLI and emulators in a trusted development/CI environment. Do not expose their development services to untrusted networks or pass untrusted filesystem patterns to them. Track compatible upstream patches, refresh the lockfile, and rerun the full authorization suite before removing overrides or changing major versions.

## Reproduce

```bash
npm ci
npm run check
npm test
npm run test:rules
npm audit
npm audit --omit=dev
```

Rules tests require Java 21. They use the isolated `demo-kepenkpro` project and synthetic accounts, not production credentials or customer leads. Passing tests do not deploy server rules: production owners must deploy `firestore:rules,storage,hosting` and provision the administrator claim separately.
