import React, { useState } from 'react';

const useSearchBarHandler = ({setParentSearchTerm}: any) => {
  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    setSearchTerm(inputValue);
    setParentSearchTerm(inputValue.trim());
  };
  const handleClearSearch = () => {
    setSearchTerm("");
    setParentSearchTerm("");
  };

  return {
    searchTerm,
    handleSearchChange,
    handleClearSearch,
  };
};

export default useSearchBarHandler;
