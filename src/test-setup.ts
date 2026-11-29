import { configure } from "@testing-library/react";
import { beforeEach } from "vitest";

// App boot (auth gate, ports, sync provider) is slow when vitest runs many files in parallel.
configure({ asyncUtilTimeout: 10000 });

// Persisted UI state (cards view) must not leak between tests or --repeats runs.
beforeEach(() => globalThis.localStorage?.clear());
