import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SelectChangeEvent } from "@mui/material";

const FormComponentHandler = ({
  acceptedFiles,
  setUserImage,
  onChange,
  setPrimarySite,
}: any) => {
  const { t } = useTranslation(["common", "users"]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  useEffect(() => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 3 * 1024 * 1024) {
        alert(t("UserImageMessage", { ns: ["common", "users"] }));
        return;
      }
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setUserImage(base64String);
      };
      reader.readAsDataURL(file);
      return () => URL.revokeObjectURL(url);
    }
  }, [acceptedFiles, setUserImage]);

  const handleChange = (event: SelectChangeEvent<string[]>) => {
    const {
      target: { value },
    } = event;
    const newValue = typeof value === "string" ? value.split(",") : value;
    setSelectedOptions(newValue);
    onChange(newValue);
  };

  const handleDelete = (optionToDelete: string) => {
    const newSelectedOptions = selectedOptions.filter(
      (option) => option !== optionToDelete
    );
    setSelectedOptions(newSelectedOptions);
  };

  const handleClearAll = () => {
    setSelectedOptions([]);
    setPrimarySite(null);
    onChange([]);
  };

  const handleCheckboxClick = (optionId: string, options: any) => {
    const currentIndex = selectedOptions.indexOf(optionId);
    const newSelectedOptions = [...selectedOptions];

    if (currentIndex === -1) {
      newSelectedOptions.push(optionId);
    } else {
      newSelectedOptions.splice(currentIndex, 1);
    }

    setSelectedOptions(newSelectedOptions);
    onChange(newSelectedOptions, options);
  };

  return {
    imageUrl,
    selectedOptions,
    handleChange,
    handleClearAll,
    handleDelete,
    handleCheckboxClick,
  };
};

export default FormComponentHandler;
