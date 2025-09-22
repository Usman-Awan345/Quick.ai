import React, { useState } from 'react'
import Markdown from 'react-markdown'

const CreationItems = ({ item }) => {
  const [expanded, setExpanded] = useState(false)

  // ✅ Debugging logs
  console.log("Rendering item:", item)
  console.log("Content type:", typeof item.content, item.content)

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className="p-4 max-w-5xl text-sm bg-white border border-gray-200 rounded-lg cursor-pointer"
    >
      <div className="flex justify-between items-center gap-4">
        <div>
          <h2>{item.prompt}</h2>
          <p className="text-gray-500">
            {item.type} - {new Date(item.created_at).toLocaleDateString()}
          </p>
        </div>
        <button className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF] px-4 py-1 rounded-full">
          {item.type}
        </button>
      </div>

      {expanded && (
        <div>
          {item.type === "image" ? (
            <div>
              {/* ✅ Safe rendering */}
              {typeof item.content === "string" ? (
                <img
                  src={item.content}
                  alt="image"
                  className="mt-3 w-full max-w-md"
                />
              ) : (
                <p className="text-red-500 text-sm mt-2">
                  ⚠ Invalid image content
                </p>
              )}
            </div>
          ) : (
            <div className="mt-3 h-60 overflow-y-scroll text-sm text-slate-700">
              <div className="reset-tw">
                {/* ✅ Only render markdown if content is string */}
                {typeof item.content === "string" ? (
                  <Markdown>{item.content}</Markdown>
                ) : (
                  <pre className="text-red-500 text-xs">
                    {JSON.stringify(item.content, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CreationItems

