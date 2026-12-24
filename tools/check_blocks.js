// Runs `pxt build`, but also feeds the compile options to MakeCode's
// TypeScript -> Blocks decompiler and reports anything that would be grey.
// usage (from the project folder, after 'pxt target arcade'):  node tools/check_blocks.js
const path = require("path");
const fs = require("fs");
const proj = process.cwd();
const targetdir = path.join(proj, "node_modules", "pxt-arcade");
const cli = require(path.join(proj, "node_modules", "pxt-core", "built", "pxt.js"));

// Blocks silently drops a variable that starts at 0, false, "", null or [] inside a
// function, and shares it between calls, so its old value carries over. Find those.
function lostResets(program) {
    const file = program.getSourceFile("main.ts");
    const lines = [];
    const visit = (node, inside) => {
        if (inside && node.kind === ts.SyntaxKind.VariableStatement) {
            for (const d of node.declarationList.declarations) {
                const start = d.initializer ? d.initializer.getText() : "";
                if (["", "0", "false", '""', "''", "null", "[]"].includes(start)) {
                    lines.push((file.getLineAndCharacterOfPosition(d.getStart()).line + 1) + ": " + d.getText());
                }
            }
        }
        ts.forEachChild(node, child => visit(child, inside || ts.isFunctionLike(node)));
    };
    visit(file, false);
    return lines;
}

// Blocks ignores capitals in variable names, so "hearts" and "HEARTS" become one variable.
function sameButForCapitals(program) {
    const names = {};
    const clashes = new Set();
    const visit = node => {
        // sprite kinds have their own type in Blocks, so they never merge with variables
        if (ts.isModuleDeclaration(node)) return;
        if ((ts.isVariableDeclaration(node) || ts.isParameter(node)) && ts.isIdentifier(node.name)) {
            const name = node.name.text;
            const key = name.toLowerCase();
            if (names[key] && names[key] !== name) clashes.add(names[key] + " / " + name);
            names[key] = names[key] || name;
        }
        ts.forEachChild(node, visit);
    };
    visit(program.getSourceFile("main.ts"));
    return [...clashes];
}

const origCompile = pxtc.compile;
pxtc.compile = function (opts) {
    const res = origCompile.apply(this, arguments);
    try {
        const o = Object.assign({}, opts, { ast: true });
        const program = pxtc.getTSProgram(o);
        const lost = lostResets(program);
        if (lost.length) {
            console.log("RESETS LOST IN BLOCKS: declare these at the top of main.ts and set them with a plain 'x = 0'\n  " + lost.join("\n  "));
            process.on("exit", () => { process.exitCode = 1; });
        } else {
            console.log("RESETS OK");
        }
        const clashes = sameButForCapitals(program);
        if (clashes.length) {
            console.log("NAMES MERGED IN BLOCKS: rename one of each pair\n  " + clashes.join("\n  "));
            process.on("exit", () => { process.exitCode = 1; });
        } else {
            console.log("NAMES OK");
        }
        const dec = pxtc.decompile(program, o, "main.ts");
        const xml = dec.outfiles && dec.outfiles["main.blocks"];
        if (!dec.success || !xml) {
            console.log("DECOMPILE FAILED", JSON.stringify(dec.diagnostics, null, 2));
        } else {
            fs.writeFileSync(path.join(proj, "built", "main.decompiled.blocks"), xml);
            const grey = (xml.match(/typescript_statement|typescript_expression/g) || []).length;
            console.log("DECOMPILE OK; grey (JavaScript-only) blocks:", grey);
            const re = /<block type="typescript_(statement|expression)"[\s\S]*?<\/block>/g;
            let m;
            while ((m = re.exec(xml))) console.log("---\n" + m[0].slice(0, 600));
        }
    } catch (e) {
        console.log("DECOMPILE ERROR", e && e.stack || e);
    }
    return res;
};
cli.mainCli(targetdir, ["build"]);
