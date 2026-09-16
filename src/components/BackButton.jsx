import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ className = "w-6 h-6 text-foreground" }) {
  const navigate = useNavigate();
  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/home");
    }
  };
  return (
    <button
      onClick={handleBack}
      aria-label="Back"
      type="button"
      className="w-11 h-11 -ml-2 flex items-center justify-center shrink-0"
    >
      <ArrowLeft className={className} />
    </button>
  );
}