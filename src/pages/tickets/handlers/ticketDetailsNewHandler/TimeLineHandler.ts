import React from "react";

const TimeLineHandler = () => {
 
    const parseInlineFormatting = (text: string): React.ReactNode => {
        if (!text || typeof text !== "string") {
          return text;
        }

        // First, handle markdown-style bold (**text**)
        text = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        
        let keyCounter = 0;
        
        // Parse HTML tags recursively to handle nested tags
        const parseRecursive = (str: string, depth: number = 0): React.ReactNode[] => {
          if (depth > 10) return [str]; // Prevent infinite recursion
          if (!str) return [];
          
          const result: React.ReactNode[] = [];
          let currentIndex = 0;
          // Match opening tag, content (which may contain nested tags), and closing tag
          const tagRegex = /<(\w+)([^>]*)>(.*?)<\/\1>/gs;
          let match: RegExpExecArray | null;
          
          // Reset regex lastIndex to ensure we start from the beginning
          tagRegex.lastIndex = 0;
          
          while ((match = tagRegex.exec(str)) !== null) {
            // Add text before the tag
            if (match.index !== undefined && match.index > currentIndex) {
              const beforeText = str.substring(currentIndex, match.index);
              if (beforeText.trim() || beforeText) {
                // Recursively parse text before tag (in case it has other formatting)
                const beforeParsed = parseRecursive(beforeText, depth + 1);
                if (beforeParsed.length > 0) {
                  result.push(...beforeParsed);
                } else if (beforeText) {
                  result.push(beforeText);
                }
              }
            }
            
            const tagName = match[1]?.toLowerCase();
            const content = match[3] || "";
            const key = `format-${keyCounter++}-${match.index ?? 0}`;
            
            // Recursively parse content inside the tag (handles nested tags)
            const parsedContent = content ? parseRecursive(content, depth + 1) : [];
            
            // If parsedContent is empty but content exists, use content as plain text
            if (parsedContent.length === 0 && content) {
              parsedContent.push(content);
            }
            
            // Create appropriate React element based on tag
            switch (tagName) {
              case "b":
              case "strong":
                result.push(
                  React.createElement(
                    "strong",
                    { key, style: { fontWeight: 600, color: "#212121" } },
                    ...parsedContent
                  )
                );
                break;
              case "i":
              case "em":
                result.push(
                  React.createElement(
                    "em",
                    { key, style: { fontStyle: "italic" } },
                    ...parsedContent
                  )
                );
                break;
              case "u":
                // Remove underline styling - render as plain text
                if (parsedContent.length > 0) {
                  result.push(...parsedContent);
                } else if (content) {
                  result.push(content);
                }
                break;
              case "br":
                result.push(React.createElement("br", { key }));
                break;
              case "code":
                result.push(
                  React.createElement(
                    "code",
                    { key, style: { backgroundColor: "#f5f5f5", padding: "2px 4px", borderRadius: "3px" } },
                    ...parsedContent
                  )
                );
                break;
              default:
                // For unknown tags, just render the content without the tag
                if (parsedContent.length > 0) {
                  result.push(...parsedContent);
                } else if (content) {
                  result.push(content);
                }
            }
            
            if (match.index !== undefined) {
              currentIndex = match.index + match[0].length;
            }
          }
          
          // Add remaining text after last tag (or all text if no tags found)
          if (currentIndex < str.length) {
            const remainingText = str.substring(currentIndex);
            if (remainingText) {
              // If we found tags, add remaining text as-is
              // If no tags were found, return the original string
              if (currentIndex === 0) {
                return [str]; // No tags found, return original text
              }
              result.push(remainingText);
            }
          } else if (currentIndex === 0) {
            // No tags matched, return original text
            return [str];
          }
          
          return result.length > 0 ? result : [str];
        };
        
        const parsed = parseRecursive(text);
        return parsed.length > 0 ? parsed : text;
      };
  return {
    parseInlineFormatting,
  };
};

export default TimeLineHandler;