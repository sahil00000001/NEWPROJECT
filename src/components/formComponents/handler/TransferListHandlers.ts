import { useEffect, useState } from "react";

interface Item {
  id: number;
  name: string;
}

const TransferListHandlers = ({
  leftItems,
  rightItems,
  fieldName,
  onChange,
}: any) => {

  const [left, setLeft] = useState<Item[]>(leftItems || []);
  const [right, setRight] = useState<Item[]>(rightItems || []);
  const [leftSearch, setLeftSearch] = useState<string>("");
  const [rightSearch, setRightSearch] = useState<string>("");
  const [selectedLeftIds, setSelectedLeftIds] = useState<number[]>([]);
  const [selectedRightIds, setSelectedRightIds] = useState<number[]>([]);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  useEffect(() => {
    setLeft(leftItems || []);
    setRight(rightItems || []);
  }, [leftItems, rightItems]);

  const handleCheckboxChange = (id: number, source: "left" | "right") => {
    if (source === "left") {
      setSelectedLeftIds((prev) =>
        prev.includes(id)
          ? prev.filter((itemId) => itemId !== id)
          : [...prev, id]
      );
    } else {
      setSelectedRightIds((prev) =>
        prev.includes(id)
          ? prev.filter((itemId) => itemId !== id)
          : [...prev, id]
      );
    }
  };

  const handleTransfer = (
    selectedIds: number[],
    source: Item[],
    target: Item[]
  ) => {
    const selectedItems = source.filter((item) =>
      selectedIds.includes(item.id)
    );
    const updatedSource = source.filter(
      (item) => !selectedItems.includes(item)
    );
    const updatedTarget = [
      ...(Array.isArray(target) ? target : []),
      ...selectedItems.filter(
        (item) => !target.some((targetItem) => targetItem.id === item.id)
      ),
    ];

    updatedSource.sort((a, b) => a.name.localeCompare(b.name));
    updatedTarget.sort((a, b) => a.name.localeCompare(b.name));

    return [updatedSource, updatedTarget];
  };

  const moveLeft = () => {
    if (selectedRightIds.length === 0) return;
    const [updatedRight, updatedLeft] = handleTransfer(
      selectedRightIds,
      right,
      left
    );
    setRight(updatedRight);
    setLeft(updatedLeft);
    setSelectedRightIds([]);
    setRightSearch('');
    onChange(
      fieldName,
      updatedLeft.map((item) => item.id)
    );
  };

  const moveRight = () => {
    if (selectedLeftIds.length === 0) return;
    const [updatedLeft, updatedRight] = handleTransfer(
      selectedLeftIds,
      left,
      right
    );
    setLeft(updatedLeft);
    setRight(updatedRight);
    setSelectedLeftIds([]);
    setLeftSearch('');
    onChange(
      fieldName,
      updatedLeft.map((item) => item.id)
    );
  };

  const moveAllLeft = () => {
    if (right.length === 0) return;

    const itemsToMove = rightSearch
      ? right.filter(item => item.name.toLowerCase().includes(rightSearch.toLowerCase()))
      : right;

    const updatedLeft = [
      ...left,
      ...itemsToMove.filter(item => !left.some(leftItem => leftItem.id === item.id))
    ];

    const updatedRight = right.filter(item => !itemsToMove.includes(item));

    setLeft(updatedLeft);
    setRight(updatedRight);
    setRightSearch('');
    onChange(
      fieldName,
      updatedLeft.map((item) => item.id)
    );
  };

  const moveAllRight = () => {
    if (left.length === 0) return;

    const itemsToMove = leftSearch
      ? left.filter(item => item.name.toLowerCase().includes(leftSearch.toLowerCase()))
      : left;

    const updatedRight = [
      ...(Array.isArray(right) ? right : []),
      ...itemsToMove.filter(item => !right.some(rightItem => rightItem.id === item.id))
    ];

    const updatedLeft = left.filter(item => !itemsToMove.includes(item));

    setRight(updatedRight);
    setLeft(updatedLeft);
    setLeftSearch('');
    onChange(
      fieldName,
      updatedLeft.map((item) => item.id)
    );
  };

  const filteredLeftItems = (left || [])
    .filter((item) =>
      item.name.toLowerCase().includes(leftSearch.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const filteredRightItems = (right || [])
    .filter((item) =>
      item.name.toLowerCase().includes(rightSearch.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const isMoveRightDisabled =
    selectedLeftIds.length === 0 || (filteredLeftItems?.length ?? 0) === 0;
  const isMoveLeftDisabled =
    selectedRightIds.length === 0 || (filteredRightItems?.length ?? 0) === 0;
  const isMoveAllRightDisabled =
    selectedLeftIds.length > 0 || (left?.length ?? 0) === 0 || selectedRightIds.length > 0;
  const isMoveAllLeftDisabled =
    selectedRightIds.length > 0 || (right?.length ?? 0) === 0 || selectedLeftIds.length > 0;

  const handleClearSearch = (side: 'left' | 'right') => {
    if (side === 'left') {
      setLeftSearch("");
      setLeft((prevLeft) => [...prevLeft]);
    } else {
      setRightSearch("");
      setRight((prevRight) => [...prevRight]);
    }
  };

  return {
    left,
    right,
    leftSearch,
    rightSearch,
    selectedLeftIds,
    selectedRightIds,
    isCollapsed,
    isMoveRightDisabled,
    isMoveLeftDisabled,
    isMoveAllRightDisabled,
    isMoveAllLeftDisabled,
    filteredRightItems,
    filteredLeftItems,
    moveRight,
    moveLeft,
    moveAllRight,
    moveAllLeft,
    setLeftSearch,
    setRightSearch,
    setIsCollapsed,
    handleCheckboxChange,
    handleClearSearch
  };
};

export default TransferListHandlers;