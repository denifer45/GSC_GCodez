import { motion } from "framer-motion";
import { FaCreditCard, FaCloud, FaTruck } from "react-icons/fa";

import razorpay from "../../assets/images/partnersImages/razorpay.svg";
import axis from "../../assets/images/partnersImages/Axis.png";
import godaddy from "../../assets/images/partnersImages/godaddy.svg";
import aws from "../../assets/images/partnersImages/aws.svg";
import delhivery from "../../assets/images/partnersImages/delhivery.png";
import shiprocket from "../../assets/images/partnersImages/shiprocket.svg";


const partners = [
    {
        title: "Payment Partners",
        icon: <FaCreditCard />,
        gradient: "from-pink-500 to-purple-600",
        items: [
            { name: "Razorpay", logo: razorpay },
            { name: "Axis Bank", logo: axis },
        ],
    },
    {
        title: "Web Development Partners",
        icon: <FaCloud />,
        gradient: "from-sky-500 to-indigo-600",
        items: [
            { name: "GoDaddy", logo: godaddy },
            { name: "AWS", logo: aws },
        ],
    },
    {
        title: "Shipment",
        icon: <FaTruck />,
        gradient: "from-indigo-500 to-violet-600",
        items: [
            { name: "Shiprocket", logo: shiprocket },
            { name: "Delhivery", logo: delhivery },
        ],
    },
];

const Partners = () => {
    return (
        <section className="py-4 sm:py-10">
            <div className="max-w-7xl mx-auto px-4">

                {/* Title */}
                <motion.h2
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-center mb-10"
                >
                    <span className="text-pink-600">Our Integrated Partners</span>
                </motion.h2>

                {/* Partner Groups */}
                {/* <div className="grid md:grid-cols-2 gap-12 lg:gap-16"> */}
                {/* Partner Groups */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {partners.map((group, index) => (
                        <div
                            key={index}
                            className={`rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${group.gradient}`}
                        >
                            {/* Group Header */}
                            <div className="flex items-center gap-4 mb-6 text-white">
                                <span className="text-xl sm:text-2xl">{group.icon}</span>
                                <h3 className="text-xl sm:text-2xl font-bold">
                                    {group.title}
                                </h3>
                            </div>

                            {/* Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                                {group.items.map((partner, i) => (
                                    <motion.div
                                        key={i}
                                        whileHover={{ y: -6, scale: 1.03 }}
                                        transition={{ duration: 0.25 }}
                                        className="
              bg-white rounded-2xl
              p-4 sm:p-5
              shadow-xl hover:shadow-black/30
              h-auto min-h-[110px]
              flex flex-col items-center justify-start
            "
                                    >
                                        <div className="h-10 sm:h-12 w-full max-w-[120px] flex items-center justify-center mb-2">
                                            <img
                                                src={partner.logo}
                                                alt={partner.name}
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        </div>

                                        <p className="text-center font-semibold text-gray-700 text-sm sm:text-base">
                                            {partner.name}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
};

export default Partners;
