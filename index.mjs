import swc from "@swc/core";
import fs from "fs";
import { argv } from "process";
import util from "util";

const extractFunctions = (node, functions = []) => {
  // console.log(util.inspect(node, { depth: null }));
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
        const template = {
          type: "VariableDeclaration",
          span: { start: 0, end: 0 },
          ctxt: 0,
          kind: "const",
          declare: false,
          declarations: [declaration],
        };
        functions.push({ id: declaration.id.value, node: template });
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

const inputFile = "test-data.js";
// const inputFile = "/Users/smhmayboudi/Developer/nizek/dabdoob-core/src/controllers/orderController.js";
const inputCode = fs.readFileSync(argv[2] ?? inputFile, "utf-8");

let syntax = "";
if (0 < argv[2].search(".js")) {
  syntax = "ecmascript";
} else if (0 < argv[2].search(".ts")) {
  syntax = "typescript";
}

const ast = swc.parseSync(inputCode, {
  syntax,
  comments: true,
  script: true,
});
// console.log(util.inspect(ast, { depth: null }));

const functions = extractFunctions(ast);

functions.forEach(({ node }, index) => {
  // console.log(util.inspect(node, { depth: null }));
  const template = {
    type: "Module",
    span: { start: 0, end: 0 },
    body: [node],
    interpreter: null,
  };
  const { code } = swc.printSync(template);
  console.log(index, code);
});
