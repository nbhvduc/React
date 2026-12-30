import { useState, useEffect } from "react";
import { getResigned } from "../adminFetchAPI/getResigned";

interface Resigned {
    total_employee_not_active: String;
}

export function useTotalResigned() {
    const [totalResigned, setResigned] = useState<Resigned | null>(null);

    useEffect(() => {
        let isActive = true;
        const fetchResigned = async () => {
            try {
                const data = await getResigned();
                if (!isActive) return;
                setResigned(data);
            } catch (error: unknown) {
                if (!isActive) return;
                console.log(error);
            }
        };
        void fetchResigned();
        return () => {
            isActive = false;
        };
    }, []);
    return {
        totalResigned
    };


}