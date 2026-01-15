export const useYondrSupport = () => {
  const handleTicketCreate = (): void => {
    const ticketUrl = 'https://yondrgroup.freshservice.com/a/catalog/request-items/143';
    window.open(ticketUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCountryClick = (country: string, phone: string): void => {
    console.log(`Country clicked: ${country} - ${phone}`);
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(phone).then(
        () => {
          alert(`Phone number ${phone} copied to clipboard!`);
        },
        (err) => {
          console.error('Could not copy phone number: ', err);
        }
      );
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = phone;
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        alert(`Phone number ${phone} copied to clipboard!`);
      } catch (err) {
        console.error('Could not copy phone number: ', err);
      }
      document.body.removeChild(textArea);
    }
  };

  return { handleTicketCreate, handleCountryClick };
};