import { useState, useEffect, useCallback, useRef } from "react";
import { getResigned } from "../adminFetchAPI/getResigned";

interface Resigned {
    total_employee_not_active: String;
}

export function useTotalResigned() {
    const [totalResigned, setResigned] = useState<Resigned | null>(null);
    const requestIdref = useRef(0);

    const fetchResigned = useCallback((async () => {
        const requestId = requestIdref.current;

        try {
            const data = await getResigned();
            if (requestId === requestIdref.current) {
                setResigned(data);
            }
        } catch (error) {
            if (requestId === requestIdref.current) {
                console.log(error);
            }
        }
    }), []);
    useEffect(() => {
        void fetchResigned();
        return () => {
            requestIdref.current += 1;
        };

    }, [fetchResigned]);
    return {
        totalResigned
    };


}