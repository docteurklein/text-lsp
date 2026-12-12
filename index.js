#!/usr/bin/env node

import {
  createConnection,
  InitializeResult,
  TextDocumentSyncKind,
  TextDocuments,
} from "vscode-languageserver/node.js";
import { TextDocument } from "vscode-languageserver-textdocument";

const connection = createConnection();

const documents = new TextDocuments(TextDocument);

connection.onInitialize(() => {
  const result = {
    capabilities: {
      textDocumentSync: TextDocumentSyncKind.Incremental,
      completionProvider: {
        triggerCharacters: [""],
      },
    },
  };

  return result;
});

connection.onCompletion((params) => {
  const doc = documents.get(params.textDocument.uri);

  if (!doc) {
    return null;
  }

  const lines = doc.getText().split("\n");
  const items = Array.from(new Set(lines
    .flatMap((x) => x.split(" "))
    .filter(x => x.trim().length > 0)))
    .map(x => ({
      label: x,
      data: x,
    }))
  ;

  return {
    isIncomplete: true,
    items,
  };
});

documents.listen(connection);

// Listen on the connection
connection.listen();
