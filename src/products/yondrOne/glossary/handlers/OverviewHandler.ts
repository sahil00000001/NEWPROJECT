// useOverviewHandler.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { IData } from '../modal/GlossaryInterface';

const useOverviewHandler = (glossaryData: IData[]) => {
  const [terms, setTerms] = useState<IData[]>([]);
  const [groupedTerms, setGroupedTerms] = useState<Record<string, IData[]>>({});
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const [hasData, setHasData] = useState<boolean>(false);
  const [availableLetters, setAvailableLetters] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sortedData = glossaryData.sort((a, b) => a.termName.localeCompare(b.termName));
    setTerms(sortedData);

    const groupedData = sortedData.reduce((acc: Record<string, any[]>, term: any) => {
      const firstLetter = term.termName.charAt(0).toUpperCase();
      const group = /^[A-Z]$/.test(firstLetter) ? firstLetter : '#';
      if (!acc[group]) {
        acc[group] = [];
      }
      acc[group].push(term);
      return acc;
    }, {});

    setGroupedTerms(groupedData);
    setHasData(sortedData.length > 0);

    const availableLetters = Object.keys(groupedData).filter(letter => groupedData[letter].length > 0);
    setAvailableLetters(availableLetters);

    if (availableLetters.length > 0) {
      scrollToLetter(availableLetters[0]);
    }
  }, [glossaryData]);

  const scrollToLetter = useCallback((letter: string) => {
    const selectedTerm = document.getElementById(`term-${letter}`);
    if (selectedTerm && containerRef.current) {
      const offset = 20;
      containerRef.current.scrollTop = selectedTerm.offsetTop - containerRef.current.offsetTop - offset;
    }
    setSelectedLetter(letter);
  }, []);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      const scrollPosition = container.scrollTop;
      const scrollHeight = container.scrollHeight;
      const clientHeight = container.clientHeight;
      let currentLetter = availableLetters[0];

      if (scrollPosition + clientHeight >= scrollHeight - 10) {
        currentLetter = availableLetters[availableLetters.length - 1];
      } else {
        for (let i = 0; i < availableLetters.length; i++) {
          const letter = availableLetters[i];
          const termElement = document.getElementById(`term-${letter}`);
          if (termElement && termElement.offsetTop - container.offsetTop <= scrollPosition + 50) {
            currentLetter = letter;
          } else {
            break;
          }
        }
      }

      setSelectedLetter(currentLetter);
    }
  }, [availableLetters]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [glossaryData,handleScroll]);

  const alphabetTabs = ['#',...Array.from(Array(26)).map((_, i) => String.fromCharCode(65 + i))];

  return {
    groupedTerms,
    selectedLetter,
    containerRef,
    scrollToLetter,
    alphabetTabs,
    terms,
    hasData,
    availableLetters,
  };
};

export default useOverviewHandler;