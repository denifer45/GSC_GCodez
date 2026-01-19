const Button = ({
  icon: Icon,
  iconStyle,
  isLoading,
  text,
  style,
  onSubmit,
  disabled,
}) => {
  return (
    <button
      type="submit"
      onClick={onSubmit}
      disabled={isLoading || disabled}
      className={`
        btn flex items-center justify-center gap-2
        ${style ? style : "bg-[#F6339A] text-white py-3 rounded shadow"}
        ${isLoading || disabled ? "opacity-70 cursor-not-allowed" : ""}
      `}
    >
      {/* Left Icon */}
      {!isLoading && Icon && (
        <Icon className={`${iconStyle ? iconStyle : "w-4 h-4"}`} />
      )}

      {/* TEXT or LOADING SPINNER */}
      {isLoading ? (
        <div className="flex items-center justify-center">
          <span className="loading loading-spinner loading-md text-white"></span>
        </div>
      ) : (
        text || "Submit"
      )}
    </button>
  );
};

export default Button;
