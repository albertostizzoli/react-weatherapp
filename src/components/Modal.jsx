import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";

// Finestra modale generica: si chiude con Esc o cliccando sullo sfondo
const Modal = ({ title, onClose, children }) => {
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return createPortal(
        <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={onClose}
        >
            <motion.div
                role="dialog"
                aria-label={title}
                className="max-h-full w-full max-w-3xl overflow-y-auto rounded-2xl bg-sky-900/95 p-5 text-white shadow-2xl dark:bg-slate-900/95"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold">{title}</h2>
                    <button onClick={onClose} aria-label="Close" className="icon-btn">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
                {children}
            </motion.div>
        </motion.div>,
        document.body
    );
};

export default Modal;
