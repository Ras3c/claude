import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import NoteViewer from "@/components/NoteViewer";

function makeContent(nodes: object[]) {
  return JSON.stringify({ type: "doc", content: nodes });
}

describe("NoteViewer", () => {
  it("renders a paragraph", () => {
    const content = makeContent([
      { type: "paragraph", content: [{ type: "text", text: "Hello world" }] },
    ]);
    render(<NoteViewer contentJson={content} />);
    expect(screen.getByText("Hello world").tagName).toBe("P");
  });

  it("renders h1", () => {
    const content = makeContent([
      { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Title" }] },
    ]);
    render(<NoteViewer contentJson={content} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Title");
  });

  it("renders h2", () => {
    const content = makeContent([
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Subtitle" }] },
    ]);
    render(<NoteViewer contentJson={content} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Subtitle");
  });

  it("renders h3", () => {
    const content = makeContent([
      { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Section" }] },
    ]);
    render(<NoteViewer contentJson={content} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Section");
  });

  it("renders bulletList as ul with li items", () => {
    const content = makeContent([
      {
        type: "bulletList",
        content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Item 1" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Item 2" }] }] },
        ],
      },
    ]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("ul")).toBeTruthy();
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("renders codeBlock as pre > code", () => {
    const content = makeContent([
      { type: "codeBlock", content: [{ type: "text", text: "const x = 1;" }] },
    ]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("pre")).toBeTruthy();
    expect(container.querySelector("pre code")).toBeTruthy();
    expect(screen.getByText("const x = 1;"));
  });

  it("renders horizontalRule as hr", () => {
    const content = makeContent([{ type: "horizontalRule" }]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("hr")).toBeTruthy();
  });

  it("renders bold text as strong", () => {
    const content = makeContent([
      {
        type: "paragraph",
        content: [{ type: "text", text: "bold text", marks: [{ type: "bold" }] }],
      },
    ]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("strong")).toHaveTextContent("bold text");
  });

  it("renders italic text as em", () => {
    const content = makeContent([
      {
        type: "paragraph",
        content: [{ type: "text", text: "italic text", marks: [{ type: "italic" }] }],
      },
    ]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("em")).toHaveTextContent("italic text");
  });

  it("renders inline code as code", () => {
    const content = makeContent([
      {
        type: "paragraph",
        content: [{ type: "text", text: "myVar", marks: [{ type: "code" }] }],
      },
    ]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("p code")).toHaveTextContent("myVar");
  });

  it("renders empty paragraph with br", () => {
    const content = makeContent([{ type: "paragraph" }]);
    const { container } = render(<NoteViewer contentJson={content} />);
    expect(container.querySelector("p br")).toBeTruthy();
  });

  it("shows error message for invalid JSON", () => {
    render(<NoteViewer contentJson="not valid json {{" />);
    expect(screen.getByText("Failed to render note content.")).toBeTruthy();
  });
});
