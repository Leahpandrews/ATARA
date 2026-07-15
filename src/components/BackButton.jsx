import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ className = "w-6 h-6 text-foreground" }) {
  const navigate = useNavigate();
  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };
  return (
    <button onClick={handleBack} aria-label="Back" type="button">
      <ArrowLeft className={className} />
    </button>
  );
}