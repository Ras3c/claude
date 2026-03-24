import type { JSONContent } from "@tiptap/react";

function renderNodes(nodes: JSONContent[]): React.ReactNode {
  return nodes.map((node, i) => <Node key={i} node={node} />);
}

function renderMarks(text: string, marks: NonNullable<JSONContent["marks"]>): React.ReactNode {
  return marks.reduce<React.ReactNode>((content, mark) => {
    switch (mark.type) {
      case "bold":
        return <strong>{content}</strong>;
      case "italic":
        return <em>{content}</em>;
      case "code":
        return (
          <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-sm text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
            {content}
          </code>
        );
      default:
        return content;
    }
  }, text);
}

function Node({ node }: { node: JSONContent }) {
  const children = node.content ? renderNodes(node.content) : null;

  switch (node.type) {
    case "doc":
      return <>{children}</>;

    case "paragraph":
      return (
        <p className="mb-4 leading-7 text-neutral-800 dark:text-neutral-200 last:mb-0">
          {children ?? <br />}
        </p>
      );

    case "heading": {
      const level = node.attrs?.level ?? 1;
      const classes: Record<number, string> = {
        1: "mb-4 mt-8 text-3xl font-bold text-neutral-900 dark:text-neutral-100 first:mt-0",
        2: "mb-3 mt-6 text-2xl font-semibold text-neutral-900 dark:text-neutral-100 first:mt-0",
        3: "mb-2 mt-5 text-xl font-semibold text-neutral-800 dark:text-neutral-200 first:mt-0",
      };
      const cls = classes[level] ?? classes[1];
      if (level === 1) return <h1 className={cls}>{children}</h1>;
      if (level === 2) return <h2 className={cls}>{children}</h2>;
      return <h3 className={cls}>{children}</h3>;
    }

    case "bulletList":
      return (
        <ul className="mb-4 list-disc pl-6 text-neutral-800 dark:text-neutral-200 space-y-1">
          {children}
        </ul>
      );

    case "listItem":
      return <li className="leading-7">{children}</li>;

    case "codeBlock":
      return (
        <pre className="mb-4 overflow-x-auto rounded-lg bg-neutral-900 px-4 py-3 text-sm text-neutral-100 dark:bg-neutral-800">
          <code className="font-mono">{children}</code>
        </pre>
      );

    case "horizontalRule":
      return <hr className="my-6 border-neutral-200 dark:border-neutral-700" />;

    case "text": {
      const text = node.text ?? "";
      if (node.marks && node.marks.length > 0) {
        return <>{renderMarks(text, node.marks)}</>;
      }
      return <>{text}</>;
    }

    default:
      return <>{children}</>;
  }
}

export default function NoteViewer({ contentJson }: { contentJson: string }) {
  let doc: JSONContent;
  try {
    doc = JSON.parse(contentJson) as JSONContent;
  } catch {
    return <p className="text-red-500">Failed to render note content.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Node node={doc} />
    </div>
  );
}
