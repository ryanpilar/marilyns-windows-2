
import Icon from "../Common/Icon";
import { useEffect, useState } from "react";

const ScrolToTop = () => {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const update = () => setVisible(window.scrollY > 900);
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);

    return (
        <button
            className={visible ? "scroltop is-visible" : "scroltop"}
            aria-label="scroll to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
            <span className="relative" id="btn-vibrate">
                <Icon name="angle-up" />
            </span>
        </button>
    );
};

export default ScrolToTop;
