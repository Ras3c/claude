export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-4xl font-bold">Hello World</h1>
        <ul className="list-disc text-left space-y-2 text-lg">
          <li>Edit code directly in your terminal with AI assistance</li>
          <li>Understands your entire codebase with full context</li>
          <li>Runs tests, linters, and build tools automatically</li>
          <li>Creates commits and pull requests on your behalf</li>
          <li>Works with any language, framework, or project structure</li>
          <li>Integrates with your existing developer tools and workflow</li>
        </ul>
      </div>
    </div>
  );
}
