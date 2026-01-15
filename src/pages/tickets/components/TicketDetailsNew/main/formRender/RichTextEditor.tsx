import React, {
  useCallback,
  useMemo,
  useState,
  useRef,
  useEffect,
  Component,
  ReactNode,
  memo,
} from "react";
import {
  Box,
  Typography,
  IconButton,
  Toolbar,
  Divider,
  Alert,
  TextField,
} from "@mui/material";
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  Code,
  FormatListBulleted,
  FormatListNumbered,
  FormatQuote,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignRight,
} from "@mui/icons-material";
import {
  createEditor,
  Descendant,
  Editor,
  Element as SlateElement,
  Transforms,
  Text,
} from "slate";
import {
  Slate,
  Editable,
  withReact,
  RenderElementProps,
  RenderLeafProps,
} from "slate-react";
import { withHistory } from "slate-history";

type CustomElement = {
  type:
    | "paragraph"
    | "heading"
    | "blockquote"
    | "bulleted-list"
    | "numbered-list"
    | "list-item";
  align?: "left" | "center" | "right";
  children: CustomText[];
};

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  code?: boolean;
};

declare module "slate" {
  interface CustomTypes {
    Element: CustomElement;
    Text: CustomText;
  }
}

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  isRequired?: boolean;
  hasError?: boolean;
  errorText?: string;
  isDisabled?: boolean;
  readOnly?: boolean;
  fieldPath?: string;
}

interface RichTextEditorErrorBoundaryProps {
  children: ReactNode;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  isRequired?: boolean;
  hasError?: boolean;
  errorText?: string;
  isDisabled?: boolean;
  readOnly?: boolean;
  fieldPath?: string;
}

interface RichTextEditorErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class RichTextEditorErrorBoundary extends Component<
  RichTextEditorErrorBoundaryProps,
  RichTextEditorErrorBoundaryState
> {
  constructor(props: RichTextEditorErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(
    error: Error
  ): RichTextEditorErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(_error: Error, _errorInfo: React.ErrorInfo): void {}

  componentDidUpdate(prevProps: RichTextEditorErrorBoundaryProps): void {
    if (prevProps.fieldPath !== this.props.fieldPath && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            mb: 2,
            width: "100%",
          }}
          data-field-path={this.props.fieldPath}
        >
          {this.props.label && (
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: "#666",
                mb: 1,
                fontSize: "0.875rem",
              }}
            >
              {this.props.label}
              {this.props.isRequired && (
                <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
              )}
            </Typography>
          )}

          <Alert
            severity="warning"
            sx={{
              mb: 1,
              "& .MuiAlert-message": {
                fontSize: "0.875rem",
              },
            }}
          >
            The rich text editor encountered an error. Using a simple text
            editor as fallback.
          </Alert>

          <TextField
            multiline
            minRows={3}
            maxRows={10}
            value={
              this.props.value
                ? this.props.value
                    .replace(/<p[^>]*>/gi, "\n")
                    .replace(/<\/p>/gi, "")
                    .replace(/<br\s*\/?>/gi, "\n")
                    .replace(/<li[^>]*>/gi, "\n• ")
                    .replace(/<\/li>/gi, "")
                    .replace(/<[^>]*>/g, "")
                    .replace(/&nbsp;/g, " ")
                    .replace(/&amp;/g, "&")
                    .replace(/&lt;/g, "<")
                    .replace(/&gt;/g, ">")
                    .replace(/&quot;/g, '"')
                    .replace(/&#39;/g, "'")
                    .trim()
                : ""
            }
            onChange={(e) => {
              const plainText = e.target.value;
              const html = plainText
                ? `<p>${plainText
                    .split("\n")
                    .filter((line) => line.trim())
                    .join("</p><p>")}</p>`
                : "";
              this.props.onChange(html);
            }}
            disabled={this.props.isDisabled}
            error={this.props.hasError}
            helperText={this.props.hasError ? this.props.errorText : ""}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: this.props.readOnly
                  ? "#F5F5F5"
                  : this.props.isDisabled
                  ? "#f5f5f5"
                  : "white",
                "& fieldset": {
                  borderColor: this.props.hasError
                    ? "#f44336"
                    : this.props.readOnly
                    ? "#D3D3D3"
                    : "#c4c4c4",
                },
                "&:hover fieldset": {
                  borderColor: this.props.hasError
                    ? "#f44336"
                    : this.props.readOnly
                    ? "#D3D3D3"
                    : "#c4c4c4",
                },
                "&.Mui-disabled": {
                  backgroundColor: "#f5f5f5",
                },
              },
            }}
            placeholder="Start typing..."
          />
        </Box>
      );
    }

    return this.props.children;
  }
}

const isEmptyHtml = (html: string): boolean => {
  if (!html || html.trim() === "") return true;
  const textContent = html.replace(/<[^>]*>/g, "").trim();
  return textContent === "";
};

const htmlToSlate = (html: string): Descendant[] => {
  if (!html || isEmptyHtml(html)) {
    return [
      {
        type: "paragraph",
        children: [{ text: "" }],
      } as CustomElement,
    ];
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const body = doc.body;

    const convertNode = (node: Node): Descendant => {
      if (node.nodeType === Node.TEXT_NODE) {
        return { text: node.textContent || "" };
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        const tagName = element.tagName.toLowerCase();

        // Handle list containers (ul, ol) - they should contain list-items
        if (tagName === "ul" || tagName === "ol") {
          const listChildren: Descendant[] = [];
          Array.from(element.childNodes).forEach((child) => {
            if (child.nodeType === Node.ELEMENT_NODE) {
              const childElement = child as HTMLElement;
              const childTagName = childElement.tagName.toLowerCase();
              if (childTagName === "li") {
                const converted = convertNode(child);
                if (converted && "type" in converted) {
                  listChildren.push(converted as CustomElement);
                }
              }
            }
          });
          // Extract alignment from style attribute
          const align = element.style.textAlign as
            | "left"
            | "center"
            | "right"
            | undefined;
          return {
            type: tagName === "ul" ? "bulleted-list" : "numbered-list",
            align: align || undefined,
            children:
              listChildren.length > 0
                ? listChildren
                : [
                    {
                      type: "list-item",
                      children: [{ text: "" }],
                    } as CustomElement,
                  ],
          } as CustomElement;
        }

        // Handle list items (li) - they should contain text or inline elements
        if (tagName === "li") {
          const textChildren: CustomText[] = [];

          const processChild = (child: Node) => {
            if (child.nodeType === Node.TEXT_NODE) {
              const text = child.textContent || "";
              if (text.trim()) {
                textChildren.push({ text });
              }
            } else if (child.nodeType === Node.ELEMENT_NODE) {
              const childElement = child as HTMLElement;
              const childTagName = childElement.tagName.toLowerCase();

              if (childTagName === "strong" || childTagName === "b") {
                const text = childElement.textContent || "";
                if (text.trim()) {
                  textChildren.push({ text, bold: true });
                }
              } else if (childTagName === "em" || childTagName === "i") {
                const text = childElement.textContent || "";
                if (text.trim()) {
                  textChildren.push({ text, italic: true });
                }
              } else if (childTagName === "u") {
                const text = childElement.textContent || "";
                if (text.trim()) {
                  textChildren.push({ text, underline: true });
                }
              } else if (childTagName === "code") {
                const text = childElement.textContent || "";
                if (text.trim()) {
                  textChildren.push({ text, code: true });
                }
              } else {
                // Recursively process nested elements
                Array.from(childElement.childNodes).forEach(processChild);
              }
            }
          };

          Array.from(element.childNodes).forEach(processChild);

          return {
            type: "list-item",
            children: textChildren.length > 0 ? textChildren : [{ text: "" }],
          } as CustomElement;
        }

        // Handle paragraphs and other block elements
        const children: CustomText[] = [];
        Array.from(element.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const text = child.textContent || "";
            if (text.trim()) {
              children.push({ text });
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const childElement = child as HTMLElement;
            const childTagName = childElement.tagName.toLowerCase();

            if (childTagName === "strong" || childTagName === "b") {
              const text = childElement.textContent || "";
              if (text.trim()) {
                children.push({ text, bold: true });
              }
            } else if (childTagName === "em" || childTagName === "i") {
              const text = childElement.textContent || "";
              if (text.trim()) {
                children.push({ text, italic: true });
              }
            } else if (childTagName === "u") {
              const text = childElement.textContent || "";
              if (text.trim()) {
                children.push({ text, underline: true });
              }
            } else if (childTagName === "code") {
              const text = childElement.textContent || "";
              if (text.trim()) {
                children.push({ text, code: true });
              }
            } else {
              const converted = convertNode(child);
              if (converted && "children" in converted) {
                children.push(...(converted.children as CustomText[]));
              } else if (converted && "text" in converted) {
                children.push(converted as CustomText);
              }
            }
          }
        });

        if (tagName === "p") {
          const align = element.style.textAlign as
            | "left"
            | "center"
            | "right"
            | undefined;
          return {
            type: "paragraph",
            align: align || undefined,
            children: children.length > 0 ? children : [{ text: "" }],
          } as CustomElement;
        } else if (tagName === "blockquote") {
          return {
            type: "blockquote",
            children: children.length > 0 ? children : [{ text: "" }],
          } as CustomElement;
        } else {
          return {
            type: "paragraph",
            children: children.length > 0 ? children : [{ text: "" }],
          } as CustomElement;
        }
      }

      return { text: "" };
    };

    const nodes: Descendant[] = [];
    Array.from(body.childNodes).forEach((node) => {
      const converted = convertNode(node);
      if (converted) {
        nodes.push(converted);
      }
    });

    return nodes.length > 0
      ? nodes
      : [
          {
            type: "paragraph",
            children: [{ text: "" }],
          } as CustomElement,
        ];
  } catch (error) {
    return [
      {
        type: "paragraph",
        children: [{ text: "" }],
      } as CustomElement,
    ];
  }
};

// Helper function to count plain text characters in Slate nodes
const countTextCharacters = (nodes: Descendant[]): number => {
  if (!nodes || nodes.length === 0) {
    return 0;
  }

  let count = 0;
  const countNode = (node: Descendant) => {
    if (Text.isText(node)) {
      count += node.text.length;
    } else {
      const element = node as CustomElement;
      if (element.children) {
        element.children.forEach(countNode);
      }
    }
  };

  nodes.forEach(countNode);
  return count;
};

const slateToHtml = (nodes: Descendant[]): string => {
  if (!nodes || nodes.length === 0) {
    return "";
  }

  const serialize = (node: Descendant): string => {
    if (Text.isText(node)) {
      let text = node.text;
      if (node.bold) text = `<strong>${text}</strong>`;
      if (node.italic) text = `<em>${text}</em>`;
      if (node.underline) text = `<u>${text}</u>`;
      if (node.code) text = `<code>${text}</code>`;
      return text;
    }

    const element = node as CustomElement;
    const children = element.children.map((child) => serialize(child)).join("");

    switch (element.type) {
      case "paragraph":
        const align = element.align
          ? ` style="text-align: ${element.align}"`
          : "";
        return `<p${align}>${children}</p>`;
      case "blockquote":
        return `<blockquote>${children}</blockquote>`;
      case "bulleted-list":
        const ulAlign = element.align
          ? ` style="text-align: ${element.align}"`
          : "";
        return `<ul${ulAlign}>${children}</ul>`;
      case "numbered-list":
        const olAlign = element.align
          ? ` style="text-align: ${element.align}"`
          : "";
        return `<ol${olAlign}>${children}</ol>`;
      case "list-item":
        return `<li>${children}</li>`;
      default:
        return `<p>${children}</p>`;
    }
  };

  const html = nodes.map((node) => serialize(node)).join("");
  const normalizedHtml = isEmptyHtml(html) ? "" : html;
  return normalizedHtml;
};

const RichTextEditor: React.FC<RichTextEditorProps> = memo(
  ({
    value,
    onChange,
    label,
    isRequired = false,
    hasError = false,
    errorText = "",
    isDisabled = false,
    readOnly = false,
    fieldPath,
  }) => {
    // Refs to track previous values and prevent unnecessary updates
    const prevValueRef = useRef<string>(value || "");
    const prevFieldPathRef = useRef<string>(fieldPath || "");
    const isInternalUpdateRef = useRef<boolean>(false);
    const currentFieldPathRef = useRef<string>(fieldPath || "");

    // Helper to convert HTML to Slate format
    const getInitialValue = useCallback((htmlValue: string): Descendant[] => {
      try {
        return htmlToSlate(htmlValue || "");
      } catch {
        return [
          {
            type: "paragraph",
            children: [{ text: "" }],
          } as CustomElement,
        ];
      }
    }, []);

    // Create editor instance - completely new for each fieldPath
    // This ensures complete isolation between different field instances
    const editor = useMemo(() => {
      // Always create a fresh editor instance when fieldPath changes
      // The key prop on the component ensures React unmounts/remounts, but we still need fresh editor
      currentFieldPathRef.current = fieldPath || "";
      const newEditor = withHistory(withReact(createEditor()));

      // Override insertText to enforce 4000 character limit
      const { insertText } = newEditor;
      newEditor.insertText = (text: string) => {
        const currentText = Editor.string(newEditor, {
          anchor: { path: [0, 0], offset: 0 },
          focus: {
            path: [newEditor.children.length - 1],
            offset: 0,
          },
        });
        const currentCount = currentText.length;
        const MAX_CHARACTERS = 4000;
        const remainingChars = MAX_CHARACTERS - currentCount;

        if (remainingChars <= 0) {
          // Already at or over limit, don't insert anything
          return;
        }

        // Insert only the allowed portion
        if (text.length > remainingChars) {
          insertText.call(newEditor, text.substring(0, remainingChars));
        } else {
          insertText.call(newEditor, text);
        }
      };

      // Immediately initialize editor with current value to prevent stale state
      // Use the value prop at the time of editor creation
      const initialValue = value || "";
      const initialEditorValue = getInitialValue(initialValue);
      newEditor.children = initialEditorValue;

      return newEditor;
    }, [fieldPath, getInitialValue]); // Don't include value - it will be synced in useEffect

    // Local state - isolated per component instance
    const [editorHeight, setEditorHeight] = useState<number>(40);
    const [isResizing, setIsResizing] = useState(false);
    const resizeRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Initialize editor value state - always use current value prop
    // This ensures each field instance starts with its own value
    const [editorValue, setEditorValue] = useState<Descendant[]>(() => {
      const initialValue = value || "";
      return getInitialValue(initialValue);
    });

    // Ensure editor is initialized with correct value on mount/fieldPath change
    useEffect(() => {
      // Sync editor's children with current editorValue state
      // This ensures editor is always in sync with state
      if (editor && editor.children) {
        const currentHtml = slateToHtml(editor.children);
        const stateHtml = slateToHtml(editorValue);
        const normalizedCurrent = isEmptyHtml(currentHtml) ? "" : currentHtml;
        const normalizedState = isEmptyHtml(stateHtml) ? "" : stateHtml;

        // Only update if they differ
        if (normalizedCurrent !== normalizedState) {
          editor.children = editorValue;
          Editor.normalize(editor, { force: true });
        }
      }
    }, [editor, editorValue]);

    // Unique key for Slate component - includes fieldPath to force remount
    const [slateKey, setSlateKey] = useState<string>(() => {
      return `${fieldPath || ""}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
    });

    useEffect(() => {
      if (!isResizing) return;

      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return;
        const containerRect = containerRef.current.getBoundingClientRect();
        const newHeight = e.clientY - containerRect.top;
        if (newHeight >= 40) {
          setEditorHeight(newHeight);
        }
      };

      const handleMouseUp = () => {
        setIsResizing(false);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }, [isResizing]);

    useEffect(() => {
      try {
        if (editor.selection && editor.children) {
          const { anchor, focus } = editor.selection;
          let needsDeselect = false;

          if (anchor?.path?.length > 0) {
            if (anchor.path[0] >= editor.children.length) {
              needsDeselect = true;
            } else {
              try {
                Editor.node(editor, anchor.path);
              } catch {
                needsDeselect = true;
              }
            }
          }

          if (focus?.path?.length > 0) {
            if (focus.path[0] >= editor.children.length) {
              needsDeselect = true;
            } else {
              try {
                Editor.node(editor, focus.path);
              } catch {
                needsDeselect = true;
              }
            }
          }

          if (needsDeselect) {
            Transforms.deselect(editor);
          }
        }
      } catch {
        // Ignore validation errors
      }
    }, [editor.children.length, editor.selection]);

    // Sync external value changes with editor state
    useEffect(() => {
      const currentFieldPath = fieldPath || "";
      const currentValue = value || "";
      const normalizedCurrentValue = isEmptyHtml(currentValue)
        ? ""
        : currentValue;

      // If fieldPath changed, this is a completely different field instance
      // Reset everything to ensure complete isolation
      if (currentFieldPath !== prevFieldPathRef.current) {
        prevFieldPathRef.current = currentFieldPath;
        prevValueRef.current = normalizedCurrentValue;

        // Reset editor's internal state immediately - ALWAYS reset, even if value is empty
        const newEditorValue = getInitialValue(currentValue);

        // Reset state synchronously - this ensures fresh state for new field
        setEditorValue(newEditorValue);

        // Force Slate to remount with completely new key
        setSlateKey(
          `${currentFieldPath}-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`
        );

        // Reset editor's children directly - this is critical for isolation
        // Do this immediately to prevent any stale state from showing
        try {
          // Clear editor completely and set new value
          editor.children = newEditorValue;
          Transforms.deselect(editor);
          Editor.normalize(editor, { force: true });
        } catch {
          // Ignore errors during reset
        }

        // Reset internal update flag
        isInternalUpdateRef.current = false;

        return;
      }

      // Handle value changes for the same field instance
      // Only update if value actually changed and it's not an internal update
      if (isInternalUpdateRef.current) {
        isInternalUpdateRef.current = false;
        prevValueRef.current = normalizedCurrentValue;
        return;
      }

      const normalizedPrevValue = isEmptyHtml(prevValueRef.current)
        ? ""
        : prevValueRef.current;

      if (normalizedCurrentValue !== normalizedPrevValue) {
        prevValueRef.current = normalizedCurrentValue;

        // Get current editor HTML to compare
        const currentEditorHtml = slateToHtml(editorValue);
        const normalizedEditorHtml = isEmptyHtml(currentEditorHtml)
          ? ""
          : currentEditorHtml;

        // Only update if editor value differs from prop value
        // This prevents circular updates
        if (normalizedEditorHtml !== normalizedCurrentValue) {
          const newEditorValue = getInitialValue(currentValue);
          setEditorValue(newEditorValue);

          // Update editor's children directly
          try {
            editor.children = newEditorValue;
            Editor.normalize(editor, { force: true });
          } catch {
            // Ignore errors
          }
        }
      }
    }, [value, fieldPath, getInitialValue, editor, editorValue]);

    const validateSelection = useCallback(
      (newValue: Descendant[]) => {
        try {
          if (!editor.selection) return;

          const { anchor, focus } = editor.selection;
          let needsDeselect = false;

          if (anchor?.path?.length > 0) {
            if (anchor.path[0] >= newValue.length) {
              needsDeselect = true;
            } else {
              try {
                const node = newValue[anchor.path[0]];
                if (SlateElement.isElement(node) && anchor.path.length > 1) {
                  if (anchor.path[1] >= node.children.length) {
                    needsDeselect = true;
                  }
                }
              } catch {
                needsDeselect = true;
              }
            }
          }

          if (focus?.path?.length > 0) {
            if (focus.path[0] >= newValue.length) {
              needsDeselect = true;
            } else {
              try {
                const node = newValue[focus.path[0]];
                if (SlateElement.isElement(node) && focus.path.length > 1) {
                  if (focus.path[1] >= node.children.length) {
                    needsDeselect = true;
                  }
                }
              } catch {
                needsDeselect = true;
              }
            }
          }

          if (needsDeselect) {
            Transforms.deselect(editor);
          }
        } catch {
          try {
            Transforms.deselect(editor);
          } catch {
            // Ignore deselection errors
          }
        }
      },
      [editor]
    );

    const handleChange = useCallback(
      (newValue: Descendant[]) => {
        validateSelection(newValue);

        // Check character count limit (4000 characters)
        const characterCount = countTextCharacters(newValue);
        const MAX_CHARACTERS = 4000;

        if (characterCount > MAX_CHARACTERS) {
          // If exceeding limit, revert to previous value
          // This prevents the change from being applied
          editor.children = editorValue;
          Editor.normalize(editor, { force: true });
          return;
        }

        // Update local state
        setEditorValue(newValue);

        // Convert to HTML and notify parent
        const html = slateToHtml(newValue);
        const normalizedHtml = isEmptyHtml(html) ? "" : html;

        // Mark as internal update to prevent circular sync
        isInternalUpdateRef.current = true;
        onChange(normalizedHtml);
      },
      [onChange, validateSelection, editor, editorValue]
    );

    const isMarkActive = (format: string) => {
      if (!editor.selection) {
        return false;
      }

      try {
        const { anchor } = editor.selection;

        if (!editor.children || editor.children.length === 0) {
          return false;
        }

        if (
          anchor.path.length === 0 ||
          anchor.path[0] >= editor.children.length
        ) {
          return false;
        }

        const selectedText = Editor.string(editor, editor.selection);

        if (!selectedText || selectedText.trim().length === 0) {
          return false;
        }
      } catch (error) {
        return false;
      }

      try {
        const marks = Editor.marks(editor);
        return marks
          ? (marks as Record<string, boolean>)[format] === true
          : false;
      } catch {
        return false;
      }
    };

    const toggleMark = (format: string) => {
      const isActive = isMarkActive(format);
      if (isActive) {
        Editor.removeMark(editor, format);
      } else {
        Editor.addMark(editor, format, true);
      }
    };

    const LIST_TYPES = ["numbered-list", "bulleted-list"] as const;
    const TEXT_ALIGN_TYPES = ["left", "center", "right"] as const;

    type AlignType = (typeof TEXT_ALIGN_TYPES)[number];
    type ListType = (typeof LIST_TYPES)[number];
    type CustomElementFormat = CustomElement["type"] | AlignType;

    const isListType = (format: CustomElementFormat): format is ListType => {
      return LIST_TYPES.includes(format as ListType);
    };

    const isAlignType = (format: CustomElementFormat): format is AlignType => {
      return TEXT_ALIGN_TYPES.includes(format as AlignType);
    };

    const isBlockActive = (format: CustomElementFormat) => {
      const { selection } = editor;
      if (!selection) return false;

      try {
        const [match] = Array.from(
          Editor.nodes(editor, {
            at: Editor.unhangRange(editor, selection),
            match: (n) => {
              if (!Editor.isEditor(n) && SlateElement.isElement(n)) {
                const element = n as CustomElement;
                // Check alignment
                if (isAlignType(format)) {
                  // If we're in a list-item, check the parent list alignment
                  if (element.type === "list-item") {
                    const [parentListMatch] = Array.from(
                      Editor.nodes(editor, {
                        at: selection,
                        match: (parent) =>
                          !Editor.isEditor(parent) &&
                          SlateElement.isElement(parent) &&
                          ((parent as CustomElement).type === "bulleted-list" ||
                            (parent as CustomElement).type === "numbered-list"),
                      })
                    );
                    if (parentListMatch) {
                      return (
                        (parentListMatch[0] as CustomElement).align === format
                      );
                    }
                  }
                  return element.align === format;
                }
                // For list types, check if we're in a list-item that belongs to this list type
                if (isListType(format)) {
                  if (element.type === format) {
                    return true;
                  }
                  if (element.type === "list-item") {
                    // Find the parent list by checking all ancestors
                    const [parentListMatch] = Array.from(
                      Editor.nodes(editor, {
                        at: selection,
                        match: (parent) =>
                          !Editor.isEditor(parent) &&
                          SlateElement.isElement(parent) &&
                          ((parent as CustomElement).type === "bulleted-list" ||
                            (parent as CustomElement).type === "numbered-list"),
                      })
                    );
                    if (parentListMatch) {
                      return (
                        (parentListMatch[0] as CustomElement).type === format
                      );
                    }
                  }
                  return false;
                }
                return element.type === format;
              }
              return false;
            },
          })
        );

        return !!match;
      } catch {
        return false;
      }
    };

    const toggleBlock = (format: CustomElementFormat) => {
      const isActive = isBlockActive(format);
      const isList = isListType(format);

      // Unwrap any existing list nodes if switching to a different list type or non-list
      Transforms.unwrapNodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          isListType((n as CustomElement).type) &&
          !isAlignType(format),
        split: true,
      });

      let newProperties: Partial<CustomElement>;
      if (isAlignType(format)) {
        newProperties = {
          align: isActive ? undefined : (format as "left" | "center" | "right"),
        };
      } else {
        newProperties = {
          type: isActive ? "paragraph" : isList ? "list-item" : format,
        };
      }

      Transforms.setNodes<CustomElement>(editor, newProperties);

      if (!isActive && isList) {
        const block = { type: format, children: [] } as CustomElement;
        Transforms.wrapNodes(editor, block);
      }
    };

    const toggleAlignment = (align: "left" | "center" | "right") => {
      const { selection } = editor;
      if (!selection) return;

      // Check if we're in a list-item
      const [listItemMatch] = Array.from(
        Editor.nodes(editor, {
          at: selection,
          match: (n) =>
            !Editor.isEditor(n) &&
            SlateElement.isElement(n) &&
            (n as CustomElement).type === "list-item",
        })
      );

      if (listItemMatch) {
        // Apply alignment to the parent list container
        const [listParentMatch] = Array.from(
          Editor.nodes(editor, {
            at: selection,
            match: (n) =>
              !Editor.isEditor(n) &&
              SlateElement.isElement(n) &&
              ((n as CustomElement).type === "bulleted-list" ||
                (n as CustomElement).type === "numbered-list"),
          })
        );

        if (listParentMatch) {
          Transforms.setNodes<CustomElement>(
            editor,
            { align },
            {
              match: (n) =>
                !Editor.isEditor(n) &&
                SlateElement.isElement(n) &&
                ((n as CustomElement).type === "bulleted-list" ||
                  (n as CustomElement).type === "numbered-list"),
            }
          );
        }
        return;
      }

      // Check if we're in a paragraph
      const [paragraphMatch] = Array.from(
        Editor.nodes(editor, {
          at: selection,
          match: (n) =>
            !Editor.isEditor(n) &&
            SlateElement.isElement(n) &&
            (n as CustomElement).type === "paragraph",
        })
      );

      if (paragraphMatch) {
        Transforms.setNodes<CustomElement>(
          editor,
          { align },
          {
            match: (n) =>
              SlateElement.isElement(n) && Editor.isBlock(editor, n),
          }
        );
      }
    };

    const handleResizeStart = (e: React.MouseEvent) => {
      e.preventDefault();
      setIsResizing(true);
    };

    const Element = useCallback(
      ({ attributes, children, element }: RenderElementProps) => {
        const customElement = element as CustomElement;
        const style = { textAlign: customElement.align };

        switch (customElement.type) {
          case "blockquote":
            return (
              <blockquote style={style} {...attributes}>
                {children}
              </blockquote>
            );
          case "bulleted-list":
            return (
              <ul style={{ ...style, listStyleType: "disc" }} {...attributes}>
                {children}
              </ul>
            );
          case "numbered-list":
            return (
              <ol
                style={{ ...style, listStyleType: "decimal" }}
                {...attributes}
              >
                {children}
              </ol>
            );
          case "list-item":
            return (
              <li style={style} {...attributes}>
                {children}
              </li>
            );
          default:
            return (
              <p style={style} {...attributes}>
                {children}
              </p>
            );
        }
      },
      []
    );

    const Leaf = useCallback(
      ({ attributes, children, leaf }: RenderLeafProps) => {
        const customLeaf = leaf as CustomText;
        let content = children;

        if (customLeaf.bold) {
          content = <strong>{content}</strong>;
        }
        if (customLeaf.italic) {
          content = <em>{content}</em>;
        }
        if (customLeaf.underline) {
          content = <u>{content}</u>;
        }
        if (customLeaf.code) {
          content = <code>{content}</code>;
        }
        return <span {...attributes}>{content}</span>;
      },
      []
    );

    const renderElement = useCallback(
      (props: RenderElementProps) => <Element {...props} />,
      [Element]
    );
    const renderLeaf = useCallback(
      (props: RenderLeafProps) => <Leaf {...props} />,
      [Leaf]
    );

    const editorContent = (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          mb: 2,
          width: "100%",
        }}
        data-field-path={fieldPath}
      >
        {label && (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "#666",
              mb: 1,
              fontSize: "0.875rem",
            }}
          >
            {label}
            {isRequired && (
              <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
            )}
          </Typography>
        )}

        <Box
          ref={containerRef}
          sx={{
            border: hasError
              ? "1px solid #f44336"
              : readOnly
              ? "1px solid #D3D3D3"
              : "1px solid #c4c4c4",
            borderRadius: "4px",
            backgroundColor: readOnly
              ? "#F5F5F5"
              : isDisabled
              ? "#f5f5f5"
              : "white",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {!readOnly && !isDisabled && (
            <Toolbar
              variant="dense"
              sx={{
                minHeight: "40px !important",
                borderBottom: "1px solid #e0e0e0",
                backgroundColor: "#fafafa",
                padding: "4px 8px",
                gap: 0.5,
              }}
            >
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleMark("bold");
                }}
                sx={{
                  color: isMarkActive("bold") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatBold fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleMark("italic");
                }}
                sx={{
                  color: isMarkActive("italic") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatItalic fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleMark("underline");
                }}
                sx={{
                  color: isMarkActive("underline") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatUnderlined fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleMark("code");
                }}
                sx={{
                  color: isMarkActive("code") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <Code fontSize="small" />
              </IconButton>

              <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleBlock("bulleted-list");
                }}
                sx={{
                  color: isBlockActive("bulleted-list") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatListBulleted fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleBlock("numbered-list");
                }}
                sx={{
                  color: isBlockActive("numbered-list") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatListNumbered fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleBlock("blockquote");
                }}
                sx={{
                  color: isBlockActive("blockquote") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatQuote fontSize="small" />
              </IconButton>

              <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleAlignment("left");
                }}
                sx={{
                  color: isBlockActive("left") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatAlignLeft fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleAlignment("center");
                }}
                sx={{
                  color: isBlockActive("center") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatAlignCenter fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleAlignment("right");
                }}
                sx={{
                  color: isBlockActive("right") ? "#1976d2" : "#666",
                  "&:hover": { backgroundColor: "#e0e0e0" },
                }}
              >
                <FormatAlignRight fontSize="small" />
              </IconButton>
            </Toolbar>
          )}

          <Box
            sx={{
              minHeight: `${editorHeight}px`,
              maxHeight: "400px",
              overflow: "auto",
              padding: "12px 14px",
              "& .slate-editor": {
                outline: "none",
                fontSize: "1rem",
                fontFamily: '"Roboto","Helvetica","Arial",sans-serif',
                fontWeight: 400,
                lineHeight: "1.5",
                color: readOnly
                  ? "#A9A9A9"
                  : isDisabled
                  ? "#999"
                  : "rgba(0, 0, 0, 0.87)",
                cursor: readOnly || isDisabled ? "not-allowed" : "text",
                "& p": {
                  margin: "0 0 8px 0",
                  "&:last-child": {
                    marginBottom: 0,
                  },
                },
                "& blockquote": {
                  borderLeft: "4px solid #ddd",
                  paddingLeft: "16px",
                  margin: "8px 0",
                  fontStyle: "italic",
                  color: "#666",
                },
                "& ul": {
                  margin: "8px 0",
                  paddingLeft: "24px",
                  listStyleType: "disc",
                },
                "& ol": {
                  margin: "8px 0",
                  paddingLeft: "24px",
                  listStyleType: "decimal",
                },
                "& ul li": {
                  listStyleType: "disc",
                },
                "& ol li": {
                  listStyleType: "decimal",
                },
                "& li": {
                  margin: "4px 0",
                },
                "& code": {
                  backgroundColor: "#f5f5f5",
                  padding: "2px 4px",
                  borderRadius: "3px",
                  fontSize: "0.9em",
                  fontFamily: "monospace",
                },
              },
            }}
          >
            <Slate
              key={slateKey}
              editor={editor}
              initialValue={editorValue}
              onChange={handleChange}
              onSelectionChange={useCallback(
                (selection: any) => {
                  if (!selection) return;

                  try {
                    const { anchor, focus } = selection;

                    if (anchor?.path?.length > 0) {
                      if (anchor.path[0] >= editor.children.length) {
                        Transforms.deselect(editor);
                        return;
                      }
                      Editor.node(editor, anchor.path);
                    }

                    if (focus?.path?.length > 0) {
                      if (focus.path[0] >= editor.children.length) {
                        Transforms.deselect(editor);
                        return;
                      }
                      Editor.node(editor, focus.path);
                    }
                  } catch {
                    try {
                      Transforms.deselect(editor);
                    } catch {
                      // Ignore deselection errors
                    }
                  }
                },
                [editor]
              )}
            >
              <Editable
                readOnly={readOnly || isDisabled}
                renderElement={renderElement}
                renderLeaf={renderLeaf}
                placeholder="Start typing..."
                className="slate-editor"
                style={{
                  minHeight: "40px",
                }}
                onPaste={(event: any) => {
                  event.preventDefault();
                  const pastedText = event.clipboardData.getData("text/plain");
                  if (!pastedText) return;

                  const currentText = Editor.string(editor, {
                    anchor: { path: [0, 0], offset: 0 },
                    focus: {
                      path: [editor.children.length - 1],
                      offset: 0,
                    },
                  });
                  const currentCount = currentText.length;
                  const MAX_CHARACTERS = 4000;
                  const remainingChars = MAX_CHARACTERS - currentCount;

                  if (remainingChars <= 0) {
                    // Already at limit, don't paste anything
                    return;
                  }

                  // Insert only the allowed portion
                  const truncatedText = pastedText.substring(0, remainingChars);
                  Editor.insertText(editor, truncatedText);
                }}
              />
            </Slate>
          </Box>

          {!readOnly && !isDisabled && (
            <Box
              ref={resizeRef}
              onMouseDown={handleResizeStart}
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: "4px",
                cursor: "ns-resize",
                backgroundColor: "transparent",
                "&:hover": {
                  backgroundColor: "#1976d2",
                },
              }}
            />
          )}
        </Box>

        {hasError && errorText && (
          <Typography
            variant="caption"
            sx={{
              color: "#f44336",
              fontSize: "0.75rem",
              marginTop: "3px",
              marginLeft: "14px",
            }}
          >
            {errorText}
          </Typography>
        )}
      </Box>
    );

    return (
      <RichTextEditorErrorBoundary
        value={value}
        onChange={onChange}
        label={label}
        isRequired={isRequired}
        hasError={hasError}
        errorText={errorText}
        isDisabled={isDisabled}
        readOnly={readOnly}
        fieldPath={fieldPath}
      >
        {editorContent}
      </RichTextEditorErrorBoundary>
    );
  }
);

RichTextEditor.displayName = "RichTextEditor";

export default RichTextEditor;
