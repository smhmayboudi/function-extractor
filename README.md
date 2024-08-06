# function-extractor

This is a project to split a JavaScript or TypeScript file to multiple files based on functions.

## Test

```SHELL
pnpm run start
pnpm run start test-data.js
pnpm run start test-data.ts
```

## Debug

```SHELL
DEBUG=NODE pnpm run start
DEBUG=PARSE pnpm run start
DEBUG=FUNCTION pnpm run start
DEBUG=NODE,PARSE,FUNCTION pnpm run start
```
