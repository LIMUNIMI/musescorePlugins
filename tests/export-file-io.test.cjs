const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(
    path.join(__dirname, "..", "ExportToIEEE1599_MuseScore4_v1_1.qml"), "utf8"
);

/** Load the actual QML function in a JS context, stopping at its next peer. */
function loadFunction(name, context) {
    const start = source.indexOf("    function " + name + "(");
    assert.notEqual(start, -1);
    const end = source.indexOf("\n    }", start);
    assert.notEqual(end, -1);
    vm.runInContext(source.slice(start, end + 6), context);
}

for (const [url, expected] of [
    ["file:///C:/Users/test/OneDrive/My%20Plugins/", "C:/Users/test/OneDrive/My Plugins/"],
    ["file:///home/test/My%20Plugins/", "/home/test/My Plugins/"],
    ["file:///Users/test/Plugins/", "/Users/test/Plugins/"],
    ["file://server/share/My%20Plugins/", "//server/share/My Plugins/"],
    ["file://localhost/home/test/Plugins/", "/home/test/Plugins/"],
    ["C:/Users/test/100%/Plugins", "C:/Users/test/100%/Plugins"]
]) {
    test("Converts plugin location: " + url, () => {
        const context = vm.createContext({});
        loadFunction("localPathFromUrl", context);
        assert.equal(context.localPathFromUrl(url), expected);
    });
}

test("Uses the plugin location on 4.7.8 instead of guessing Documents", () => {
    const context = vm.createContext({
        xmlWriter: {},
        Qt: { resolvedUrl: () => "file:///C:/Users/test/OneDrive/Documents/MuseScore4/Plugins/" }
    });
    loadFunction("localPathFromUrl", context);
    loadFunction("defaultExportDirectory", context);
    assert.equal(context.defaultExportDirectory(),
        "C:/Users/test/OneDrive/Documents/MuseScore4/Plugins/");
});

test("Uses configured Scores on hosts providing the newer API", () => {
    const context = vm.createContext({
        xmlWriter: { userProjectsPath: () => "D:/Custom Scores" },
        Qt: { resolvedUrl: () => { throw new Error("Unexpected fallback"); } }
    });
    loadFunction("defaultExportDirectory", context);
    assert.equal(context.defaultExportDirectory(), "D:/Custom Scores");
});

test("Falls back to the plugin location if the configured Scores path is empty", () => {
    const context = vm.createContext({
        xmlWriter: { userProjectsPath: () => "" },
        Qt: { resolvedUrl: () => "file:///home/test/Plugins/" }
    });
    loadFunction("localPathFromUrl", context);
    loadFunction("defaultExportDirectory", context);
    assert.equal(context.defaultExportDirectory(), "/home/test/Plugins/");
});

/** Supply only the score/UI API used by createXML, recording observable effects. */
function exportContext(writeResult, writeError) {
    const events = [];
    const context = vm.createContext({
        textFieldFileName: { text: "Score.xml" },
        textFieldFilePath: { text: "C:/Allowed" },
        checkEnableExport: { checked: false },
        crlf: "\r\n",
        version: "4.0",
        lastWriteError: "stale error",
        createDocType: () => "",
        createGeneral: () => "<general/>",
        createLogic: () => "<logic/>",
        qsTr: text => ({ arg: value => text.replace("%1", value) }),
        console: { log: () => {} },
        errorDialog: { openErrorDialog: message => events.push(["error", message]) },
        endDialog: { open: () => events.push(["success"]) },
        xmlWriter: {
            write: xml => {
                events.push(["write", xml]);
                if (writeError)
                    context.lastWriteError = writeError;
                return writeResult;
            }
        }
    });
    // createXML is tab-indented, unlike the path helpers.
    const start = source.indexOf("\tfunction createXML(");
    const end = source.indexOf("\n\t}", start);
    assert.notEqual(start, -1);
    assert.notEqual(end, -1);
    vm.runInContext(source.slice(start, end + 3), context);
    return { context, events };
}

for (const detail of ["File write blocked: path is outside allowed directories", ""]) {
    test("Failed write shows an error, never success: " + (detail || "no signal"), () => {
        const { context, events } = exportContext(false, detail);
        context.createXML();
        assert.deepEqual(events.map(event => event[0]), ["write", "error"]);
        assert.match(events[1][1], /C:\/Allowed\/Score.xml/);
        assert.match(events[1][1], /Settings > Folders/);
        assert.ok(!events[1][1].includes("stale error"));
        if (detail)
            assert.ok(events[1][1].includes(detail));
    });
}

test("Successful write uses the requested destination and shows success once", () => {
    const { context, events } = exportContext(true);
    context.createXML();
    assert.equal(context.xmlWriter.source, "C:/Allowed/Score.xml");
    assert.deepEqual(events.map(event => event[0]), ["write", "success"]);
    assert.match(events[0][1], /^<\?xml[^\r\n]*\r\n<ieee1599[\s\S]*<\/ieee1599>$/);
});

test("Export can succeed after a failed attempt without retaining its error", () => {
    const { context, events } = exportContext(false, "blocked");
    context.createXML();
    context.xmlWriter.write = () => true;
    context.createXML();
    assert.equal(context.lastWriteError, "");
    assert.deepEqual(events.map(event => event[0]), ["write", "error", "success"]);
});
