export const handleInputChange =
  (setSearchQuery: (query: string) => void) =>
  (event: React.ChangeEvent<HTMLInputElement>) => {
    let { value, selectionStart } = event.target;
    const trimmedValue = value.replace(/^\s+/g, "");
    const cursorOffset = value.length - trimmedValue.length;
    const newCursorPosition = Math.max(0, (selectionStart || 0) - cursorOffset);
    setSearchQuery(trimmedValue);

    requestAnimationFrame(() => {
      event.target.setSelectionRange(newCursorPosition, newCursorPosition);
    });
  };
