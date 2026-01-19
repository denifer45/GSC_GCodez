import { MdClose } from "react-icons/md";

function PopupModel(props) {
  const { isOpen, setIsOpen, popupFor, children, small } = props;

  return (
    <div className=" ">
      {isOpen && (
        <div
          id="popup-modal"
          className="fixed bg-black/50 inset-0 z-3000 flex items-center justify-center overflow-y-auto overflow-x-hidden  "
        >
          <div
            className={`relative  w-full ${small ? "max-w-3xl" : "max-w-3xl"
              }  max-h-full`}
          >
            <div className="relative bg-white rounded-lg p-6 shadow  border-secondary-light">
              {/* model headers */}
              <div className="flex border-b-2 border-gray-500 items-center justify-between">
                <p className="mb-0 text-[20px] font-bold">{popupFor}</p>
                <MdClose
                  size={40}
                  onClick={() => setIsOpen(false)}
                  className="cursor-pointer duration-300 hover:text-white hover:bg-gray-500 rounded"
                />
              </div>
              <div>{children}</div>
            </div>
          </div>``
        </div>
      )}
    </div>
  );
}

export default PopupModel;
