import { useState } from "react";

function LibraryDocs() {
  const [libraryName, setLibraryName] = useState("");
  const [docs, setDocs] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchDocs = async () => {
    if (!libraryName.trim()) return;

    setLoading(true);
    try {
      // This is a demonstration of how you would integrate with Context7 MCP
      // In a real implementation, you would use the MCP client to call these functions
      console.log("Would call Context7 MCP to resolve library:", libraryName);

      // Simulated response for demonstration
      setDocs(
        `Documentation for ${libraryName} would appear here when integrated with Context7 MCP server.`
      );
    } catch (error) {
      console.error("Error fetching docs:", error);
      setDocs("Error fetching documentation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Context7 MCP Integration Demo
      </h2>

      <div className="mb-4">
        <label
          htmlFor="library"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Library Name
        </label>
        <input
          id="library"
          type="text"
          value={libraryName}
          onChange={(e) => setLibraryName(e.target.value)}
          placeholder="Enter library name (e.g., react, tailwindcss)"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <button
        onClick={fetchDocs}
        disabled={loading || !libraryName.trim()}
        className="w-full bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded transition-colors duration-200 mb-4"
      >
        {loading ? "Fetching Documentation..." : "Get Library Documentation"}
      </button>

      {docs && (
        <div className="mt-4 p-4 bg-gray-50 rounded-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Documentation:
          </h3>
          <p className="text-gray-700 whitespace-pre-wrap">{docs}</p>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-md">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">
          MCP Configuration:
        </h3>
        <p className="text-sm text-blue-700">
          Context7 MCP server is configured in{" "}
          <code className="bg-blue-100 px-1 rounded">
            .kiro/settings/mcp.json
          </code>
        </p>
        <p className="text-sm text-blue-700 mt-1">
          Auto-approved tools: resolve_library_id, get_library_docs
        </p>
      </div>
    </div>
  );
}

export default LibraryDocs;
