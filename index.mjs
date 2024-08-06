import debug from "debug";
import fs from "fs";
import swc from "@swc/core";
import util from "util";
import { argv } from "process";

const debugNode = debug("NODE");
const debugParse = debug("PARSE");
const debugFunction = debug("FUNCTION");

const extractFunctions = (node, functions = []) => {
  debugNode(util.inspect(node, { depth: null }));
  if (
    node.type === "VariableDeclaration" &&
    node.declarations &&
    node.declarations.length > 0
  ) {
    node.declarations.forEach((declaration) => {
      if (
        declaration.init &&
        (declaration.init.type === "FunctionExpression" ||
          declaration.init.type === "ArrowFunctionExpression")
      ) {
        const node = {
          type: "VariableDeclaration",
          span: { start: 0, end: 0 },
          ctxt: 0,
          kind: "const",
          declare: false,
          declarations: [declaration],
        };
        // Check a function which have these inputs: (req, res) || (req, res, next)
        if (
          (declaration.init.params.length === 2 + 1 &&
            declaration.init.params[0].type === "Identifier" &&
            declaration.init.params[0].value === "req" &&
            declaration.init.params[1].type === "Identifier" &&
            declaration.init.params[1].value === "res") ||
          (declaration.init.params === 3 + 1 &&
            declaration.init.params[0].type === "Identifier" &&
            declaration.init.params[0].value === "req" &&
            declaration.init.params[1].type === "Identifier" &&
            declaration.init.params[1].value === "res" &&
            declaration.init.params[2].type === "Identifier" &&
            declaration.init.params[2].value === "next")
        ) {
        }
        functions.push({ id: declaration.id.value, node });
      }
    });
  } else if (node.type === "FunctionDeclaration") {
    functions.push({ id: node.id ? node.id.value : null, node });
  }

  for (const key in node) {
    if (node[key] && typeof node[key] === "object") {
      extractFunctions(node[key], functions);
    }
  }

  return functions;
};

const inputFile = argv[2] ?? "test-data.js";
const inputCode = fs.readFileSync(inputFile, "utf-8");

let syntax = "";
if (0 < inputFile.search(".js")) {
  syntax = "ecmascript";
} else if (0 < inputFile.search(".ts")) {
  syntax = "typescript";
}

const ast = swc.parseSync(inputCode, { syntax, comments: true, script: true });
debugParse(util.inspect(ast, { depth: null }));

extractFunctions(ast).forEach(({ node }, index) => {
  debugFunction(util.inspect(node, { depth: null }));
  const module = {
    type: "Module",
    span: { start: 0, end: 0 },
    body: [node],
    interpreter: null,
  };
  const { code } = swc.printSync(module);
  console.log(index, code);
});
