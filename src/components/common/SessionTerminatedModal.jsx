import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SessionTerminatedModal = () => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const handleTermination = () => {
            setIsOpen(true);
        };

        window.addEventListener('session-terminated', handleTermination);
        return () => window.removeEventListener('session-terminated', handleTermination);
    }, []);

    const handleLogin = () => {
        setIsOpen(false);
        window.location.href = '/login';
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative bg-white rounded-xl shadow-2xl max-w-sm w-full overflow-hidden text-center"
                >
                    <div className="bg-red-50 p-6 border-b border-red-100">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Session Expired</h2>
                    </div>

                    <div className="p-6">
                        <p className="text-gray-600 mb-6 text-sm leading-relaxed">
                            Your session has been terminated because you logged in on another device.
                            <br /><br />
                            For security reasons, only one active session is allowed for Student accounts.
                        </p>

                        <button
                            onClick={handleLogin}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold shadow-lg shadow-red-200 transition-all transform active:scale-95"
                        >
                            Log In Again
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default SessionTerminatedModal;
