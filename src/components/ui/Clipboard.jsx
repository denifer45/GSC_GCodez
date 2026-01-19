import { Copy } from "lucide-react";
import { useState } from "react";

const Clipboard = ({ value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (value) => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      data-tip={copied ? "Copied" : "Copy"}
      className="tooltip tooltip-left" 
      onClick={() => handleCopy(value)}
    >
      <Copy
        size={16}
        className=" text-gray-500  hover:text-black cursor-pointer"
      />
    </button>
  );
};

export default Clipboard;
