export type Rule = {
  id: string;
  file: string;
  description: string;
  globs: readonly string[];
  alwaysApply: boolean;
  title: string;
  body: string;
};

export type Attachment =
  | { status: "attached"; reason: string }
  | { status: "skipped"; reason: string }
  | { status: "idle"; reason: string };

export type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; language: string; code: string };
